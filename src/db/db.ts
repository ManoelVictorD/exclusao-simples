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
  if (row) return row;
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

/** Lista as simulações salvas, da mais recente para a mais antiga. */
export async function listSimulations(): Promise<SavedSimulation[]> {
  return db.simulations.orderBy('createdAt').reverse().toArray();
}

/** Apaga uma simulação salva. */
export async function deleteSimulation(id: number): Promise<void> {
  await db.simulations.delete(id);
}
