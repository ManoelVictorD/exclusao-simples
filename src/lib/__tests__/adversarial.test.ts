/**
 * adversarial.test.ts — teste adversário do motor (baseline A21, versão
 * local): entradas hostis, extremas e malformadas NÃO podem quebrar o
 * cálculo, produzir NaN/Infinity, valor negativo ou total diferente da
 * soma das linhas. O property test varre o espaço de entradas válidas.
 */
import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { simularCustoPosExclusao, type Atividade, type SimulationInput } from '../fiscal';
import { simulationInputSchema } from '../schemas';
import { parseBRLToCents } from '../money';

const ATIVIDADES: Atividade[] = ['comercio', 'industria', 'servicos', 'misto'];

describe('teste adversário — simulador', () => {
  it('entrada máxima não produz NaN, Infinity nem negativo', () => {
    const hostil: SimulationInput = {
      faturamentoMensalCents: 99_999_999_999_999,
      atividade: 'servicos',
      aliquotaIcmsIssPercent: 20,
      folhaMensalCents: 99_999_999_999_999,
      contadorMensalCents: 10_000_000,
    };
    const r = simularCustoPosExclusao(hostil);
    expect(Number.isFinite(r.totalMensalCents)).toBe(true);
    expect(Number.isFinite(r.totalAnualCents)).toBe(true);
    expect(r.totalMensalCents).toBeGreaterThan(0);
    expect(r.linhas.every((l) => Number.isInteger(l.cents) && l.cents >= 0)).toBe(true);
    expect(r.linhas.reduce((a, l) => a + l.cents, 0)).toBe(r.totalMensalCents);
  });

  it('schema rejeita o hostil fora da faixa (e o motor nunca o recebe)', () => {
    expect(
      simulationInputSchema.safeParse({
        faturamentoMensalCents: Number.MAX_SAFE_INTEGER,
        atividade: 'servicos',
        aliquotaIcmsIssPercent: 99,
        folhaMensalCents: -5,
        contadorMensalCents: 0,
      }).success,
    ).toBe(false);
  });

  it('parseBRLToCents rejeita texto hostil', () => {
    expect(parseBRLToCents('<script>alert(1)</script>')).toBeNull();
    expect(parseBRLToCents('1.2.3,45')).toBeNull();
    expect(parseBRLToCents('-100')).toBeNull();
    expect(parseBRLToCents('')).toBeNull();
    expect(parseBRLToCents('R$ 1.234,56')).toBe(123_456);
    expect(parseBRLToCents('8000')).toBe(800_000);
  });

  it('propriedade: para qualquer entrada válida, total = soma das linhas, sem NaN', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 100_000_000 }),
        fc.constantFrom(...ATIVIDADES),
        fc.double({ min: 0, max: 20, noNaN: true }),
        fc.integer({ min: 0, max: 10_000_000 }),
        fc.integer({ min: 0, max: 1_000_000 }),
        (faturamento, atividade, aliquota, folha, contador) => {
          const parsed = simulationInputSchema.safeParse({
            faturamentoMensalCents: faturamento,
            atividade,
            aliquotaIcmsIssPercent: Math.round(aliquota * 100) / 100,
            folhaMensalCents: folha,
            contadorMensalCents: contador,
          });
          if (!parsed.success) return true; // fora da faixa: rejeitado antes do motor
          const r = simularCustoPosExclusao(parsed.data);
          return (
            Number.isFinite(r.totalMensalCents) &&
            r.totalMensalCents >= 0 &&
            r.linhas.reduce((a, l) => a + l.cents, 0) === r.totalMensalCents &&
            r.totalAnualCents === r.totalMensalCents * 12 &&
            r.diferencaMensalCents === r.totalMensalCents - r.dasMeiCents
          );
        },
      ),
      { numRuns: 200 },
    );
  });
});
