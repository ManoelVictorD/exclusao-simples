# SLO e recuperação — Exclusão Simples

- **Objetivo:** demonstração/serviço disponível e íntegro; orçamento
  de erro mensal de 1% das verificações de uptime (quando há uptime).
- **Detecção:** workflow de uptime/console do CI; falha abre alerta e
  só fecha com recuperação verificada, nunca por silêncio.
- **Recuperação:** rollback pela release anterior (docs/ROLLBACK.md);
  dado local do usuário não é tocado pela recuperação.
- **Revisão:** SLO e orçamento revistos a cada rotação de especialistas.

## Decisão de limitação adaptativa no cliente (2026-12-27, A183)

Sem cliente de serviço com cota: simular o custo pós-exclusão custa
zero chamadas de API, porque DAS, presunções, teto do MEI e corte do
perdão são parâmetros com fonte e validade dentro do aplicativo, e o
checklist fica no IndexedDB. Não há pedido tentado para contar. Se um
dia o aplicativo consultar situação fiscal em serviço externo, o
cliente nasce com janela de 60 segundos, K igual a 2 e recusa local
sem rede sob recusa do serviço, mantendo a simulação offline como
caminho principal, e esta decisão cai na mesma passada.

## Quando chamar uma pessoa (ESP-20, 2026-12-28)

Só chama uma pessoa quando urgência, ação possível e impacto
visível aparecem juntos. Urgência aqui é o MEI notificado seguindo
um passo a passo com prazo ou valor de débito errado a poucos dias
da exclusão; ação possível é corrigir a regra, republicar ou tirar a
página do ar; impacto visível é a orientação errada chegando a quem
está regularizando agora. Página lenta, checklist salvo perdido no
aparelho e falha de conferência interna ficam na rotina registrada,
sem chamado humano.
