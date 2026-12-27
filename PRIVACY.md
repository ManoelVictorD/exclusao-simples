# Privacidade — Exclusão Simples

- **Telemetria de terceiros: nenhuma.** Sem analytics, pixel ou fonte
  externa rastreável na demonstração.
- **Dado local fica local.** O que a interface guarda no navegador
  (localStorage/IndexedDB, quando usa) serve só ao funcionamento no
  próprio dispositivo, com expiração e caminho de apagar/exportar na
  própria interface quando há dado do usuário.
- **Minimização:** só o campo necessário à tarefa; nada de CPF, senha
  ou dado sensível em log, URL ou armazenamento em claro.
- **Base legal e finalidade:** execução da tarefa pedida pelo usuário;
  nenhum compartilhamento com terceiros além do serviço que o próprio
  usuário configurar explicitamente.
- **Direitos:** apagar os dados locais do navegador encerra o
  tratamento local; dúvidas pelo canal do SECURITY.md.

## Programa de governança em privacidade (LGPD, art. 50, 2026-12-27)

Dados do fluxo: dívidas por tipo e vencimento, faturamento estimado,
atividade e progresso do checklist de regularização, guardados no
IndexedDB do aparelho do MEI. Regras de boas práticas: nenhum dado
fiscal sai do aparelho, não há conta nem sincronização, e apagar o
aplicativo apaga o estado junto.

Salvaguardas da avaliação de riscos: o risco maior é o aparelho
compartilhado expor a situação fiscal do MEI, tratado com dado só
local e sem nome ou CNPJ exigidos para simular; o segundo é a pessoa
tratar a simulação como decisão oficial, tratado com fonte, validade
dos parâmetros e orientação de conferir no Portal do Simples. A
classificação de dívida com data inválida cai para devida, erro para o
lado seguro, provado na partição desta passada.

Plano de incidente: sem base central, incidente é aparelho perdido ou
página adulterada; a resposta é nova publicação íntegra e orientação
de apagar dados do site no navegador. Efetividade demonstrável: zero
chamadas de rede na simulação, provado pela suíte, e revisão do
programa a cada rotação de especialistas.
