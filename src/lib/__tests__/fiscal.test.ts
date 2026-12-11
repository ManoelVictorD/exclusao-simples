/**
 * fiscal.test.ts — testes do motor fiscal.
 *
 * Valores conferidos à mão a partir das fontes (ver fiscal.ts):
 * - DAS-MEI 2026: R$ 75,90 + R$ 1,00 (ICMS) ou R$ 5,00 (ISS).
 * - LC 238/2026: perdão do INSS do DAS-MEI vencido até 13/10/2026.
 * - Ciência: 1ª leitura em até 45 dias ou automática no 45º dia;
 *   regularização: +90 dias (LC 216/2025).
 * - Lucro Presumido: IRPJ 15% (+10% acima de R$ 20 mil/mês de presumido),
 *   CSLL 9%, PIS 0,65%, COFINS 3%; presunção IRPJ 8%/32%, CSLL 12%/32%.
 */
import { describe, expect, it } from 'vitest';
import {
  addDaysISO,
  aliquotaPadrao,
  classificarDivida,
  dasMeiMensal,
  dataCiencia,
  formatarDataBR,
  presuncaoCsll,
  presuncaoIrpj,
  prazoRegularizacao,
  simularCustoPosExclusao,
  type SimulationInput,
} from '../fiscal';

describe('DAS-MEI 2026', () => {
  it('comércio/indústria: R$ 76,90 (R$ 75,90 + R$ 1,00 ICMS)', () => {
    expect(dasMeiMensal('comercio')).toBe(7_690);
    expect(dasMeiMensal('industria')).toBe(7_690);
  });
  it('serviços: R$ 80,90 (R$ 75,90 + R$ 5,00 ISS)', () => {
    expect(dasMeiMensal('servicos')).toBe(8_090);
  });
  it('misto: R$ 81,90', () => {
    expect(dasMeiMensal('misto')).toBe(8_190);
  });
});

describe('classificação de dívida — LC 238/2026', () => {
  it('INSS vencido até 13/10/2026 é perdoado', () => {
    expect(classificarDivida('inss', '2026-10-13').status).toBe('perdoada');
    expect(classificarDivida('inss', '2026-03-20').status).toBe('perdoada');
  });
  it('INSS vencido depois de 13/10/2026 continua devido', () => {
    expect(classificarDivida('inss', '2026-10-14').status).toBe('devida');
    expect(classificarDivida('inss', '2026-12-20').status).toBe('devida');
  });
  it('ICMS/ISS nunca são perdoados por essa lei', () => {
    expect(classificarDivida('icms', '2026-01-10').status).toBe('devida');
    expect(classificarDivida('iss', '2026-10-13').status).toBe('devida');
  });
  it('data inválida é tratada como devida (fail-closed, A30)', () => {
    expect(classificarDivida('inss', 'não-é-data').status).toBe('devida');
    expect(classificarDivida('inss', '2026-13-40').status).toBe('devida');
  });
});

describe('prazos do termo — LC 123/2006 art. 16 e LC 216/2025', () => {
  it('sem leitura, a ciência é automática no 45º dia', () => {
    // 20/mar/2026 + 45 dias = 04/mai/2026
    expect(dataCiencia('2026-03-20')).toBe('2026-05-04');
  });
  it('leitura dentro de 45 dias define a ciência', () => {
    expect(dataCiencia('2026-03-20', '2026-04-02')).toBe('2026-04-02');
  });
  it('leitura depois de 45 dias não muda a ciência automática', () => {
    expect(dataCiencia('2026-03-20', '2026-06-01')).toBe('2026-05-04');
  });
  it('prazo de regularização: 90 dias da ciência', () => {
    // 04/mai/2026 + 90 dias = 02/ago/2026
    expect(prazoRegularizacao('2026-05-04')).toBe('2026-08-02');
    // 02/abr/2026 + 90 dias = 01/jul/2026
    expect(prazoRegularizacao('2026-04-02')).toBe('2026-07-01');
  });
  it('data inválida devolve null (nunca quebra)', () => {
    expect(dataCiencia('x')).toBeNull();
    expect(prazoRegularizacao('x')).toBeNull();
  });
  it('addDaysISO é total: dias absurdos devolvem null, não lançam (auditoria 11/12, pass 3)', () => {
    expect(addDaysISO('2026-10-13', 1e9)).toBeNull();
    expect(addDaysISO('2026-10-13', 1.5)).toBeNull();
    expect(addDaysISO('2026-10-13', NaN)).toBeNull();
    expect(addDaysISO('2026-10-13', 45)).toBe('2026-11-27');
    expect(addDaysISO('x', 45)).toBeNull();
  });
  it('formatarDataBR', () => {
    expect(formatarDataBR('2027-01-01')).toBe('01/01/2027');
    expect(formatarDataBR('invalida')).toBe('invalida');
  });
});

describe('presunções do Lucro Presumido', () => {
  it('IRPJ: 8% comércio/indústria, 32% serviços, 20% misto', () => {
    expect(presuncaoIrpj('comercio')).toBe(8);
    expect(presuncaoIrpj('industria')).toBe(8);
    expect(presuncaoIrpj('servicos')).toBe(32);
    expect(presuncaoIrpj('misto')).toBe(20);
  });
  it('CSLL: 12% comércio/indústria, 32% serviços, 22% misto', () => {
    expect(presuncaoCsll('comercio')).toBe(12);
    expect(presuncaoCsll('industria')).toBe(12);
    expect(presuncaoCsll('servicos')).toBe(32);
    expect(presuncaoCsll('misto')).toBe(22);
  });
  it('alíquota padrão de ICMS/ISS', () => {
    expect(aliquotaPadrao('comercio')).toBe(4);
    expect(aliquotaPadrao('servicos')).toBe(3);
    expect(aliquotaPadrao('misto')).toBe(3.5);
  });
});

describe('simulador — valores conferidos à mão', () => {
  const base: SimulationInput = {
    faturamentoMensalCents: 1_000_000, // R$ 10.000,00
    atividade: 'servicos',
    aliquotaIcmsIssPercent: 3,
    folhaMensalCents: 0,
    contadorMensalCents: 35_000, // R$ 350,00
  };

  it('serviços, R$ 10 mil/mês: tributos R$ 1.433,00; total R$ 1.783,00', () => {
    const r = simularCustoPosExclusao(base);
    // IRPJ 48.000 + CSLL 28.800 + PIS 6.500 + COFINS 30.000 + ISS 30.000
    expect(r.totalTributosCents).toBe(143_300);
    expect(r.totalMensalCents).toBe(178_300);
    expect(r.totalAnualCents).toBe(2_139_600);
    expect(r.dasMeiCents).toBe(8_090);
    expect(r.diferencaMensalCents).toBe(170_210);
    expect(r.vezes).toBeCloseTo(22.04, 1);
    expect(r.baseIrpjCents).toBe(320_000);
    expect(r.baseCsllCents).toBe(320_000);
  });

  it('comércio, R$ 10 mil/mês: tributos R$ 993,00; total R$ 1.343,00', () => {
    const r = simularCustoPosExclusao({ ...base, atividade: 'comercio', aliquotaIcmsIssPercent: 4 });
    // IRPJ 12.000 + CSLL 10.800 + PIS 6.500 + COFINS 30.000 + ICMS 40.000
    expect(r.totalTributosCents).toBe(99_300);
    expect(r.totalMensalCents).toBe(134_300);
    expect(r.dasMeiCents).toBe(7_690);
  });

  it('folha soma INSS patronal (20%) + FGTS (8%)', () => {
    const r = simularCustoPosExclusao({ ...base, folhaMensalCents: 300_000 });
    expect(r.totalMensalCents).toBe(178_300 + 60_000 + 24_000);
    expect(r.linhas.some((l) => l.label.startsWith('INSS patronal'))).toBe(true);
    expect(r.linhas.some((l) => l.label.startsWith('FGTS'))).toBe(true);
  });

  it('sem folha, não há linha de INSS/FGTS', () => {
    const r = simularCustoPosExclusao(base);
    expect(r.linhas.some((l) => l.label.startsWith('INSS patronal'))).toBe(false);
  });

  it('IRPJ adicional: presumido acima de R$ 20 mil/mês paga 10% sobre o excedente', () => {
    const r = simularCustoPosExclusao({ ...base, faturamentoMensalCents: 10_000_000 });
    // base IRPJ 3.200.000; excedente 1.200.000; adicional 120.000; IRPJ 480.000
    const adicional = r.linhas.find((l) => l.label.startsWith('IRPJ adicional'));
    expect(adicional?.cents).toBe(120_000);
    expect(r.linhas.find((l) => l.label.startsWith('IRPJ —'))?.cents).toBe(480_000);
  });

  it('faturamento zero: só o contador; diferença negativa (mais barato fora?) não — DAS continua', () => {
    const r = simularCustoPosExclusao({ ...base, faturamentoMensalCents: 0 });
    expect(r.totalTributosCents).toBe(0);
    expect(r.totalMensalCents).toBe(35_000);
    expect(r.diferencaMensalCents).toBe(35_000 - 8_090);
  });

  it('toda linha tem fórmula e valor inteiro em centavos', () => {
    const r = simularCustoPosExclusao(base);
    for (const l of r.linhas) {
      expect(l.formula.length).toBeGreaterThan(0);
      expect(Number.isInteger(l.cents)).toBe(true);
      expect(l.cents).toBeGreaterThanOrEqual(0);
    }
    expect(r.linhas.reduce((a, l) => a + l.cents, 0)).toBe(r.totalMensalCents);
  });
});
