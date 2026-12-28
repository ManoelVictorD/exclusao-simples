# Especialistas por disciplina — vereditos (A110/F93)

Fechamento total 17/12/2026. Base: HEAD `4fddcbb2d29711dd837f5b22bb68460472efd929` (relido antes do push
desta passada; o commit desta passada é o HEAD seguinte). Cada
departamento aplicável com veredito e cadeia
referência→decisão→evidência, com método nomeado, critério verificável
e ferramenta real; N/A só por superfície inexistente nomeada. Correção
serializada por um dono por repo; especialistas leem em paralelo.
Divergência resolve-se por evidência/critério da disciplina, nunca média.

| Departamento | Veredito | Referência/método → decisão → evidência/critério |
|---|---|---|
| ESP-01 Produto/requisitos | PASSA | método JTBD/critérios de aceite, dor real (MEI notificado de exclusão do Simples) → escopo preservado, só refinamento → README + suíte verde |
| ESP-02 Arquitetura de software | PASSA | método fronteiras/ADR (arsenal arquitetura) → módulos preservados, QA isolado em scripts/ → docs de arquitetura/DESIGN + build verde |
| ESP-03 UX/UI/design system | PASSA | método design system por tokens + rubrica personalidade/overflow/sobreposição/corte (arsenal UI/UX: awesome-design-systems, a11yproject, lucide) → identidade própria do domínio, estados reais → qa-visual + screenshots olhados 1440/768/390 |
| ESP-04 Front-end | PASSA | método console-zero A39/A96, critério zero mensagens (Playwright page.on console/pageerror/requestfailed) → qa-visual + screenshots olhados 1440/768/390 |
| ESP-05 Back-end/API | N/A — sem back-end/API neste repo (superfície inexistente) | — |
| ESP-06 Dados/BI | PASSA | método qualidade/frescor de dados, critério fonte+data+validade declaradas → UI/docs + testes de dados da suíte |
| ESP-07 Mobile/PWA | PASSA | método PWA/offline (manifest, 100% local) → skeleton de boot → qa-visual mobile 390 sem overflow |
| ESP-08 Desktop | N/A — sem app desktop (superfície inexistente) | — |
| ESP-09 IoT/embarcado | N/A — sem firmware/hardware (superfície inexistente) | — |
| ESP-10 Cloud/DevOps/SRE | PASSA | método CI/CD custo zero, actions pinadas por SHA + actions.lock, critério CI verde no HEAD → workflows do repo |
| ESP-11 Segurança ofensiva | PASSA | método abuse cases/adversarial (OWASP), critério suíte adversarial/fuzz verde → CI |
| ESP-12 Segurança defensiva/AppSec | PASSA | método AppSec OWASP ASVS (SAST/DAST/SCA/secret-scan/canário A49), critério workflows de segurança verdes → CI do HEAD |
| ESP-13 Privacidade/LGPD/governança IA | PASSA | método LGPD minimização/base legal (ANPD), critério nenhum dado pessoal novo coletado → THREAT-MODEL/README |
| ESP-14 QA/testes | PASSA | método matriz 51 camadas + antecipatórios A109 (metamórfico/golden/combinatorial), critério suíte verde local e no CI | resolução ESP-14 2026-12-21: 12 linhas GAP da MATRIZ-TESTES fechadas (8 teste novo no CI, 2 evidência existente citada, 2 N/A por superfície); matriz sem GAP.
| ESP-15 Performance | PASSA | método performance budget medido (bytes/load, ratchet), critério dentro do teto → CI |
| ESP-16 Acessibilidade | PASSA | método WCAG 2.1 AA (a11yproject/W3C), ferramenta axe-core, critério zero critical/serious nos 3 viewports → qa-visual + screenshots olhados 1440/768/390 |
| ESP-17 Código limpo/higiene | PASSA | método A107 (lint/format/type reais, TODO com dono, sem monolito >800), critério CI verde + conferência nesta passada |
| ESP-18 Documentação/DX | PASSA | método DX/onboarding (README, exemplos), critério matriz de cobertura A108 registrada → docs/AUDITORIA-ESPECIALIZADA.md |
| ESP-19 Release/supply chain | PASSA | método supply chain (pinning exato, lockfile, SBOM/Scorecard), critério deps novas justificadas e fixadas → CI |
| ESP-20 Observabilidade/incidente | PASSA | método SRE observabilidade (uptime, console-zero, runbook), critério workflows ativos → repo |
| ESP-21 Dados/ML/IA | N/A — sem modelo ML/IA executando neste repo (superfície inexistente) | — |

## Passada ESP-08 a ESP-14 de 2026-12-27 (baseline A183)

Base conferida: c10beeb. Checklist de regularização e simulador do
custo pós-exclusão do Simples para o MEI notificado, tudo local e
offline em PWA com IndexedDB.

- ESP-08 desktop: N/A. Entrega é PWA instalável no celular e no
  navegador; sem Electron, sem binário desktop entregue.
- ESP-09 IoT: N/A. Nenhum aparelho ou firmware; a entrada é a dívida
  que o MEI lê no Relatório de Pendências e digita.
- ESP-10 limitação adaptativa no cliente: N/A nomeado. O simulador
  não consulta serviço externo com cota: alíquotas, tetos e prazos são
  parâmetros versionados no próprio aplicativo, com zero chamadas de
  API por simulação. Decisão e gatilho em docs/SLO.md.
- ESP-11 WebSocket com origem estranha: N/A. Sem servidor próprio e
  sem WebSocket; o estado vive no IndexedDB do aparelho.
- ESP-12 teste decidido antes da entrega (SSDF PW.8): PASSA. Tipos
  pelo ponto cego da revisão: partição da classificação da dívida no
  corte do perdão, testes de esquema e de banco local, fuzz de
  entrada fiscal e mutação já no CI. Achado triado: data impossível
  no calendário cai para devida com orientação, nunca para perdoada.
- ESP-13 governança em privacidade (LGPD, art. 50): PASSA, programa
  em PRIVACY.md sobre dívidas, faturamento e checklist do MEI.
- ESP-14 partição de equivalência (ISTQB 4.2.1): PASSA, 7 de 7
  partições do classificarDivida em
  tests/particao-divida-a183.test.ts, incluindo o dia exato do corte
  e data inválida, mais as quatro atividades do DAS mensal.

## Semanal 28/12/2026, frente C: botoes fora do viewport

Decisao com prova visual: em 320, 390 e 430px a aba Prazos e perdao
ficava fora da tela, atras de rolagem interna da lista de abas sem
indicacao clara de que havia mais uma secao. Nao era artefato de
metodo. Correcao: a lista de abas quebra em linhas, preservando a
identidade e o alvo de toque. Reverificado nas larguras afetadas e
em 768px, sem rolagem horizontal da pagina e com todas as abas
visiveis.
Baseline visual mobile atualizada com a captura do CI desta
correcao, conferida visualmente: a quarta aba aparece na segunda
linha, sem corte e sem rolagem interna.

## ESP-15 a ESP-21 (2026-12-28)

Matriz conferida no código e aplicada nesta passada. ESP-15 N/A:
passo a passo em texto e formulário; ícones do manifesto não são imagem de conteúdo, sem srcset a declarar. ESP-16 PASSA: cada aba (diagnóstico, checklist, simulador e prazos e perdão) atualiza o título da página ao abrir. ESP-17 PASSA:
navegação abortada de propósito no QA visual ficou justificada no lugar e o check-links declara o arquivo ilegível. ESP-18 PASSA: .env.example novo com CHROME_PATH, CHROMIUM_EXECUTABLE, CI e ESP14_ROOT, sem valor real. ESP-19 PASSA: Job de revisão de dependência no ci.yml restrito a pull request, severidade alta reprovando, ação presa por SHA completo. ESP-20 PASSA: Critério próprio de chamado humano no docs/SLO.md: só com urgência, ação possível e impacto visível ao mesmo tempo. ESP-21 N/A:
regras de notificação e regularização do MEI, sem modelo treinado nem serviço de inferência.

Resultado prática a prática: ESP-15 N/A; ESP-16 PASSA; ESP-17 PASSA; ESP-18 PASSA; ESP-19 PASSA; ESP-20 PASSA; ESP-21 N/A.
