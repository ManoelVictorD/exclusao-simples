/**
 * db.ts — persistência local com Dexie (IndexedDB).
 *
 * Tudo fica no aparelho do usuário: o progresso do checklist e as
 * simulações salvas nunca saem do navegador. Não há servidor, conta nem
 * envio de dado (o app ajuda a regularizar dívidas sem coletar dado
 * pessoal de ninguém — LGPD by design).
 *
 * Uma simulação guarda uma FOTO das entradas e do resultado: se os
 * parâmetros mudarem depois, a simulação antiga não muda — o número que
 * o usuário viu fica preservado.
 */
import Dexie, { type EntityTable } from 'dexie';
import type { SimulationInput, SimulationResult } from '../lib/fiscal';
import { savedSimulationSchema } from '../lib/schemas';

export interface SavedSimulation {
  id?: number;
  /** Nome dado pelo usuário (ex.: "Faturamento R$ 8 mil — serviços"). */
  name: string;
  input: SimulationInput;
  /** Resultado no momento em que foi salvo (foto). */
  result: SimulationResult;
  createdAt: number;
}

export interface ChecklistState {
  id?: number;
  /** IDs dos passos concluídos. */
  done: string[];
  /** Situação declarada no diagnóstico ('notificado' | 'risco' | ...). */
  situacao: string;
  updatedAt: number;
}

class ExclusaoDb extends Dexie {
  simulations!: EntityTable<SavedSimulation, 'id'>;
  checklist!: EntityTable<ChecklistState, 'id'>;

  constructor() {
    super('exclusao-simples');
    this.version(1).stores({
      simulations: '++id, createdAt',
      checklist: '++id',
    });
  }
}

export const db = new ExclusaoDb();

/** Lê o estado do checklist (ou o estado vazio, se nunca salvo). */
export async function getChecklistState(): Promise<ChecklistState> {
  const row = await db.checklist.get(1);
  // Linha corrompida/adulterada não quebra o render: saneia na leitura.
  if (
    row &&
    Array.isArray(row.done) &&
    row.done.every((d) => typeof d === 'string' && d.length <= 100) &&
    typeof row.situacao === 'string'
  ) {
    return { id: 1, done: row.done.slice(0, 100), situacao: row.situacao.slice(0, 100),
             updatedAt: Number.isFinite(row.updatedAt) ? row.updatedAt : Date.now() };
  }
  return { id: 1, done: [], situacao: '', updatedAt: Date.now() };
}

/** Salva o estado do checklist (sempre na linha 1 — é um único checklist). */
export async function saveChecklistState(done: string[], situacao: string): Promise<void> {
  await db.checklist.put({ id: 1, done, situacao, updatedAt: Date.now() });
}

/** Salva uma simulação com foto do resultado. */
export async function saveSimulation(
  name: string,
  input: SimulationInput,
  result: SimulationResult,
): Promise<number> {
  const id = await db.simulations.add({
    name: name.trim() || 'Simulação sem nome',
    input,
    result,
    createdAt: Date.now(),
  });
  if (id === undefined) throw new Error('falha ao salvar a simulação no IndexedDB');
  return id;
}

/**
 * Lista as simulações salvas, da mais recente para a mais antiga.
 * Cada linha é revalidada com zod (auditoria 14/12): linha inválida
 * (versão antiga/adulterada) é descartada da lista, nunca renderizada.
 */
export async function listSimulations(): Promise<SavedSimulation[]> {
  const rows = await db.simulations.orderBy('createdAt').reverse().toArray();
  return rows.filter((row) => savedSimulationSchema.safeParse(row).success);
}

/** Apaga TODOS os dados locais (simulações + checklist) — direito do titular. */
export async function deleteAllLocalData(): Promise<void> {
  await db.transaction('rw', db.simulations, db.checklist, async () => {
    await db.simulations.clear();
    await db.checklist.clear();
  });
}

/** Exporta os dados locais validados em JSON (portabilidade/backup). */
export async function exportLocalData(): Promise<string> {
  const [simulations, checklist] = await Promise.all([listSimulations(), getChecklistState()]);
  return JSON.stringify(
    { exportadoEm: new Date().toISOString(), checklist, simulations },
    null,
    2,
  );
}

/** Apaga uma simulação salva. */
export async function deleteSimulation(id: number): Promise<void> {
  await db.simulations.delete(id);
}
