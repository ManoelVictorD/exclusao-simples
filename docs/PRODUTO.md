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

## Arvore de oportunidade e solucao (OST) e North Star (ESP-01, 2026-12-24)

North Star (definicao registrada, sem telemetria afirmada; nenhuma coleta nova e prometida nem medida aqui): MEIs notificados que concluem o checklist de regularizacao e entendem, com formula a vista, quanto custa sair do Simples antes de 01/01/2027.

Oportunidades (dor real, antes de solucao):
1. O MEI nao sabe que foi notificado: a Receita avisa so pelo DTE-SN, sem carta nem e-mail, e a ciencia acontece na primeira leitura ou automaticamente no 45o dia, com prazo de 90 dias correndo.
2. O MEI nao separa divida perdoada pela LC 238/2026 da divida que continua devida (ICMS, ISS e guias apos o corte) e paga o que nao devia ou deixa de pagar o que devia.
3. O MEI nao tem nocao do custo pos-exclusao no Lucro Presumido comparado ao DAS-MEI atual e decide no escuro.
4. Prazos espalhados (termo, ciencia, 90 dias, exclusao em 01/01/2027, transacao PGFN ate 29/01/2027) nao cabem na cabeca de quem toca o negocio sozinho.

Solucoes comparadas para essas oportunidades:
- PWA local e offline em 4 abas: diagnostico em 3 perguntas, checklist de 8 passos salvo no aparelho, simulador linha a linha com formula a vista e prazos com classificador de divida: adotada. Motivo: cobre descobrir, regularizar, simular e conferir prazo sem conta e sem enviar dado.
- Consulta automatica ao DTE-SN com login do MEI: descartada. Motivo: exigiria credencial gov.br de terceiro dentro do app; risco e responsabilidade desproporcionais, e o diagnostico honesto diz onde conferir.
- Consultoria tributaria dentro do app com recomendacao fechada: descartada. Motivo: simulacao educativa nao e consultoria; recomendacao fechada sem contador criaria dano.
- Lembretes push de prazo com servidor: adiada. Motivo: quebraria o desenho 100% local; so volta se houver desenho sem servidor e com consentimento claro.

Teste de suposicao: Hipotese: se pelo menos 8 em cada 10 MEIs de teste responderem o diagnostico e disserem corretamente se a divida exemplo e perdoada ou devida, o fluxo esta compreensivel; abaixo disso, reescrever as perguntas antes de adicionar funcao. Limiar e hipotese, sem amostra medida.

## Kano (ESP-01, 2026-12-24)

Classificacao como hipotese de produto, sem amostra de usuarios e sem nenhum coeficiente inventado (nada de satisfacao ou insatisfacao numerica sem pesquisa). Regras: funcionalidade Obrigatória incompleta reprova o lancamento; item Indiferente ou Reversa so entra com justificativa registrada na tabela, nunca por inercia.

| Funcionalidade real ou candidata | Classe Kano | Justificativa |
|---|---|---|
| Diagnostico em 3 perguntas com veredito honesto, sem prometer consulta a Receita | Obrigatória | Sem saber se foi notificado, nada mais importa; prometer consulta falsa seria fraude de expectativa. |
| Checklist de regularizacao de 8 passos persistente no aparelho | Obrigatória | E o caminho de saida; perder o progresso no meio reprova o produto. |
| Classificador de divida perdoada pela LC 238/2026 contra devida | Obrigatória | Errar aqui custa dinheiro ou a exclusao. |
| Calculadora de prazos a partir da data do termo (ciencia mais 90 dias) | Obrigatória | Prazo perdido nao tem volta. |
| Simulador do custo pos-exclusao com formula de cada linha a vista | Unidimensional | Quanto mais transparente a conta, melhor a decisao; numero fechado sem formula vale pouco. |
| Simulacoes salvareis e laudo imprimivel para levar ao contador | Unidimensional | Facilita a conversa com o contador proporcionalmente ao uso. |
| PWA instalavel e offline-first | Atrativa | Usar sem internet na rua surpreende quem esperava site comum. |
| Exemplo verificado a mao com MEI de servicos de R$ 10.000,00 por mes | Atrativa | Ver a conta fechando em R$ 1.783,00 contra DAS de R$ 80,90 cria confianca imediata. |
| Temas de cor do aplicativo | Indiferente | Nao muda regularizacao nem simulacao; so com justificativa de acessibilidade registrada. |
| Pedido de login gov.br dentro do app | Reversa | MEI rejeita entregar credencial a app desconhecido, com razao; so com justificativa impossivel hoje, portanto fora. |

## CD3: custo de atraso dividido pela duracao (ESP-01, 2026-12-24)

Custo de atraso por semana em ordem de grandeza declarada como estimativa de trabalho (pontos relativos de dor, retrabalho ou risco por semana de espera; nao e receita medida nem promessa). Duracao e o tempo ate resultado utilizavel, em semanas. Razao e custo dividido pela duracao. Fila ordenada da maior razao para a menor:

| Ordem | Item candidato | Custo de atraso por semana (estimativa) | Duracao ate resultado utilizavel (semanas) | Razao CD3 |
|---|---|---|---|---|
| 1 | Atualizar regras e prazos para a janela de janeiro de 2027 (nova opcao pelo MEI e transacao ate 29/01/2027) | 100 | 1 | 100,0 |
| 2 | Aviso de vencimento das regras com fonte e data na tela de prazos | 70 | 1 | 70,0 |
| 3 | Guia de conferência no DTE-SN passo a passo com telas descritas | 50 | 2 | 25,0 |
| 4 | Modelar parcelamento em 60 vezes com valor da parcela a partir do total devido | 60 | 3 | 20,0 |
| 5 | Simulacao para ME e EPP no Simples, alem do MEI | 30 | 5 | 6,0 |

## Pre-mortem (ESP-01, 2026-12-24)

Premissa: daqui a um ano este produto fracassou de forma espetacular e virou exemplo do que nao fazer. Causas plausiveis e especificas, cada uma convertida em mitigacao, sinal precoce ou decisao com dono:

1. Causa: MEI entende o diagnostico como certeza oficial e nao abre o DTE-SN. Resposta: Mitigacao: veredito declara que so o DTE-SN ou e-CAC confirma, com passo direto no checklist; dono: mantenedor.
2. Causa: Regra do perdao muda ou o corte de 13/10/2026 e reinterpretado e o classificador erra. Resposta: Sinal precoce: nova norma ou comunicado da Receita; mitigacao: fonte e data nas regras e revisao imediata; dono: mantenedor.
3. Causa: Simulador e lido como valor final a pagar. Resposta: Mitigacao: formula a vista, limites honestos e orientacao de confirmar com contador; dono: mantenedor.
4. Causa: Prazo dos termos de marco de 2026 ja vencido e o app promete regularizacao impossivel. Resposta: Decisao: declarar o vencimento e mostrar o que ainda da para fazer; dono: mantenedor.
5. Causa: Dado salvo no aparelho some com limpeza do navegador e o MEI perde o checklist. Resposta: Mitigacao: laudo imprimivel e exportacao da simulacao; sinal precoce: relatos de perda; dono: mantenedor.
