/**
 * schemas.ts — validação de TODA entrada do usuário (baseline A9).
 *
 * Nada digitado chega ao cálculo sem passar por aqui: tipo, formato,
 * faixa e teto. Entrada inválida é rejeitada com erro legível, nunca
 * executa cálculo com dado corrompido e nunca quebra o app (A10).
 */
import { z } from 'zod';

export const atividadeSchema = z.enum(['comercio', 'industria', 'servicos', 'misto']);

/**
 * Entrada do simulador. Dinheiro em centavos inteiros (ver money.ts).
 * Teto: R$ 999.999.999.999,99/mês — acima disso não é faturamento, é erro
 * de digitação ou dado corrompido.
 */
export const simulationInputSchema = z.object({
  faturamentoMensalCents: z
    .number()
    .int('O faturamento precisa ser um valor inteiro em centavos.')
    .min(0, 'O faturamento não pode ser negativo.')
    .max(99_999_999_999_999, 'Valor acima do teto suportado (R$ 999.999.999.999,99).'),
  atividade: atividadeSchema,
  aliquotaIcmsIssPercent: z
    .number()
    .finite('A alíquota precisa ser um número.')
    .min(0, 'A alíquota não pode ser negativa.')
    .max(20, 'A alíquota não pode passar de 20%.'),
  folhaMensalCents: z
    .number()
    .int('A folha precisa ser um valor inteiro em centavos.')
    .min(0, 'A folha não pode ser negativa.')
    .max(99_999_999_999_999, 'Valor acima do teto suportado.'),
  contadorMensalCents: z
    .number()
    .int('O contador precisa ser um valor inteiro em centavos.')
    .min(0, 'O contador não pode ser negativo.')
    .max(10_000_000, 'Valor acima do teto suportado (R$ 100.000,00/mês).'),
});

export type SimulationInputValidated = z.infer<typeof simulationInputSchema>;

/** Respostas do diagnóstico (wizard "Você foi notificado?"). */
export const diagnosticoSchema = z.object({
  abriuDte: z.enum(['sim', 'nao', 'nao-sei']),
  dasAtrasado: z.enum(['sim', 'nao', 'nao-sei']),
  avisoRecebido: z.enum(['termo', 'cobranca', 'nenhum', 'nao-sei']),
});

export type DiagnosticoRespostas = z.infer<typeof diagnosticoSchema>;

export type DiagnosticoVeredito =
  | 'notificado'
  | 'risco'
  | 'pode-ter-sido-notificado'
  | 'sem-indicio';

/** Veredito do diagnóstico, a partir das 3 respostas (puro, testável). */
export function vereditoDiagnostico(r: DiagnosticoRespostas): DiagnosticoVeredito {
  if (r.avisoRecebido === 'termo') return 'notificado';
  if (r.dasAtrasado === 'sim') return 'risco';
  if (r.abriuDte !== 'sim' || r.avisoRecebido === 'nao-sei' || r.dasAtrasado === 'nao-sei') {
    return 'pode-ter-sido-notificado';
  }
  return 'sem-indicio';
}

/** Centavos inteiros finitos (foto salva nunca quebra o render). */
const centsSchema = z
  .number()
  .int('Valor salvo não é inteiro em centavos.')
  .min(-99_999_999_999_999)
  .max(99_999_999_999_999);

export const simulationLineSchema = z.object({
  label: z.string().max(200),
  formula: z.string().max(500),
  cents: centsSchema,
});

/**
 * Resultado salvo no IndexedDB, revalidado na leitura (auditoria 14/12):
 * dado de versão antiga ou adulterado localmente é descartado com aviso,
 * nunca injetado direto no render (formatBRL lança em não-inteiro).
 */
export const simulationResultSchema = z.object({
  input: simulationInputSchema,
  linhas: z.array(simulationLineSchema).max(50),
  totalTributosCents: centsSchema,
  totalMensalCents: centsSchema,
  totalAnualCents: centsSchema,
  dasMeiCents: centsSchema,
  dasMeiAnualCents: centsSchema,
  diferencaMensalCents: centsSchema,
  vezes: z.number().finite().min(0).max(1_000_000),
  baseIrpjCents: centsSchema,
  baseCsllCents: centsSchema,
});

export const savedSimulationSchema = z.object({
  id: z.number().int().positive().optional(),
  name: z.string().max(300),
  input: simulationInputSchema,
  result: simulationResultSchema,
  createdAt: z.number().finite().min(0),
});
