/**
 * checklist.ts — os 8 passos da regularização do MEI notificado.
 *
 * A ordem é a ordem do processo: primeiro descobrir se há termo, depois
 * ler o que deve, depois separar o perdoado do devido, depois pagar ou
 * parcelar, depois garantir o perdão, depois cuidar do banco e por fim
 * conferir o enquadramento em janeiro de 2027.
 */
export type ChecklistStep = {
  id: string;
  titulo: string;
  oQueFazer: string;
  onde: string;
  prazo: string;
};

export const CHECKLIST_STEPS: ChecklistStep[] = [
  {
    id: 'dte',
    titulo: 'Abrir o DTE-SN e procurar o Termo de Exclusão',
    oQueFazer:
      'A Receita não manda carta nem e-mail: o aviso chega só pelo Domicílio Tributário Eletrônico do Simples Nacional (DTE-SN). Entre e veja se há um Termo de Exclusão no seu CNPJ. A ciência acontece na primeira leitura (se feita em até 45 dias da disponibilização) ou automaticamente no 45º dia — mesmo sem você ter visto nada.',
    onde: 'Portal do Simples Nacional → DTE-SN, ou e-CAC (gov.br prata/ouro ou certificado digital)',
    prazo: 'Hoje — o prazo corre mesmo sem leitura',
  },
  {
    id: 'relatorio',
    titulo: 'Abrir o Relatório de Pendências',
    oQueFazer:
      'Dentro do termo há o link “Relatório de Pendências”: é a lista exata dos débitos que motivaram a exclusão, com valores e vencimentos. Sem ele você não sabe o que deve — nem o que já está perdoado.',
    onde: 'Dentro do Termo de Exclusão, no DTE-SN',
    prazo: 'Junto com o passo 1',
  },
  {
    id: 'separar',
    titulo: 'Separar o que é perdoado do que continua devido',
    oQueFazer:
      'A LC 238/2026 perdoa a parte federal do DAS-MEI — a contribuição previdenciária (INSS) vencida até 13/10/2026 — com extinção automática em 01/01/2027, sem pedido. NÃO perdoa: ICMS e ISS (estadual/municipal) nem guias vencidas depois de 13/10/2026. Risque do relatório só o que é perdoado; o resto continua devido.',
    onde: 'Use a aba “Prazos e perdão” para classificar cada dívida',
    prazo: 'Antes de pagar qualquer coisa',
  },
  {
    id: 'regularizar',
    titulo: 'Pagar ou parcelar o que continua devido',
    oQueFazer:
      'O que não foi perdoado se regulariza no Portal do Simples Nacional: à vista ou em até 60 parcelas. Se a dívida já foi inscrita em dívida ativa, o caminho é a transação na PGFN — o Edital PGDAU 6/2026 dá desconto de até 70% (sobre multas, juros e encargos) e pagamento em até 145 meses, com adesão até 29/01/2027.',
    onde: 'Portal do Simples Nacional (parcelamento) · PGFN — Regularize (transação)',
    prazo: 'Até 29/01/2027 para a transação com desconto',
  },
  {
    id: 'das-em-dia',
    titulo: 'Manter o DAS em dia nos 6 meses seguintes',
    oQueFazer:
      'O perdão da LC 238/2026 tem condição: pagar em dia as guias mensais do DAS durante os seis meses seguintes à entrada em vigor (janeiro a junho de 2027). Parar de pagar agora é o jeito mais rápido de perder o benefício — e o DAS em dia também mantém a cobertura do INSS (auxílio, salário-maternidade, aposentadoria).',
    onde: 'Portal do Simples Nacional — emissão do DAS',
    prazo: 'Janeiro a junho de 2027, todo mês',
  },
  {
    id: 'banco',
    titulo: 'Renegociar dívidas bancárias (Desenrola 3.0)',
    oQueFazer:
      'Dívida com banco não é dívida com a Receita — o perdão não cobre. O Desenrola 3.0 (Prospera MEI) prevê a renegociação das dívidas bancárias de MEIs com desconto mínimo de 90% nos leilões de carteiras. Procure o seu banco e pergunte pela renegociação do Desenrola para MEI.',
    onde: 'Seu banco (agência, app ou central)',
    prazo: 'Leilões a partir de novembro de 2026 — procure já',
  },
  {
    id: 'conferir-janeiro',
    titulo: 'Em janeiro de 2027, conferir o enquadramento',
    oQueFazer:
      'Em janeiro de 2027, confira no Portal do Simples Nacional se o seu enquadramento foi mantido, restabelecido ou se a exclusão se confirmou. Quem regularizou tudo no prazo teve o termo tornado sem efeito e continua MEI sem precisar fazer mais nada. Quem não regularizou sai do Simples (e do MEI) em 01/01/2027.',
    onde: 'Portal do Simples Nacional — consulta de optante',
    prazo: 'Janeiro de 2027',
  },
  {
    id: 'nova-opcao',
    titulo: 'Se foi excluído: pedir nova opção em janeiro',
    oQueFazer:
      'A exclusão não tira o direito ao perdão (LC 238/2026, art. 10) e o pedido para voltar a ser MEI continua sendo feito em janeiro. Antes de pedir, quite ou parcele o que restou devido — débito sem exigibilidade suspensa impede a opção pelo Simples (LC 123/2006, art. 17, V). Use o simulador para ver quanto custa ficar fora do Simples enquanto isso.',
    onde: 'Portal do Simples Nacional — opção pelo Simples/MEI',
    prazo: 'Janeiro de 2027',
  },
];
