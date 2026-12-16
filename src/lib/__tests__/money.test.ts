import { describe, expect, it } from 'vitest';
import { ceilCents, centsToReais, parseBRLToCents, reaisToCents } from '../money';

describe('reaisToCents — totalidade (auditoria 11/12, pass 3)', () => {
  it('converte valores normais', () => {
    expect(reaisToCents(12.34)).toBe(1234);
    expect(reaisToCents(0)).toBe(0);
  });

  it('lança em vez de devolver Infinity quando o valor estoura o inteiro seguro', () => {
    expect(() => reaisToCents(1e308)).toThrow(TypeError);
    expect(() => reaisToCents(Number.MAX_VALUE)).toThrow(TypeError);
  });
});

describe('ceilCents — totalidade (auditoria 11/12, pass 3)', () => {
  it('arredonda para cima', () => {
    expect(ceilCents(100.1)).toBe(101);
    expect(ceilCents(100)).toBe(100);
  });

  it('lança em vez de devolver 1e308 como se fosse centavo', () => {
    expect(() => ceilCents(1e308)).toThrow(TypeError);
    expect(() => ceilCents(Number.MAX_VALUE)).toThrow(TypeError);
  });
});

describe('parseBRLToCents — agrupamento de milhar estrito', () => {
  it('rejeita agrupamento malformado', () => {
    expect(parseBRLToCents('1.2.3,45')).toBeNull();
    expect(parseBRLToCents('1.2345,67')).toBeNull();
  });

  it('aceita agrupamento bem formado', () => {
    expect(parseBRLToCents('1.234,56')).toBe(123456);
    expect(parseBRLToCents('12.345,67')).toBe(1234567);
  });
});

// Elevação onda 9: testes que matam os mutantes dirigidos de money.ts.
describe('centsToReais e parse negativo (mutação dirigida onda 9)', () => {
  it('converte centavos em reais dividindo por 100', () => {
    expect(centsToReais(1234)).toBe(12.34);
    expect(centsToReais(0)).toBe(0);
  });

  it('rejeita valor negativo no parse', () => {
    expect(parseBRLToCents('-12,34')).toBeNull();
    expect(parseBRLToCents('-1')).toBeNull();
  });
});
