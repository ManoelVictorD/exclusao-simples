/**
 * schemas.test.ts — validação de entrada (baseline A9) e veredito do
 * diagnóstico. Entrada inválida é rejeitada; nunca vira NaN no cálculo.
 */
import { describe, expect, it } from 'vitest';
import {
  diagnosticoSchema,
  simulationInputSchema,
  vereditoDiagnostico,
} from '../schemas';

const VALIDO = {
  faturamentoMensalCents: 800_000,
  atividade: 'servicos' as const,
  aliquotaIcmsIssPercent: 3,
  folhaMensalCents: 0,
  contadorMensalCents: 35_000,
};

describe('simulationInputSchema', () => {
  it('aceita a entrada válida', () => {
    expect(simulationInputSchema.safeParse(VALIDO).success).toBe(true);
  });
  it('rejeita faturamento negativo, fracionário e acima do teto', () => {
    expect(simulationInputSchema.safeParse({ ...VALIDO, faturamentoMensalCents: -1 }).success).toBe(false);
    expect(simulationInputSchema.safeParse({ ...VALIDO, faturamentoMensalCents: 10.5 }).success).toBe(false);
    expect(simulationInputSchema.safeParse({ ...VALIDO, faturamentoMensalCents: 100_000_000_000_000 }).success).toBe(false);
  });
  it('rejeita alíquota fora de 0–20%', () => {
    expect(simulationInputSchema.safeParse({ ...VALIDO, aliquotaIcmsIssPercent: -0.1 }).success).toBe(false);
    expect(simulationInputSchema.safeParse({ ...VALIDO, aliquotaIcmsIssPercent: 20.01 }).success).toBe(false);
    expect(simulationInputSchema.safeParse({ ...VALIDO, aliquotaIcmsIssPercent: 20 }).success).toBe(true);
  });
  it('rejeita atividade fora da lista e campo ausente', () => {
    expect(simulationInputSchema.safeParse({ ...VALIDO, atividade: 'rural' }).success).toBe(false);
    expect(
      simulationInputSchema.safeParse({ ...VALIDO, contadorMensalCents: undefined }).success,
    ).toBe(false);
  });
  it('rejeita folha e contador negativos', () => {
    expect(simulationInputSchema.safeParse({ ...VALIDO, folhaMensalCents: -100 }).success).toBe(false);
    expect(simulationInputSchema.safeParse({ ...VALIDO, contadorMensalCents: -1 }).success).toBe(false);
  });
});

describe('vereditoDiagnostico', () => {
  it('termo de exclusão → notificado', () => {
    expect(
      vereditoDiagnostico({ abriuDte: 'sim', dasAtrasado: 'nao', avisoRecebido: 'termo' }),
    ).toBe('notificado');
  });
  it('DAS em atraso (sem termo) → risco', () => {
    expect(
      vereditoDiagnostico({ abriuDte: 'sim', dasAtrasado: 'sim', avisoRecebido: 'nenhum' }),
    ).toBe('risco');
  });
  it('nunca abriu o DTE-SN → pode ter sido notificado', () => {
    expect(
      vereditoDiagnostico({ abriuDte: 'nao', dasAtrasado: 'nao', avisoRecebido: 'nenhum' }),
    ).toBe('pode-ter-sido-notificado');
    expect(
      vereditoDiagnostico({ abriuDte: 'nao-sei', dasAtrasado: 'nao', avisoRecebido: 'nenhum' }),
    ).toBe('pode-ter-sido-notificado');
  });
  it('abriu, em dia, sem aviso → sem indício', () => {
    expect(
      vereditoDiagnostico({ abriuDte: 'sim', dasAtrasado: 'nao', avisoRecebido: 'nenhum' }),
    ).toBe('sem-indicio');
  });
  it('não sei responder → pode ter sido notificado (fail-closed)', () => {
    expect(
      vereditoDiagnostico({ abriuDte: 'sim', dasAtrasado: 'nao-sei', avisoRecebido: 'nenhum' }),
    ).toBe('pode-ter-sido-notificado');
  });
  it('diagnosticoSchema rejeita resposta fora da lista', () => {
    expect(
      diagnosticoSchema.safeParse({ abriuDte: 'talvez', dasAtrasado: 'nao', avisoRecebido: 'nenhum' })
        .success,
    ).toBe(false);
  });
});
