# Arquitetura — Exclusão Simples

> PWA 100% local. Nenhum servidor, nenhuma conta, nenhuma rede. O diagrama
> é curto porque o sistema é curto — a complexidade vive no motor fiscal e
> nas regras com fonte, não na infra.

## Visão geral

```
┌─────────────────────────────────────────────────────────────┐
│  Navegador do usuário (GitHub Pages, HTTPS)                │
│                                                             │
│  index.html ── CSP restrita via <meta> (sem frame-ancestors)│
│  src/main.tsx ── frame-buster + monta o React               │
│  src/App.tsx ── abas: Diagnóstico · Checklist · Simulador · │
│                  Prazos e perdão                           │
│                                                             │
│  ┌──────────────────┐   ┌──────────────────────────────┐   │
│  │ Diagnóstico      │   │ fiscal.ts (motor puro)      │   │
│  │ Checklist (8)    │──▶│  DAS-MEI · perdão LC 238 ·  │   │
│  │ Simulador        │   │  ciência/prazos · Lucro     │   │
│  │ Prazos/perdão    │   │  Presumido (IRPJ/CSLL/PIS/  │   │
│  └──────────────────┘   │  COFINS/ICMS/ISS/INSS/FGTS) │   │
│                         └──────────────┬───────────────┘   │
│  ┌──────────────────┐                  │                   │
│  │ checklist.ts     │   ┌──────────────▼───────────────┐   │
│  │  (os 8 passos)   │   │ schemas.ts (Zod — validação) │   │
│  └──────────────────┘   └──────────────────────────────┘   │
│                                                             │
│  Dexie (IndexedDB) ── checklist · simulações salvas        │
│  Service worker ── precache de shell + assets públicos     │
└─────────────────────────────────────────────────────────────┘
```

## Decisões

### 1. Regra fiscal é dado com fonte, não código solto

As regras mudam por lei — e a LC 238/2026 ainda será regulamentada em
detalhe. Por isso cada constante vive em `src/lib/fiscal.ts` com a fonte
no comentário (lei, artigo, data de verificação) e cada função é pura e
testável: `dasMeiMensal`, `classificarDivida`, `dataCiencia`,
`prazoRegularizacao`, `simularCustoPosExclusao`. Quando a regulamentação
sair, muda-se a constante e o teste — sem tocar nas telas.

### 2. Motor puro, testável sem React

`fiscal.ts` é TypeScript puro: entrada → resultado, sem efeito colateral,
sem DOM, sem IndexedDB. Isso permite os testes de propriedade
(fast-check): total sempre igual à soma das linhas, nunca NaN, nunca
negativo, diferença sempre igual a total menos DAS. As fórmulas do Lucro
Presumido estão no código e no laudo — o usuário vê a conta que gerou
cada número. Duas regras do modelo do app, documentadas no código e no
README:

- **ICMS/ISS é alíquota informada, nunca inventada:** varia por estado e
  município — o app usa o padrão (4% comércio/indústria, 3% serviços)
  como ponto de partida editável e mostra a alíquota no laudo.
- **Data inválida é dívida devida (fail-closed):** uma data de vencimento
  que não existe nunca vira "perdoada" — o erro resulta em "devida, confira
  no relatório", nunca num perdão falso.

### 3. Dinheiro em centavos inteiros

Todo valor monetário circula como centavos inteiros (`number` inteiro) e
só vira texto na borda (`formatBRL`). Reaproveitado de `money.ts`
(padrão do programa). O parse do campo de faturamento (`parseBRLToCents`)
rejeita milhar malformado, 3 casas decimais e valor negativo.

### 4. Validação em duas camadas

- **Zod** (`src/lib/schemas.ts`) valida a entrada do formulário antes de
  qualquer cálculo — tipo, faixa, lista de valores permitidos — e as 3
  respostas do diagnóstico.
- **Motor defensivo**: presunções travadas por atividade, IRPJ adicional
  só sobre o excedente, mesmo se chamado com dado fora do schema (defesa
  em profundidade — o teste adversário cobre os dois lados).

### 5. Tudo local, por desenho (LGPD by design)

O app ajuda a regularizar dívidas sem coletar dado de ninguém — coletar
dado do usuário para isso seria contraditório. Não há `fetch` para domínio
externo, analytics ou telemetria. O faturamento digitado fica no IndexedDB
do aparelho. O service worker só cacheia shell e assets públicos
versionados (A29). Não há login — e não há dado de outro usuário para vazar.

### 6. CSP restrita sem `unsafe-inline`

A barra de progresso do checklist usa classes Tailwind literais e a
comparação do simulador é SVG com atributos — as larguras dinâmicas usam
o atributo `width`, não `style` inline. Por isso a CSP pode ser
`style-src 'self'` sem `unsafe-inline`. `frame-ancestors` nunca vai para
a `<meta>` (só vale por header — A39); a proteção contra framing é o
frame-buster em `src/main.tsx`.

### 7. Testes

| Camada | Arquivo | O que cobre |
| ------ | ------- | ----------- |
| Motor (valores conferidos à mão) | `src/lib/__tests__/fiscal.test.ts` | DAS-MEI, perdão LC 238/2026, ciência/prazos, presunções, simulador (serviços/comércio/folha/adicional) |
| Schemas | `src/lib/__tests__/schemas.test.ts` | rejeição de entrada inválida, vereditos do diagnóstico |
| Adversário | `src/lib/__tests__/adversarial.test.ts` | extremos, NaN, parse hostil, propriedade (fast-check, 200 casos) |
| Componente | `src/components/__tests__/app.test.tsx` | cálculo na tela, rejeição de faturamento inválido, diagnóstico, checklist |
| Banco | `src/db/__tests__/db.test.ts` | checklist persistente, salvar/listar/apagar simulação |

### 8. CI / deploy

- **CI** (`.github/workflows/ci.yml`): lint + typecheck + testes + build;
  `npm audit --audit-level=high`; Gitleaks (histórico completo); Trivy fs;
  Semgrep (SARIF) + CodeQL `security-extended`; dependency-review em PRs;
  SBOM CycloneDX; verificação do `actions.lock`; zizmor; console-check
  (A39) com Playwright headless. Tudo bloqueante, Actions por SHA,
  permissões mínimas.
- **Pages** (`.github/workflows/pages.yml`): build + deploy do `dist/`.
- **Scorecard** (`.github/workflows/scorecard.yml`): OSSF Scorecard semanal.
- **Uptime** (`.github/workflows/uptime.yml`): check horário do site no ar,
  abre issue se cair.
- **Dependabot**: `dependabot.yml` (npm + github-actions, semanal).

## Estrutura de arquivos

```
exclusao-simples/
├── .github/workflows/   ci.yml · pages.yml · scorecard.yml · uptime.yml
│   ├── actions.lock     travas de Actions (SHA + transitivas)
│   └── dependabot.yml
├── docs/                architecture.md · TESTE-ADVERSARIO.md · INCIDENT-RESPONSE.md
├── public/icons/        ícones do PWA (192/512/maskable)
├── scripts/             console-check.mjs (Playwright, A39)
├── src/
│   ├── lib/             fiscal.ts · checklist.ts · schemas.ts · money.ts
│   ├── db/              db.ts (Dexie)
│   ├── components/      ui.tsx
│   ├── pages/           Diagnostico.tsx · Checklist.tsx · Simulador.tsx · Prazos.tsx
│   ├── App.tsx · main.tsx (frame-buster) · index.css
├── index.html           CSP via <meta> · manifest
├── LICENSE · README.md · SECURITY.md · THREAT-MODEL.md
└── package.json · vite.config.ts · vitest.config.ts
```
