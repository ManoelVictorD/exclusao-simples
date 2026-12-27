// Partição de equivalência (ISTQB CTFL 4.2.1, baseline A183, ESP-14)
// sobre classificarDivida, a regra do perdão da LC 238/2026.
// Partições sem sobreposição, incluindo as inválidas:
// 1 INSS vencido antes do corte, 2 INSS vencido no dia do corte,
// 3 INSS vencido depois do corte, 4 ICMS antigo, 5 ISS antigo,
// 6 data inválida, 7 data impossível no calendário. Cobertura: 7 de 7.
import { describe, expect, it } from 'vitest';
import { classificarDivida, dasMeiMensal } from '../src/lib/fiscal';

describe('partição de equivalência da dívida do MEI (A183)', () => {
  it('partição 1: INSS vencido antes do corte é perdoado', () => {
    expect(classificarDivida('inss', '2026-09-20').status).toBe('perdoada');
  });
  it('partição 2: INSS vencido no dia do corte é perdoado', () => {
    expect(classificarDivida('inss', '2026-10-13').status).toBe('perdoada');
  });
  it('partição 3: INSS vencido depois do corte é devido', () => {
    expect(classificarDivida('inss', '2026-10-14').status).toBe('devida');
    expect(classificarDivida('inss', '2026-12-20').status).toBe('devida');
  });
  it('partição 4: ICMS antigo continua devido', () => {
    expect(classificarDivida('icms', '2026-01-20').status).toBe('devida');
  });
  it('partição 5: ISS antigo continua devido', () => {
    expect(classificarDivida('iss', '2026-01-20').status).toBe('devida');
  });
  it('partição 6: data em formato inválido cai para devida', () => {
    expect(classificarDivida('inss', '20/09/2026').status).toBe('devida');
    expect(classificarDivida('inss', '').status).toBe('devida');
  });
  it('partição 7: data impossível no calendário cai para devida', () => {
    expect(classificarDivida('inss', '2026-02-30').status).toBe('devida');
  });
  it('partições da atividade no DAS mensal', () => {
    expect(dasMeiMensal('comercio')).toBe(7690);
    expect(dasMeiMensal('industria')).toBe(7690);
    expect(dasMeiMensal('servicos')).toBe(8090);
    expect(dasMeiMensal('misto')).toBe(8190);
  });
});
