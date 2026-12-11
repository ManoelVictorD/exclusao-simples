/**
 * fiscal.ts — as regras fiscais do exclusao-simples, em código puro.
 *
 * Fontes (verificadas em 2026-12-10, ver README § Fontes):
 * - Receita Federal: 404.368 MEIs notificados com Termo de Exclusão no
 *   DTE-SN (disponibilizados 20–23/mar/2026); 1.102.924 empresas no total;
 *   dívida consolidada ~R$ 12,9 bi.
 * - LC 123/2006, art. 16, §§ 1º-A a 1º-D (ciência: 1ª leitura em até 45 dias
 *   ou automática no 45º dia) e art. 31, IV (exclusão com efeitos a partir
 *   de 1º de janeiro do ano seguinte) e § 2º (90 dias para regularizar,
 *   redação da LC 216/2025 — antes eram 30 dias).
 * - LC 238/2026 (21/10/2026): remissão integral da contribuição
 *   previdenciária do DAS-MEI vencida até 13/10/2026, automática a partir
 *   de 01/01/2027, sem pedido; condição: DAS em dia nos 6 meses seguintes.
 *   NÃO cobre ICMS/ISS. Não restitui valores já pagos. (FAQ PGFN.)
 * - LC 238/2026: teto do MEI R$ 110 mil em 2027 e R$ 140 mil em 2028.
 * - Edital PGDAU 6/2026: transação de dívida inscrita com desconto de até
 *   70% e pagamento em até 145 meses, adesão até 29/01/2027 (19h).
 * - Desenrola 3.0 (Prospera MEI): renegociação de dívidas bancárias com
 *   desconto mínimo de 90% nos leilões.
 * - DAS-MEI 2026: 5% do salário mínimo (R$ 1.518,00 → R$ 75,90) + R$ 1,00
 *   (ICMS, comércio/indústria) ou R$ 5,00 (ISS, serviços).
 * - Lucro Presumido (simulador): IRPJ 15% sobre o lucro presumido +
 *   adicional de 10% sobre o presumido que exceder R$ 20 mil/mês; CSLL 9%;
 *   PIS 0,65% + COFINS 3% (cumulativo) sobre a receita bruta; presunção
 *   IRPJ 8% (comércio/indústria) e 32% (serviços); presunção CSLL 12%
 *   (comércio/indústria) e 32% (serviços). ICMS/ISS: alíquota efetiva
 *   informada pelo usuário (varia por estado/município) — nunca inventada.
 *
 * Regra da casa: dinheiro em centavos inteiros, sempre (ver money.ts).
 * Este arquivo NÃO tem dependência de React nem de DOM: é testável puro.
 */

export type Atividade = 'comercio' | 'industria' | 'servicos' | 'misto';

export const ATIVIDADES: Array<{ id: Atividade; label: string; detalhe: string }> = [
  { id: 'comercio', label: 'Comércio', detalhe: 'Venda de produtos' },
  { id: 'industria', label: 'Indústria', detalhe: 'Produção de bens' },
  { id: 'servicos', label: 'Serviços', detalhe: 'Prestação de serviços' },
  { id: 'misto', label: 'Misto', detalhe: 'Metade comércio, metade serviços' },
];

/** Salário mínimo 2026, em centavos (R$ 1.518,00). */
export const SALARIO_MINIMO_2026_CENTS = 151_800;
/** DAS-MEI 2026: 5% do salário mínimo, em centavos (R$ 75,90). */
export const DAS_BASE_CENTS = 7_590;
/** Acréscimo do ICMS no DAS-MEI (comércio/indústria), em centavos. */
export const DAS_ICMS_CENTS = 100;
/** Acréscimo do ISS no DAS-MEI (serviços), em centavos. */
export const DAS_ISS_CENTS = 500;
/** Último vencimento coberto pelo perdão da LC 238/2026. */
export const PERDAO_CUTOFF_ISO = '2026-10-13';
/** Data em que a exclusão produz efeitos (e o perdão entra em vigor). */
export const EXCLUSAO_EFEITOS_ISO = '2027-01-01';
/** Fim da adesão ao Edital PGDAU 6/2026 (transação). */
export const EDITAL_PGDAU_FIM_ISO = '2027-01-29';
/** Teto anual de faturamento do MEI por ano (LC 238/2026). */
export const TETO_MEI_ANUAL = { 2026: 81_000, 2027: 110_000, 2028: 140_000 } as const;
/** MEIs notificados com Termo de Exclusão em 2026 (Receita Federal). */
export const MEIS_NOTIFICADOS = 404_368;
/** Empresas notificadas no total em 2026 (MEI + ME/EPP). */
export const EMPRESAS_NOTIFICADAS = 1_102_924;

/** DAS-MEI mensal em 2026, em centavos, por atividade. */
export function dasMeiMensal(atividade: Atividade): number {
  switch (atividade) {
    case 'comercio':
    case 'industria':
      return DAS_BASE_CENTS + DAS_ICMS_CENTS; // R$ 76,90
    case 'servicos':
      return DAS_BASE_CENTS + DAS_ISS_CENTS; // R$ 80,90
    case 'misto':
      return DAS_BASE_CENTS + DAS_ICMS_CENTS + DAS_ISS_CENTS; // R$ 81,90
  }
}

export type TipoDivida = 'inss' | 'icms' | 'iss';

export type ClassificacaoDivida = {
  status: 'perdoada' | 'devida';
  motivo: string;
};

/**
 * Classifica uma dívida do Relatório de Pendências entre perdoada (LC
 * 238/2026) e devida. O perdão cobre SÓ a contribuição previdenciária
 * federal (INSS do DAS-MEI) vencida até 13/10/2026 — ICMS e ISS nunca são
 * perdoados por essa lei, e guia vencida depois do corte também não é.
 */
export function classificarDivida(tipo: TipoDivida, vencimentoISO: string): ClassificacaoDivida {
  const vencimento = parseISODate(vencimentoISO);
  if (vencimento === null) {
    return {
      status: 'devida',
      motivo:
        'Data de vencimento inválida — trate como devida e confira o valor exato no Relatório de Pendências.',
    };
  }
  const corte = parseISODate(PERDAO_CUTOFF_ISO) as Date;
  if (tipo === 'inss' && vencimento.getTime() <= corte.getTime()) {
    return {
      status: 'perdoada',
      motivo:
        'Perdoada pela LC 238/2026: INSS do DAS-MEI vencido até 13/10/2026, extinto automaticamente em 01/01/2027 — sem pedido. Condição: manter o DAS em dia nos 6 meses seguintes.',
    };
  }
  if (tipo === 'inss') {
    return {
      status: 'devida',
      motivo:
        'Devida: INSS do DAS-MEI vencido depois de 13/10/2026 — fora do corte do perdão da LC 238/2026. Pague ou parcele no Portal do Simples Nacional.',
    };
  }
  return {
    status: 'devida',
    motivo:
      'Devida: o perdão da LC 238/2026 cobre só a parte federal (INSS). ICMS/ISS continuam devidos — pague ou parcele no Portal do Simples Nacional.',
  };
}

/** Converte "aaaa-mm-dd" em Date UTC (meio-dia, para evitar fuso). Null se inválida. */
export function parseISODate(iso: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  if (
    date.getUTCFullYear() !== y ||
    date.getUTCMonth() !== m - 1 ||
    date.getUTCDate() !== d
  ) {
    return null;
  }
  return date;
}

/** Soma dias corridos a uma data ISO e devolve "aaaa-mm-dd".
 * Total dentro do contrato `string | null`: dias não inteiros ou que
 * estouram o range de Date devolvem `null` em vez de lançar `RangeError`
 * (ex.: `addDaysISO('2026-10-13', 1e9)` — auditoria 11/12, pass 3). */
export function addDaysISO(iso: string, days: number): string | null {
  const date = parseISODate(iso);
  if (date === null) return null;
  if (!Number.isInteger(days)) return null;
  date.setUTCDate(date.getUTCDate() + days);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10);
}

/**
 * Data da ciência do Termo de Exclusão (LC 123/2006, art. 16):
 * a data da primeira leitura, se feita em até 45 dias da disponibilização;
 * senão, automática no 45º dia — mesmo sem o MEI ter visto nada.
 */
export function dataCiencia(disponibilizacaoISO: string, leituraISO?: string): string | null {
  const disp = parseISODate(disponibilizacaoISO);
  if (disp === null) return null;
  if (leituraISO) {
    const leitura = parseISODate(leituraISO);
    if (leitura !== null && leitura.getTime() >= disp.getTime()) {
      const limite = addDaysISO(disponibilizacaoISO, 45);
      if (limite !== null && leituraISO <= limite) return leituraISO;
    }
  }
  return addDaysISO(disponibilizacaoISO, 45);
}

/** Prazo final de regularização: 90 dias corridos da ciência (LC 216/2025). */
export function prazoRegularizacao(cienciaISO: string): string | null {
  return addDaysISO(cienciaISO, 90);
}

/** Formata "aaaa-mm-dd" como "dd/mm/aaaa". Devolve o texto original se inválida. */
export function formatarDataBR(iso: string): string {
  const date = parseISODate(iso);
  if (date === null) return iso;
  const dd = String(date.getUTCDate()).padStart(2, '0');
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${date.getUTCFullYear()}`;
}

// ---------------------------------------------------------------------------
// Simulador do custo pós-exclusão
// ---------------------------------------------------------------------------

export type SimulationInput = {
  /** Faturamento mensal, em centavos. */
  faturamentoMensalCents: number;
  atividade: Atividade;
  /**
   * Alíquota efetiva de ICMS (comércio/indústria) ou ISS (serviços/misto),
   * em % — informada pelo usuário, porque varia por estado/município.
   */
  aliquotaIcmsIssPercent: number;
  /** Folha mensal de salários, em centavos (0 = sem empregados). */
  folhaMensalCents: number;
  /** Honorários mensais de contador, em centavos. */
  contadorMensalCents: number;
};

export type SimulationLine = {
  label: string;
  formula: string;
  /** Valor mensal, em centavos. */
  cents: number;
};

export type SimulationResult = {
  input: SimulationInput;
  /** Linhas de tributos/encargos pós-exclusão (mensal). */
  linhas: SimulationLine[];
  /** Soma dos tributos (sem contador), mensal, em centavos. */
  totalTributosCents: number;
  /** Total mensal pós-exclusão (tributos + contador), em centavos. */
  totalMensalCents: number;
  /** Total anual pós-exclusão, em centavos. */
  totalAnualCents: number;
  /** DAS-MEI mensal, em centavos. */
  dasMeiCents: number;
  /** DAS-MEI anual, em centavos. */
  dasMeiAnualCents: number;
  /** Diferença mensal (pós-exclusão − DAS), em centavos. */
  diferencaMensalCents: number;
  /** Quantas vezes o custo mensal pós-exclusão é maior que o DAS. */
  vezes: number;
  /** Base presumida do IRPJ, em centavos (para exibir a conta). */
  baseIrpjCents: number;
  /** Base presumida da CSLL, em centavos. */
  baseCsllCents: number;
};

/** % de um valor em centavos, arredondada para o centavo mais próximo. */
function pct(cents: number, percent: number): number {
  return Math.round((cents * percent) / 100);
}

/** Presunção do IRPJ por atividade (Lucro Presumido). */
export function presuncaoIrpj(atividade: Atividade): number {
  switch (atividade) {
    case 'comercio':
    case 'industria':
      return 8;
    case 'servicos':
      return 32;
    case 'misto':
      return 20; // 8% da metade comércio + 32% da metade serviços
  }
}

/** Presunção da CSLL por atividade (Lucro Presumido). */
export function presuncaoCsll(atividade: Atividade): number {
  switch (atividade) {
    case 'comercio':
    case 'industria':
      return 12;
    case 'servicos':
      return 32;
    case 'misto':
      return 22; // 12% da metade comércio + 32% da metade serviços
  }
}

/** Alíquota efetiva padrão de ICMS/ISS por atividade (editável no app). */
export function aliquotaPadrao(atividade: Atividade): number {
  switch (atividade) {
    case 'comercio':
    case 'industria':
      return 4;
    case 'servicos':
      return 3;
    case 'misto':
      return 3.5;
  }
}

/**
 * Simula o custo mensal de uma microempresa fora do Simples Nacional
 * (Lucro Presumido) e compara com o DAS-MEI. Todas as fórmulas estão nas
 * linhas do resultado — nenhum número aparece sem a conta que o gerou.
 * Valores em centavos inteiros; arredondamento por linha.
 */
export function simularCustoPosExclusao(input: SimulationInput): SimulationResult {
  const receita = input.faturamentoMensalCents;
  const baseIrpj = pct(receita, presuncaoIrpj(input.atividade));
  const baseCsll = pct(receita, presuncaoCsll(input.atividade));

  const irpj = pct(baseIrpj, 15);
  const excedenteIrpj = Math.max(0, baseIrpj - 2_000_000); // R$ 20 mil/mês
  const irpjAdicional = pct(excedenteIrpj, 10);
  const csll = pct(baseCsll, 9);
  const pis = pct(receita, 0.65);
  const cofins = pct(receita, 3);
  const icmsIss = pct(receita, input.aliquotaIcmsIssPercent);
  const inssPatronal = pct(input.folhaMensalCents, 20);
  const fgts = pct(input.folhaMensalCents, 8);

  const impostoLabel = input.atividade === 'servicos' || input.atividade === 'misto' ? 'ISS' : 'ICMS';

  const linhas: SimulationLine[] = [
    {
      label: 'IRPJ — 15% sobre o lucro presumido',
      formula: `15% × ${presuncaoIrpj(input.atividade)}% da receita`,
      cents: irpj,
    },
  ];
  if (irpjAdicional > 0) {
    linhas.push({
      label: 'IRPJ adicional — 10% sobre o presumido acima de R$ 20 mil/mês',
      formula: '10% × (lucro presumido − R$ 20.000,00)',
      cents: irpjAdicional,
    });
  }
  linhas.push(
    {
      label: 'CSLL — 9% sobre o lucro presumido',
      formula: `9% × ${presuncaoCsll(input.atividade)}% da receita`,
      cents: csll,
    },
    {
      label: 'PIS — 0,65% sobre a receita bruta',
      formula: '0,65% × receita bruta',
      cents: pis,
    },
    {
      label: 'COFINS — 3% sobre a receita bruta',
      formula: '3% × receita bruta',
      cents: cofins,
    },
    {
      label: `${impostoLabel} — alíquota informada por você`,
      formula: `${input.aliquotaIcmsIssPercent}% × receita bruta`,
      cents: icmsIss,
    },
  );
  if (input.folhaMensalCents > 0) {
    linhas.push(
      {
        label: 'INSS patronal — 20% sobre a folha',
        formula: '20% × folha de salários',
        cents: inssPatronal,
      },
      {
        label: 'FGTS — 8% sobre a folha',
        formula: '8% × folha de salários',
        cents: fgts,
      },
    );
  }
  linhas.push({
    label: 'Contador — honorários mensais informados por você',
    formula: 'valor informado no simulador',
    cents: input.contadorMensalCents,
  });

  const totalTributos = linhas
    .filter((l) => l.label !== 'Contador — honorários mensais informados por você')
    .reduce((acc, l) => acc + l.cents, 0);
  const totalMensal = linhas.reduce((acc, l) => acc + l.cents, 0);
  const dasMei = dasMeiMensal(input.atividade);

  return {
    input,
    linhas,
    totalTributosCents: totalTributos,
    totalMensalCents: totalMensal,
    totalAnualCents: totalMensal * 12,
    dasMeiCents: dasMei,
    dasMeiAnualCents: dasMei * 12,
    diferencaMensalCents: totalMensal - dasMei,
    vezes: dasMei > 0 ? totalMensal / dasMei : 0,
    baseIrpjCents: baseIrpj,
    baseCsllCents: baseCsll,
  };
}
