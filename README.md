# Exclusão Simples

[![CI](https://github.com/ManoelVictorD/exclusao-simples/actions/workflows/ci.yml/badge.svg)](https://github.com/ManoelVictorD/exclusao-simples/actions/workflows/ci.yml)
[![Pages](https://github.com/ManoelVictorD/exclusao-simples/actions/workflows/pages.yml/badge.svg)](https://github.com/ManoelVictorD/exclusao-simples/actions/workflows/pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

**O MEI notificado, passo a passo — antes que a exclusão chegue.**

> Use no ar: **https://manoelvictord.github.io/exclusao-simples/** · também instalável como app (PWA) no celular.

## A dor

Em 2026 a Receita Federal notificou **404.368 MEIs** com o Termo de Exclusão do Simples Nacional — e quem não regularizar **sai do Simples em 01/01/2027** (e sai do MEI junto). O problema: **o MEI não sabe que foi notificado**, porque a Receita só avisa pelo **DTE-SN** (a caixa de mensagens do Portal do Simples Nacional) — não manda carta nem e-mail. Pior: a ciência do termo acontece na primeira leitura **ou automaticamente no 45º dia**, mesmo sem o MEI abrir nada — e o prazo de 90 dias corre a partir daí. Para os termos de março de 2026, esse prazo já terminou.

E tem a outra metade da história: a **LC 238/2026 perdoa** a parte federal do DAS-MEI vencida até 13/10/2026 (extinção automática em 01/01/2027, sem pedido) — mas **não perdoa ICMS/ISS nem guias vencidas depois do corte**, e o perdão tem condição (DAS em dia de janeiro a junho de 2027). Quem não separa o perdoado do devido paga o que não devia — ou deixa de pagar o que devia e é excluído.

O **Exclusão Simples** resolve isso em 4 abas: descubra se você foi notificado (diagnóstico em 3 perguntas) → faça o **checklist de regularização** (8 passos, salvo no aparelho) → **simule quanto custa ficar fora do Simples** (Lucro Presumido, linha a linha) → confira **prazos, perdão e fontes**. Tudo local, offline, em pt-BR, sem conta e sem pagar nada.

## O que a v1 faz

- **Diagnóstico "Você foi notificado?"** — 3 perguntas, 1 veredito: notificado, no grupo de risco, pode ter sido notificado sem saber, ou sem indício. Com os números oficiais (404.368 MEIs, 1.102.924 empresas, R$ 12,9 bilhões em dívidas).
- **Checklist de regularização (8 passos, persistente)** — abrir o DTE-SN, ler o Relatório de Pendências, separar perdoado × devido, pagar ou parcelar (até 60 parcelas; transação PGFN com até 70% de desconto até 29/01/2027), manter o DAS em dia 6 meses (condição do perdão), renegociar dívidas bancárias (Desenrola 3.0), conferir o enquadramento em janeiro de 2027 e pedir nova opção pelo MEI. Progresso salvo no IndexedDB do aparelho.
- **Simulador do custo pós-exclusão** — faturamento, atividade, alíquota de ICMS/ISS, folha e contador → custo mensal/anual fora do Simples (IRPJ, CSLL, PIS, COFINS, ICMS/ISS, INSS patronal, FGTS, contador), comparado com o DAS-MEI de hoje, com **a fórmula de cada linha à vista**. Simulações salváveis e laudo imprimível.
- **Prazos e perdão** — linha do tempo completa (termos em mar/2026 → exclusão em 01/01/2027 → transação até 29/01/2027), **classificador de dívida** (esta dívida é perdoada pela LC 238/2026 ou continua devida?) e **calculadora de prazos** (ciência + 90 dias) a partir da data do seu termo.
- **PWA instalável e offline-first** — instale na tela inicial e use sem internet. Todos os dados ficam no aparelho (IndexedDB); nada é enviado para servidor nenhum.

## Exemplo verificado à mão

MEI de serviços com faturamento de **R$ 10.000,00/mês**, sem empregados, contador de R$ 350,00/mês:

| Item | Fórmula | Mensal |
| --- | --- | --- |
| IRPJ | 15% × 32% da receita (presumido R$ 3.200,00) | R$ 480,00 |
| CSLL | 9% × 32% da receita | R$ 288,00 |
| PIS | 0,65% × receita | R$ 65,00 |
| COFINS | 3% × receita | R$ 300,00 |
| ISS | 3% × receita (alíquota informada) | R$ 300,00 |
| Contador | valor informado | R$ 350,00 |
| **Total fora do Simples** | | **R$ 1.783,00** |
| DAS-MEI hoje (serviços) | R$ 75,90 + R$ 5,00 | R$ 80,90 |
| **Diferença** | | **+R$ 1.702,10/mês — 22× o DAS** |

Esse exemplo é o dado dos testes automatizados (`src/lib/__tests__/fiscal.test.ts`).

## Como rodar em 5 minutos

```bash
git clone https://github.com/ManoelVictorD/exclusao-simples.git
cd exclusao-simples
npm ci
npm run dev      # abre em http://localhost:5173
```

Outros comandos:

```bash
npm test         # testes (Vitest + Testing Library + fast-check)
npm run lint     # ESLint
npm run typecheck
npm run build    # typecheck + build de produção (gera o PWA em dist/)
npm run console-check  # leitura real do console no Chromium headless (A39)
```

Requisitos: Node ≥ 24.24.0 (release de segurança de 09/dez/2026 — baseline A32).

## Stack

- **React 19 + Vite 6 + TypeScript** (strict) — interface.
- **Tailwind CSS 4** — design system próprio (papel ofício #FAF6ED, verde receita #14532D, carimbo #B42318, tinta #1C2B22; Fraunces + Inter).
- **Dexie (IndexedDB)** — checklist e simulações salvas, tudo local.
- **Zod** — validação de toda entrada antes do cálculo.
- **Vitest + Testing Library + fast-check** — testes unitários, de componente, adversários e de propriedade.
- **vite-plugin-pwa** — PWA instalável e offline (o service worker só cacheia shell e assets públicos).
- **GitHub Pages** — deploy automático.

## Regras de cálculo (as que protegem a decisão)

- **DAS-MEI 2026**: 5% do salário mínimo (R$ 1.518,00 → R$ 75,90) + R$ 1,00 de ICMS (comércio/indústria) ou R$ 5,00 de ISS (serviços).
- **Perdão (LC 238/2026)**: só a contribuição previdenciária federal do DAS-MEI vencida até 13/10/2026; ICMS/ISS e guias posteriores continuam devidos. Extinção automática em 01/01/2027, sem pedido; condição: DAS em dia nos 6 meses seguintes.
- **Ciência e prazo (LC 123/2006, art. 16; LC 216/2025)**: ciência na 1ª leitura (até 45 dias) ou automática no 45º dia; regularização em 90 dias corridos da ciência.
- **Lucro Presumido (simulador)**: IRPJ 15% sobre o lucro presumido + adicional de 10% sobre o presumido acima de R$ 20 mil/mês; CSLL 9%; PIS 0,65% + COFINS 3% sobre a receita bruta. Presunção IRPJ: 8% (comércio/indústria), 32% (serviços); CSLL: 12% (comércio/indústria), 32% (serviços). ICMS/ISS: alíquota efetiva informada pelo usuário — nunca inventada.
- **Dinheiro em centavos inteiros, sempre**: nenhum cálculo usa `number` com casas decimais em reais.
- **Simulação ≠ valor final**: o custo real depende do estado, do município, do CNAE e da folha — e o regime pode não ser o Lucro Presumido (há também o Lucro Real).

## Limites honestos

- **Simulação educativa, não consultoria tributária.** O valor real pode ficar fora da estimativa. **Confirme com seu contador.**
- **O app não consulta a Receita Federal.** Não há integração com o DTE-SN: o diagnóstico cruza o que você sabe, e o checklist diz onde conferir. Só o DTE-SN (ou o e-CAC) diz se há termo no seu CNPJ.
- **Os prazos dos termos de março de 2026 já terminaram.** Se você foi notificado em março e não regularizou, a exclusão vale a partir de 01/01/2027 — o app mostra o que ainda dá para fazer (transação até 29/01/2027, nova opção em janeiro, perdão automático).
- **O que a v1 NÃO modela**: parcelamento em 60 vezes com o valor da parcela (depende do total devido); Simples Nacional para ME/EPP (o foco é o MEI); Lucro Real; obrigações acessórias além do contador (DCTFWeb, EFD, etc. — listadas no laudo como lembrete, não quantificadas).

## Segurança

- **Nada sai do aparelho**: sem servidor, sem conta, sem envio de dado. O faturamento digitado nunca deixa o navegador.
- **Sem segredos no código** (Gitleaks bloqueante no CI), **sem dependência HIGH/CRITICAL** (`npm audit --audit-level=high` bloqueante), **SAST bloqueante** (Semgrep + CodeQL `security-extended` com SARIF), **Actions fixadas por SHA** com `actions.lock` verificado, **Dependabot** (alerts + security updates), **secret scanning + push protection**.
- **CSP restrita via `<meta>`** (sem `unsafe-inline`/`unsafe-eval`; `frame-ancestors` nunca vai para a meta — a proteção contra framing é o frame-buster em `src/main.tsx`), **console totalmente silencioso** (verificado por leitura real com Playwright headless).
- Modelo de ameaça completo em [`THREAT-MODEL.md`](THREAT-MODEL.md); teste adversário em [`docs/TESTE-ADVERSARIO.md`](docs/TESTE-ADVERSARIO.md); resposta a incidente em [`docs/INCIDENT-RESPONSE.md`](docs/INCIDENT-RESPONSE.md); arquitetura em [`docs/architecture.md`](docs/architecture.md). Reporte de vulnerabilidade: ver [`SECURITY.md`](SECURITY.md).
- **Canary token (A49):** tripwire de detecção — https://canarytokens.com/feedback/images/terms/9ihb74hgvodjep24qlrapot6w/post.jsp — se alguém acessar essa URL, um alerta vai para o e-mail de monitoramento do mantenedor.

## Fontes

Todo número do app tem fonte (ver também a aba "Prazos e perdão"):

- **Receita Federal** — Termos de Exclusão disponibilizados no DTE-SN entre 20 e 23 de março de 2026: 404.368 MEIs e 698.556 ME/EPP (1.102.924 empresas), dívida consolidada ~R$ 12,9 bilhões; exclusão com efeitos a partir de 01/01/2027.
- **PGFN — Perguntas Frequentes: Perdão do MEI** (gov.br) — LC 238/2026: remissão integral da contribuição previdenciária do DAS-MEI vencida até 13/10/2026, automática a partir de 01/01/2027, sem pedido; condição dos 6 meses; ICMS/ISS fora do perdão; ~3,6 milhões de beneficiados, R$ 18,7 bilhões.
- **Lei Complementar nº 238, de 21/10/2026 (Prospera MEI)** — perdão, teto do MEI (R$ 110 mil em 2027, R$ 140 mil em 2028), até 2 empregados, Desenrola 3.0 (desconto mínimo de 90% nos leilões de dívidas bancárias).
- **Lei Complementar nº 123, de 14/12/2006** — art. 16, §§ 1º-A a 1º-D (ciência pelo DTE-SN), art. 17, V (débito impede a opção), art. 31, IV e § 2º (exclusão e prazo de 90 dias, redação da LC 216/2025).
- **Edital PGDAU 6/2026** — transação da dívida inscrita: desconto de até 70% (multas, juros e encargos) e até 145 meses, adesão até 29/01/2027 (19h).
- **Lucro Presumido** — Lei nº 9.249/1995 (IRPJ 15% + adicional de 10%; CSLL 9%) e Lei nº 9.718/1998 (PIS 0,65% e COFINS 3% cumulativos); presunções de 8%/32% (IRPJ) e 12%/32% (CSLL).
- Verificação das fontes em 2026-12-10 (ver `docs/architecture.md`).

## Próximos passos / Roadmap (v2)

- Calculadora do parcelamento em 60 vezes (valor da parcela a partir do total devido).
- Lembrete das obrigações acessórias pós-exclusão (DCTFWeb, EFD-Reinf, PGDAS-D → EFD-Contribuições).
- Simulador para ME/EPP (não só MEI) e comparação Lucro Presumido × Lucro Real.
- Atualização dos parâmetros fiscais quando a LC 238/2026 for regulamentada em detalhe (teto, empregados, nanoempreendedor).

## Licença

MIT — ver [`LICENSE`](LICENSE).


Matriz de camadas de testes (baseline A65): [docs/MATRIZ-TESTES.md](docs/MATRIZ-TESTES.md).

## Como usar

```bash
npm ci --ignore-scripts
npm run dev
```

Testes: rode a suíte do repositório antes de qualquer mudança (comando no `package.json`/CI). Contribuição: veja `CONTRIBUTING.md`.
