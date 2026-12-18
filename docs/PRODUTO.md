# Produto — Exclusão Simples

Checklist de regularização + simulador do custo pós-exclusão do Simples Nacional para o MEI notificado pela Receita Federal (404.368 MEIs em 2026): dívidas perdoadas pela LC 238/2026 × dívidas devidas, parcelamento, Desenrola e o custo de sair do Simples em 01/01/2027. Tudo local e offline, em pt-BR. PWA.

## Persona
Quem sente a dor que este projeto resolve, no contexto de uso real
descrito no README. Sem persona inventada além do uso documentado.

## Métrica de sucesso
A tarefa principal conclui sem erro e sem vazamento: suíte verde,
console limpo, demonstração abrindo e fluxo principal executável de
ponta a ponta por um usuário novo seguindo o "Como usar".

## Critérios de aceite
- Fluxo principal funciona como documentado, com estados de erro claros.
- Nenhum dado sai do dispositivo/serviço sem necessidade declarada
  (ver PRIVACY.md quando aplicável).
- Acessível por teclado, com foco visível e movimento reduzido.
- Regressão coberta por teste automatizado no CI.
