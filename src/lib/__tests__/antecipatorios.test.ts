// Testes antecipatórios (A109): metamórfico, golden e combinatorial/DST
// sobre classificação de dívida e prazos — relações para qualquer data.
import { describe, expect, it } from 'vitest';
import { addDaysISO, classificarDivida, prazoRegularizacao } from '../fiscal';

describe('antecipatório metamórfico: antecipar vencimento não cria dívida devida', () => {
  it('INSS vencido até o corte é perdoado em qualquer data anterior', () => {
    for (const data of ['2024-01-10', '2025-06-15', '2026-01-01', '2026-10-13']) {
      expect(classificarDivida('inss', data).status).toBe('perdoada');
    }
  });
  it('somar dias é monotônico e reversível', () => {
    const base = '2026-03-01';
    expect(addDaysISO(base, 30)).toBe('2026-03-31');
    expect(addDaysISO(addDaysISO(base, 30)!, -30)).toBe(base);
  });
});

describe('antecipatório golden: corte do perdão', () => {
  it('13/10/2026 perdoa INSS; 14/10/2026 deve', () => {
    expect(classificarDivida('inss', '2026-10-13').status).toBe('perdoada');
    expect(classificarDivida('inss', '2026-10-14').status).toBe('devida');
  });
});

describe('antecipatório combinatorial/DST: prazos em viradas de mês/ano', () => {
  it('prazo de regularização sempre depois da ciência, inclusive em dezembro', () => {
    for (const ciencia of ['2026-01-31', '2026-02-28', '2026-10-18', '2026-12-25', '2027-01-01']) {
      const prazo = prazoRegularizacao(ciencia);
      expect(prazo).not.toBeNull();
      expect(prazo! > ciencia).toBe(true);
    }
  });
  it('datas inválidas retornam null, nunca exceção', () => {
    expect(addDaysISO('2026-13-40', 1)).toBeNull();
    expect(prazoRegularizacao('não-é-data')).toBeNull();
  });
});
