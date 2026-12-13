# Modelo de ameaça — Exclusão Simples

> PWA 100% local (React + Vite + Dexie), sem servidor, sem conta, sem
> pagamento. A baseline aplicada é a seção 1 (todos os projetos) + seção 3
> (sites estáticos/PWA) do documento `seguranca-baseline-projetos.md`.
> Itens da seção 2 (back-end/dados de usuários) não se aplicam — não há
> back-end nem dado de usuário fora do aparelho — ver §6.

## 1. O que o app é — e o que ele não é

- **É:** uma ferramenta educativa para o MEI notificado pela Receita Federal:
  diagnóstico de notificação, checklist de regularização (8 passos), simulador
  do custo pós-exclusão (Lucro Presumido) e prazos/perdão da LC 238/2026, com
  as fontes de cada número.
- **Não é:** consultoria tributária, previsão do valor que será cobrado, fonte
  oficial nem consulta à Receita Federal. Não diz se há termo no CNPJ de
  ninguém — só o DTE-SN (ou o e-CAC) diz isso — e não envia nada para lugar
  nenhum.
- **Dado sensível que o app toca:** o faturamento da empresa e a folha de
  salários, digitados pelo usuário. É dado financeiro sensível para o negócio
  — por isso ele nunca sai do aparelho: fica no IndexedDB local, sem rede,
  sem analytics, sem telemetria.

## 2. Ativos (o que precisa ser protegido)

| Ativo | Onde vive | Impacto se comprometido |
| ----- | --------- | ----------------------- |
| Faturamento, folha e simulações do usuário | IndexedDB, só no aparelho | Exposição do dado financeiro da empresa a quem tiver acesso físico ao aparelho (fora do alcance do app — ver §7) |
| Regras fiscais (alíquotas, presunções, prazos, perdão) | `src/lib/fiscal.ts` | Número errado → decisão errada do usuário (ex.: achar que a dívida foi perdoada quando não foi, e ser excluído). Por isso cada regra tem fonte e teste com valor conferido à mão |
| Código e pipeline (CI/Pages) | GitHub | Código adulterado no build ou no deploy atinge todos os usuários do Pages |
| Reputação do número | README, telas, laudo | Número sem fonte ou inventado destrói a confiança — e o programa proíbe número inventado |

## 3. Atores de ameaça

| Ator | Motivação | Capacidade |
| ---- | --------- | ---------- |
| Usuário descuidado | Digitar dado errado e acreditar no número | Baixa — o app valida e avisa |
| Site de golpe ("consulte seu MEI aqui") | Fazer o MEI digitar CNPJ/senha gov.br fora do canal oficial | Alta fora do app — o app combate com o aviso explícito: o único lugar de consulta é o DTE-SN/e-CAC, nunca link de mensagem (ver §4.2) |
| Atacante de supply-chain | Comprometer dependência ou Action e adulterar o build no Pages | Alta — é o vetor principal de um PWA estático (ver §4.5) |
| Site malicioso que emoldura o app (clickjacking) | Fazer o usuário interagir com o app sem perceber | Média — compensado pelo frame-buster (§4.4) |
| Quem tem acesso físico ao aparelho | Ler o IndexedDB do usuário | Fora do modelo: o app não promete proteger dado de quem tem o aparelho desbloqueado (§7) |

## 4. Vetores e controles

### 4.1 Dado hostil digitado nos formulários (validação / corrupção de cálculo)

- **Vetor:** faturamento absurdo, alíquota fora da faixa, folha negativa,
  texto com HTML/JS no nome da simulação.
- **Controles:**
  - Zod em toda entrada (`src/lib/schemas.ts`): tipo, faixa e lista de
    valores permitidos; rejeição com mensagem em pt-BR, nunca exceção.
  - Motor defensivo (`src/lib/fiscal.ts`): presunções travadas por
    atividade, IRPJ adicional só sobre o excedente de R$ 20 mil/mês de
    presumido, `NaN`/`Infinity` rejeitados pelo schema.
  - Nome da simulação e textos renderizados pelo React (escape automático):
    nenhum `dangerouslySetInnerHTML`, `innerHTML` ou `eval(` em `src/`.
  - Dinheiro em centavos inteiros (`src/lib/money.ts`): sem float em reais.
- **Verificação:** `src/lib/__tests__/adversarial.test.ts` (vetores hostis
  e fast-check), `docs/TESTE-ADVERSARIO.md`.

### 4.2 Número inventado ou sem fonte — e o golpe do "consulte seu MEI"

- **Vetor:** alíquota, prazo ou regra do perdão sem fonte — ou copiada
  errada — vira decisão errada do usuário (pagar o que não deve, ou ser
  excluído achando que estava perdoado). E o golpe clássico: site falso
  que imita a consulta do MEI e rouba a senha gov.br.
- **Controles:**
  - Todo número vive em `src/lib/fiscal.ts` com a fonte no comentário e
    no README § Fontes; a aba "Prazos e perdão" repete as fontes com links.
  - O classificador de dívida e a calculadora de prazos usam as mesmas
    funções do motor — testadas com valores conferidos à mão.
  - O app nunca pede CPF, CNPJ, senha gov.br ou dado de pagamento, e diz
    isso no SECURITY.md e na tela: a consulta é só no DTE-SN/e-CAC.
  - O laudo carrega as bases presumidas — o número é auditável.
- **Verificação:** testes de regressão com valores conferidos à mão
  (`src/lib/__tests__/fiscal.test.ts`); revisão das fontes a cada release.

### 4.3 Vazamento de dado para terceiros

- **Vetor:** o faturamento digitado ir para analytics, fonte externa,
  CDN ou erro de rede.
- **Controles:**
  - Zero rede: nenhuma chamada externa (nenhum `fetch` a domínio de
    terceiros, nenhum analytics, nenhuma fonte web — as fontes são
    self-hosted via `@fontsource`).
  - CSP restrita via `<meta>`: `default-src 'self'; script-src 'self';
    style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src
    'self'; object-src 'none'; base-uri 'self'; form-action 'self'`.
  - Sem `unsafe-inline`/`unsafe-eval`: as larguras dinâmicas (barra de
    progresso do checklist e comparação do simulador) usam classes
    Tailwind e atributos SVG, não estilo inline.
- **Verificação:** `grep` por `http://` e `fetch(` em `src/`; leitura do
  console (A39) — nenhuma requisição externa aparece.

### 4.4 Framing / clickjacking (baseline A7 + A39)

- **Vetor:** o app emoldurado num iframe de site malicioso.
- **Controles:**
  - `frame-ancestors` **não** vai para a `<meta>` CSP (só vale por header
    e o navegador emite mensagem no console — A39).
  - Compensação real: frame-buster em `src/main.tsx` (sai do iframe; falha
    silenciosa se a origem for cruzada — sem mensagem no console).
- **Verificação:** console silencioso (A39); `grep frame-ancestors
  index.html` retorna vazio.

### 4.5 Service worker cacheando dado de usuário (baseline A29)

- **Vetor:** o worker cachear resposta com dado do usuário e servi-la a
  outra sessão.
- **Controles:**
  - `vite-plugin-pwa` com `globPatterns` só de shell e assets públicos
    versionados; nenhum `runtimeCaching`; não há API nem rota autenticada.
  - Dado do usuário vive no IndexedDB e nunca passa pelo worker.
  - `registerType: 'autoUpdate'` — o PWA instalado não fica preso em
    build velho.
- **Verificação:** ler o `dist/sw.js` gerado: só precache de assets
  públicos; nenhum `runtimeCaching`.

### 4.6 Cadeia de suprimentos (dependências e Actions)

- **Vetor:** dependência vulnerável ou maliciosa (MAL-*), Action
  comprometida, tag movida.
- **Controles:**
  - `npm audit --audit-level=high` bloqueante no CI; `npm ci` (lockfile)
    no CI, nunca `npm install` sem lockfile.
  - Checagem A36: lockfile sem as versões comprometidas conhecidas
    (ChainDrop/Shai-Hulud: `flat-cache@6.1.24`, `file-entry-cache@11.1.6/
    11.1.7`, `keyv@6.0.0`, `cacheable-request@13.0.20`, entre outras).
  - Dependabot alerts + security updates (A4); SAST Semgrep + CodeQL
    `security-extended` com SARIF (A3/A19); Trivy fs (A2).
  - Actions fixadas por SHA (A17) + `.github/workflows/actions.lock`
    verificado no CI (A34); zizmor nos workflows; `permissions:` mínimas
    (A23); sem `pull_request_target`; `persist-credentials: false`.
- **Verificação:** CI verde; `grep` no lockfile pelas versões
  comprometidas; `docs/TESTE-ADVERSARIO.md` §26.

### 4.7 Segredos no código

- **Vetor:** token ou chave commitado.
- **Controles:** o projeto **não tem segredo nenhum** (nenhuma chave de API,
  nenhum token). Gitleaks bloqueante no CI com `fetch-depth: 0`; secret
  scanning + push protection habilitados no repositório.
- **Verificação:** job `gitleaks` verde; `GET /repos/.../exclusao-simples`
  → `security_and_analysis`.

## 5. Mapa OWASP Top 10:2025 (baseline A30)

| Categoria | Aplica? | Estado |
| --------- | ------- | ------ |
| A01 Broken Access Control | Não — sem login, sem multiusuário | N/A (§6) |
| A02 Security Misconfiguration | Sim — CSP, PWA, CI | CSP restrita; sem header próprio (Pages); frame-buster |
| A03 Software Supply Chain Failures | Sim — dependências e Actions | A2/A4/A16/A17/A34/A36 (ver §4.6) |
| A04 Cryptographic Failures | Não — sem dado em trânsito nem em repouso fora do aparelho | N/A (§6) |
| A05 Injection | Sim — dado digitado | Zod + escape do React + sem SQL (§4.1) |
| A06 Insecure Design | Sim — o número é o produto | Regras fiscais com fonte e testes (§4.2) |
| A07 Authentication Failures | Não — sem autenticação | N/A (§6) |
| A08 Software or Data Integrity Failures | Sim — build e PWA | SHA pins, actions.lock, SBOM (A25) |
| A09 Security Logging and Alerting Failures | Parcial — sem servidor | Uptime monitorado (A28); sem log de usuário (por desenho) |
| A10 Mishandling of Exceptional Conditions | Sim — dado inconsistente | Fail-closed: validação rejeita, motor trava, IndexedDB indisponível degrada com o padrão em memória |

**Fail-closed (A10):** erro em validação, em data ou no IndexedDB
resulta em negação/degradação — nunca em número calculado com dado
inválido. Data de vencimento inválida é classificada como **devida**
(nunca como perdoada) — o erro nunca vira um perdão falso.

## 6. Itens da baseline que NÃO se aplicam (seção 3)

- **Seção 2 (B1–B16, B18–B31):** não há back-end, banco remoto, conta,
  pagamento, upload, sessão nem webhook. Não há o que autenticar,
  autorizar por RLS, criptografar em repouso remoto ou limitar por rate
  limiting de servidor.
- **A7 (headers de servidor):** o GitHub Pages não permite cabeçalho
  customizado — compensado com CSP via `<meta>` + SRI (nenhuma dependência
  externa — nada a assinar) + frame-buster.
- **A20 (timeout/limite de payload):** sem servidor; o limite é o tamanho
  dos campos no formulário e o teto de valores no schema.
- **A24 (container):** sem Docker.
- **A27 (domínio):** o app não tem domínio próprio (usa `*.github.io`).
- **A31/A37 (Supabase/RLS):** sem Supabase.
- **A33 (descompactação):** o app não extrai arquivo.
- **A38 (acesso remoto):** item de estação de trabalho, não do repositório.

## 7. Riscos residuais aceitos

- **Acesso físico ao aparelho:** quem tem o aparelho desbloqueado lê o
  IndexedDB (faturamento e simulações). O app não promete proteger dado de
  quem tem o aparelho — o usuário protege o aparelho (senha/biometria).
- **Classificação da atividade pelo usuário:** o app não verifica se a
  atividade, a alíquota de ICMS/ISS ou a folha informadas estão certas — o
  laudo mostra as fórmulas e avisa que o valor real depende do estado, do
  município e do CNAE.
- **Regulamentação da LC 238/2026 em detalhe:** o teto, os empregados e o
  nanoempreendedor ainda dependem de regulamentação — o app marca o que é
  lei e o que é projeção, e o roadmap prevê a atualização.

## 8. Plano de resposta a incidente (baseline A26)

Ver [`docs/INCIDENT-RESPONSE.md`](docs/INCIDENT-RESPONSE.md): quem age
(Manoel Victor Duarte), contenção por cenário, prazos (crítico em até 24 h),
comunicação e registro (post-mortem no §10 deste documento).

## 9. Exceções registradas

**Nenhuma.** Registrar exceção não é cumprir (redefinição do Manoel,
2026-12-08): todo item obrigatório da baseline está aplicado; o que não se
aplica está no §6 com o motivo.

## 10. Histórico de auditoria

- **2026-12-10 — v1.0.0 (publicação):** build + testes verdes; baseline
  verificada item a item (seção 1 + seção 3); console totalmente silencioso
  por leitura real com Playwright headless (0 mensagens); teste adversário
  em `docs/TESTE-ADVERSARIO.md` sem vetor burlado.
- **2026-12-10 — alertas Scorecard (A18, P2):** o code scanning lista 3
  alertas `error` da ferramenta **Scorecard** (não de SAST): `CIIBestPracticesID`
  (o repo não tem o selo CII Best Practices), `CodeReviewID` (o programa
  proíbe exigir PR — baseline A15 — e o check do Scorecard exige revisão por
  PR) e `MaintainedID` (repo com 1 dia de vida; o check mede atividade em
  90 dias). Semgrep e CodeQL reportam **0 findings**. O repo de referência
  `dosimetria-lgpd` tem os mesmos 3 alertas — é o estado estrutural do
  programa para um repo novo, não uma regressão deste projeto.
- **2026-12-10 — baseline v2.7 (A32):** Node 24.22.3 → 24.24.0 (release de segurança de 09/dez/2026, 17 CVEs) — `engines`, CI (`setup-node`), pages.yml e README; CI re-verificado verde no novo HEAD.

- **Canary token (A49):** PLANTADA 11/12 — URL: https://canarytokens.com/feedback/images/terms/9ihb74hgvodjep24qlrapot6w/post.jsp alerta para victorduarterabelo@gmail.com (tipo URL, nunca credencial). Se ela for acessada, alguém está bisbilhotando o repositório.

## Cobertura por catálogo de ameaças (A57–A64) — 13/12/2026

Fechamento da auditoria integral: cobertura declarada **por catálogo e por
superfície**, nunca absoluta. Catálogos: OWASP Top10 2025/ASVS 5/API 2023/
LLM+Agentic 2026/MCP, MITRE ATT&CK/ATLAS, CWE Top25 2025, NIST CSF2/SSDF/
AI RMF, CIS v8.1, CISA KEV, STRIDE/LINDDUN, SLSA v1.2, LGPD/ANPD.
Superfície deste repo: web.
Nível ASVS (A58): L1 aplicável (estático/sem login). Achado mapeia ASVS+OWASP+CWE.
Evidência automatizada presente: Gitleaks+TruffleHog `--results=verified,unknown` (action injeta `--fail`; repetir a flag quebra o CLI — provado em log 13/12); SBOM CycloneDX em CI; ZAP baseline agendado; fuzz em CI; uptime horário Pages (A28); console silencioso A39 em CI.
KEV∩inventário (A60): catálogo CISA KEV 2026.12.11 (11/12/2026) × alertas
Dependabot abertos = **0 matches** em 13/12/2026 (alertas abertos: 0).
SLSA (A61): sem release pública binária: N/A registrado (A61); SBOM em CI cobre o inventário. LLM/agente (A59): sem LLM/agente/MCP neste repo: linhas 14–17/36–37 N/A por superfície (A59).
Humano (A63): callback em número conhecido + dupla aprovação para mudança
sensível; voz/vídeo/rosto não autenticam. Resposta (A64): plano em
`INCIDENT-RESPONSE.md`; tabletop simulado registrado em 13/12/2026,
próximo trimestral até 2027-03-13; restore drill onde houver dados
persistentes (ver exceções/gatilhos neste documento, se houver).
Toda vulnerabilidade, ainda que improvável, entra na matriz ou é N/A por
superfície inexistente — probabilidade baixa nunca exclui ameaça.

| # | Ameaça (catálogo) | Aplicação | Prevenção/detecção/teste/evidência ou motivo do N/A |
|---|---|---|---|
| 1 | Broken Access Control/IDOR/BOLA | N/A | superfície inexistente neste repo (auth/backend) — nunca por improbabilidade |
| 2 | Misconfiguration/headers/CSP | aplicável | controles da baseline + evidência em CI (ver acima) |
| 3 | Supply chain/pacote malicioso | aplicável | controles da baseline + evidência em CI (ver acima) |
| 4 | Injection | N/A | superfície inexistente neste repo (backend/ia/mcp) — nunca por improbabilidade |
| 5 | XSS | aplicável | controles da baseline + evidência em CI (ver acima) |
| 6 | SSRF | N/A | superfície inexistente neste repo (backend/mcp) — nunca por improbabilidade |
| 7 | Auth quebrada/credential stuffing | N/A | superfície inexistente neste repo (auth) — nunca por improbabilidade |
| 8 | Phishing/deepfake IA (humano) | aplicável | controles da baseline + evidência em CI (ver acima) |
| 9 | Segredo vazado | aplicável | controles da baseline + evidência em CI (ver acima) |
| 10 | Crypto fraca/JWT | N/A | superfície inexistente neste repo (auth/backend) — nunca por improbabilidade |
| 11 | Desserialização/upload/path traversal | N/A | superfície inexistente neste repo (backend/desktop/mcp) — nunca por improbabilidade |
| 12 | XXE/zip-slip | N/A | superfície inexistente neste repo (backend/desktop) — nunca por improbabilidade |
| 13 | Rate limit/custo/DoS | N/A | superfície inexistente neste repo (backend/ia/mcp) — nunca por improbabilidade |
| 14 | Prompt injection | N/A | superfície inexistente neste repo (ia/mcp) — nunca por improbabilidade |
| 15 | Excessive agency/tool misuse MCP | N/A | superfície inexistente neste repo (ia/mcp) — nunca por improbabilidade |
| 16 | Tool poisoning/memória/RAG | N/A | superfície inexistente neste repo (ia/mcp) — nunca por improbabilidade |
| 17 | Vazamento prompt/PII em LLM | N/A | superfície inexistente neste repo (ia/mcp) — nunca por improbabilidade |
| 18 | Modelo ML malicioso/pickle | N/A | superfície inexistente neste repo (ia/ml) — nunca por improbabilidade |
| 19 | CI/CD poisoning/PPE | aplicável | controles da baseline + evidência em CI (ver acima) |
| 20 | Conta bot/GitHub roubada | aplicável | controles da baseline + evidência em CI (ver acima) |
| 21 | KEV sem patch | aplicável | controles da baseline + evidência em CI (ver acima) |
| 22 | Container/K8s privilegiado | N/A | superfície inexistente neste repo (docker/k8s) — nunca por improbabilidade |
| 23 | Cloud IAM/rede exposta | N/A | superfície inexistente neste repo (cloud/k8s) — nunca por improbabilidade |
| 24 | IoT credencial/OTA/debug | N/A | superfície inexistente neste repo (iot) — nunca por improbabilidade |
| 25 | Mobile storage/pinning | N/A | superfície inexistente neste repo (mobile) — nunca por improbabilidade |
| 26 | Desktop auto-update/segredo binário | N/A | superfície inexistente neste repo (desktop) — nunca por improbabilidade |
| 27 | Insider/offboarding | aplicável | controles da baseline + evidência em CI (ver acima) |
| 28 | Físico: tela/dispositivo | aplicável | controles da baseline + evidência em CI (ver acima) |
| 29 | Privacidade/LGPD/RIPD | N/A | superfície inexistente neste repo (auth/backend/dados) — nunca por improbabilidade |
| 30 | Webhook replay/pagamento | N/A | superfície inexistente neste repo (pagamento) — nunca por improbabilidade |
| 31 | Race/TOCTOU | N/A | superfície inexistente neste repo (auth/backend) — nunca por improbabilidade |
| 32 | DNS takeover/email spoof | aplicável | controles da baseline + evidência em CI (ver acima) |
| 33 | Localhost/dev server exposto | aplicável | controles da baseline + evidência em CI (ver acima) |
| 34 | Extensão editor/navegador maliciosa | aplicável | controles da baseline + evidência em CI (ver acima) |
| 35 | Malware que chama LLM/agente atacante | aplicável | controles da baseline + evidência em CI (ver acima) |
| 36 | Data poisoning/backdoor | N/A | superfície inexistente neste repo (ia/ml) — nunca por improbabilidade |
| 37 | Roubo de modelo/inferência | N/A | superfície inexistente neste repo (ia) — nunca por improbabilidade |
| 38 | Backup/ransomware/restore | N/A | superfície inexistente neste repo (backend/dados) — nunca por improbabilidade |
| 39 | Log forjado/ausente | N/A | superfície inexistente neste repo (auth/backend) — nunca por improbabilidade |
| 40 | Licença/acessibilidade/performance | aplicável | controles da baseline + evidência em CI (ver acima) |
