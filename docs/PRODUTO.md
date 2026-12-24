# Produto: Exclusão Simples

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

## Árvore de oportunidade e solução (OST) e North Star (ESP-01, 2026-12-24)

North Star (definição registrada, sem telemetria afirmada; nenhuma coleta nova é prometida nem medida aqui): MEIs notificados que concluem o checklist de regularização e entendem, com fórmula a vista, quanto custa sair do Simples antes de 01/01/2027.

Oportunidades (dor real, antes de solução):
1. O MEI não sabe que foi notificado: a Receita avisa só pelo DTE-SN, sem carta nem e-mail, e a ciência acontece na primeira leitura ou automaticamente no 45º dia, com prazo de 90 dias correndo.
2. O MEI não separa dívida perdoada pela LC 238/2026 da dívida que continua devida (ICMS, ISS e guias após o corte) e paga o que não devia ou deixa de pagar o que devia.
3. O MEI não tem noção do custo pós-exclusão no Lucro Presumido comparado ao DAS-MEI atual e decide no escuro.
4. Prazos espalhados (termo, ciência, 90 dias, exclusão em 01/01/2027, transação PGFN até 29/01/2027) não cabem na cabeça de quem toca o negocio sozinho.

Soluções comparadas para essas oportunidades:
- PWA local e offline em 4 abas: diagnóstico em 3 perguntas, checklist de 8 passos salvo no aparelho, simulador linha a linha com fórmula a vista e prazos com classificador de dívida: adotada. Motivo: cobre descobrir, regularizar, simular e conferir prazo sem conta e sem enviar dado.
- Consulta automática ao DTE-SN com login do MEI: descartada. Motivo: exigiria credencial gov.br de terceiro dentro do app; risco é responsabilidade desproporcionais, e o diagnóstico honesto diz onde conferir.
- Consultoria tributária dentro do app com recomendação fechada: descartada. Motivo: simulação educativa não é consultoria; recomendação fechada sem contador criaria dano.
- Lembretes push de prazo com servidor: adiada. Motivo: quebraria o desenho 100% local; só volta se houver desenho sem servidor e com consentimento claro.

Teste de suposição: Hipótese: se pelo menos 8 em cada 10 MEIs de teste responderem o diagnóstico e disserem corretamente se a dívida exemplo é perdoada ou devida, o fluxo está compreensível; abaixo disso, reescrever as perguntas antes de adicionar função. Limiar é hipótese, sem amostra medida.

## Kano (ESP-01, 2026-12-24)

Classificação como hipótese de produto, sem amostra de usuários e sem nenhum coeficiente inventado (nada de satisfação ou insatisfação numérica sem pesquisa). Regras: funcionalidade Obrigatória incompleta reprova o lançamento; item Indiferente ou Reversa só entra com justificativa registrada na tabela, nunca por inércia.

| Funcionalidade real ou candidata | Classe Kano | Justificativa |
|---|---|---|
| Diagnóstico em 3 perguntas com veredito honesto, sem prometer consulta a Receita | Obrigatória | Sem saber se foi notificado, nada mais importa; prometer consulta falsa seria fraude de expectativa. |
| Checklist de regularização de 8 passos persistente no aparelho | Obrigatória | É o caminho de saída; perder o progresso no meio reprova o produto. |
| Classificador de dívida perdoada pela LC 238/2026 contra devida | Obrigatória | Errar aqui custa dinheiro ou a exclusão. |
| Calculadora de prazos a partir da data do termo (ciência mais 90 dias) | Obrigatória | Prazo perdido não tem volta. |
| Simulador do custo pós-exclusão com fórmula de cada linha a vista | Unidimensional | Quanto mais transparente a conta, melhor a decisão; número fechado sem fórmula vale pouco. |
| Simulações salváveis e laudo imprimível para levar ao contador | Unidimensional | Facilita a conversa com o contador proporcionalmente ao uso. |
| PWA instalável e offline-first | Atrativa | Usar sem internet na rua surpreende quem esperava site comum. |
| Exemplo verificado a mão com MEI de serviços de R$ 10.000,00 por mês | Atrativa | Ver a conta fechando em R$ 1.783,00 contra DAS de R$ 80,90 cria confiança imediata. |
| Temas de cor do aplicativo | Indiferente | Não muda regularização nem simulação; só com justificativa de acessibilidade registrada. |
| Pedido de login gov.br dentro do app | Reversa | MEI rejeita entregar credencial a app desconhecido, com razão; só com justificativa impossível hoje, portanto fora. |

## CD3: custo de atraso dividido pela duração (ESP-01, 2026-12-24)

Custo de atraso por semana em ordem de grandeza declarada como estimativa de trabalho (pontos relativos de dor, retrabalho ou risco por semana de espera; não é receita medida nem promessa). Duração é o tempo até resultado utilizável, em semanas. Razão é custo dividido pela duração. Fila ordenada da maior razão para a menor:

| Ordem | Item candidato | Custo de atraso por semana (estimativa) | Duração até resultado utilizável (semanas) | Razão CD3 |
|---|---|---|---|---|
| 1 | Atualizar regras e prazos para a janela de janeiro de 2027 (nova opção pelo MEI e transação até 29/01/2027) | 100 | 1 | 100,0 |
| 2 | Aviso de vencimento das regras com fonte e data na tela de prazos | 70 | 1 | 70,0 |
| 3 | Guia de conferência no DTE-SN passo a passo com telas descritas | 50 | 2 | 25,0 |
| 4 | Modelar parcelamento em 60 vezes com valor da parcela a partir do total devido | 60 | 3 | 20,0 |
| 5 | Simulação para ME e EPP no Simples, além do MEI | 30 | 5 | 6,0 |

## Pré-mortem (ESP-01, 2026-12-24)

Premissa: daqui a um ano este produto fracassou de forma espetacular e virou exemplo do que não fazer. Causas plausíveis e específicas, cada uma convertida em mitigação, sinal precoce ou decisão com dono:

1. Causa: MEI entende o diagnóstico como certeza oficial e não abre o DTE-SN. Resposta: Mitigação: veredito declara que só o DTE-SN ou e-CAC confirma, com passo direto no checklist; dono: mantenedor.
2. Causa: Regra do perdão muda ou o corte de 13/10/2026 é reinterpretado e o classificador erra. Resposta: Sinal precoce: nova norma ou comunicado da Receita; mitigação: fonte e data nas regras e revisão imediata; dono: mantenedor.
3. Causa: Simulador e lido como valor final a pagar. Resposta: Mitigação: fórmula a vista, limites honestos e orientação de confirmar com contador; dono: mantenedor.
4. Causa: Prazo dos termos de marco de 2026 já vencido e o app promete regularização impossível. Resposta: Decisão: declarar o vencimento e mostrar o que ainda da para fazer; dono: mantenedor.
5. Causa: Dado salvo no aparelho some com limpeza do navegador e o MEI perde o checklist. Resposta: Mitigação: laudo imprimível e exportação da simulação; sinal precoce: relatos de perda; dono: mantenedor.
