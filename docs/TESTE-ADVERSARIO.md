# Teste Adversário — Exclusão Simples (baseline A21)

> Antes de cada release, um teste adversário tenta QUEBRAR o sistema.
> Vetores tentados, resultado de cada um e correções. Os vetores
> automatizados vivem em `src/lib/__tests__/adversarial.test.ts` (rodam em
> todo `npm test`); o fuzzing sistemático das funções puras vive no mesmo
> arquivo (fast-check).
>
> Superfície de ataque deste app (PWA 100% local, sem servidor, sem SQL,
> sem login): o vetor é o **dado digitado no simulador** que vira custo
> pós-exclusão, a **data digitada no classificador de dívida** que decide
> perdão × devido e o **cálculo** (presunções, tetos, soma das linhas).
> Não há autenticação para burlar, nem banco remoto para injetar, nem
> upload para atravessar — ver THREAT-MODEL.md §4.

## Vetores automatizados (todos bloqueados ou tratados)

| # | Vetor | Resultado |
| - | ----- | --------- |
| 1 | Faturamento R$ 0,00 | Calcula; só o contador no total; sem NaN |
| 2 | Faturamento máximo do schema (R$ 999.999.999.999,99) | Calcula; valores finitos, sem Infinity |
| 3 | Faturamento `NaN` / `Infinity` | Rejeitado pelo schema (Zod) |
| 4 | Faturamento negativo | Rejeitado pelo schema e pelo parse |
| 5 | Alíquota 20,01% / −0,1% | Rejeitada pelo schema |
| 6 | Alíquota 20% (limite) | Aceita — é o teto, não o erro |
| 7 | Atividade fora da lista (`'rural'`) | Rejeitada pelo schema |
| 8 | Folha/contador negativos | Rejeitados pelo schema |
| 9 | Campo ausente (contador) | Rejeitado pelo schema |
| 10 | Faturamento `1.2.3,45` (milhar malformado) | Rejeitado pelo parse — não vira R$ 123,45 |
| 11 | Faturamento `10,999` (3 casas decimais) | Rejeitado pelo parse |
| 12 | Faturamento `-100` | Rejeitado pelo parse |
| 13 | Faturamento `<script>alert(1)</script>` | Rejeitado pelo parse |
| 14 | Nome da simulação com `<script>alert(1)</script>` | Aceito como **dado** — o React escapa na tela; nunca executa |
| 15 | Nome da simulação com `<img src=x onerror=alert(1)>` | Sai como **texto**; nenhum `<img>` real é criado |
| 16 | Data de vencimento inválida (`'não-é-data'`, `'2026-13-40'`) | Classificada como **devida** (fail-closed) — nunca como perdoada |
| 17 | INSS vencido em 13/10/2026 (corte) | Perdoado — o corte é inclusivo |
| 18 | INSS vencido em 14/10/2026 (dia seguinte) | Devido — fora do corte |
| 19 | ICMS/ISS vencido antes do corte | Devido — o perdão não cobre imposto estadual/municipal |
| 20 | Leitura do termo depois de 45 dias | Ciência automática no 45º dia — a leitura tardia não muda o prazo |
| 21 | Caso válido de controle (serviços, R$ 10 mil/mês) | Aceito — R$ 1.783,00/mês; a validação não rejeita o legítimo |

## Fuzzing sistemático (fast-check, A21)

`src/lib/__tests__/adversarial.test.ts` — 1 propriedade, 200 casos
gerados por `npm test`, com redução automática ao menor contraexemplo
quando uma propriedade falha:

| Propriedade | O que prova |
| ----------- | ----------- |
| Total = soma das linhas, finito, não negativo; anual = mensal × 12; diferença = total − DAS | para **qualquer** entrada válida, o laudo fecha a conta e nenhum valor é NaN, infinito ou negativo |

## Vetores verificados fora dos testes (manual, nesta release)

| # | Vetor | Resultado |
| - | ----- | --------- |
| 22 | `dangerouslySetInnerHTML` / `innerHTML` / `eval(` no código | Nenhuma ocorrência em `src/` |
| 23 | URL `http://` fora de localhost em código, config ou docs | Nenhuma ocorrência |
| 24 | `fetch(` para domínio externo em `src/` | Nenhuma ocorrência — o app não faz rede |
| 25 | Service worker cacheando dado de usuário | Precache só de shell e assets públicos versionados; nenhum `runtimeCaching`; dado vive no IndexedDB e nunca passa pelo worker |
| 26 | CSP via `<meta>` no HTML servido | Presente no HTML (`default-src 'self'`, sem `unsafe-inline`/`unsafe-eval`); `frame-ancestors` **não** está na meta (A39 — a diretiva só vale por header e gerava mensagem no console; a proteção contra framing é o frame-buster em `src/main.tsx`) |
| 27 | Dependência comprometida conhecida (verme ChainDrop/Shai-Hulud, A36) | Lockfile limpo: sem as versões comprometidas listadas; `npm audit --audit-level=high`: 0 vulnerabilidades |
| 28 | Console do navegador (A39) | **Totalmente silencioso** — leitura real do console com Playwright headless (chromium_headless_shell): 0 mensagens de qualquer nível, 0 page errors, 0 requisições falhadas (verificado em 10/12/2026) |

## Vetores NÃO tentados nesta release (limitação registrada)

- Teste de carga / DoS: o app é 100% local, sem servidor — não há endpoint
  para sobrecarregar; o teto de valores no schema é a defesa contra número
  gigante no cálculo.
- Bypass de autenticação / escalação de privilégio: não há autenticação nem
  multiusuário — não há o que burlar (THREAT-MODEL §5, A01/A07 N/A).
- Roubo de dado por acesso físico ao aparelho: fora do modelo de ameaça
  (THREAT-MODEL §7) — o app não promete proteger dado de quem tem o
  aparelho desbloqueado.
- Consulta ao DTE-SN: o app não integra com a Receita — não há credencial
  para roubar nem sessão para sequestrar; o vetor de golpe ("consulte seu
  MEI por este link") é combatido por aviso explícito no app e no
  SECURITY.md, não por código.

## Conclusão

Nenhum vetor burlado. O sistema nega por padrão (fail-closed) em todos os
vetores de validação, classifica data inválida como devida (nunca como
perdoada), escapa todo dado na renderização e não faz nenhuma requisição
externa.
