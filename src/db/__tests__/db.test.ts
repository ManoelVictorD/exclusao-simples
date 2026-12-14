/**
 * db.test.ts — persistência local (Dexie + fake-indexeddb).
 * Prova que o checklist e as simulações sobrevivem a fechar e abrir o app.
 */
import 'fake-indexeddb/auto';
import { describe, expect, it, beforeEach } from 'vitest';
import { db, deleteSimulation, getChecklistState, listSimulations, saveChecklistState, saveSimulation } from '../db';
import { simularCustoPosExclusao, type SimulationInput } from '../../lib/fiscal';

const INPUT: SimulationInput = {
  faturamentoMensalCents: 800_000,
  atividade: 'servicos',
  aliquotaIcmsIssPercent: 3,
  folhaMensalCents: 0,
  contadorMensalCents: 35_000,
};

beforeEach(async () => {
  await db.simulations.clear();
  await db.checklist.clear();
});

describe('checklist', () => {
  it('estado vazio na primeira abertura', async () => {
    const estado = await getChecklistState();
    expect(estado.done).toEqual([]);
  });
  it('salva e relê o progresso', async () => {
    await saveChecklistState(['dte', 'relatorio'], 'notificado');
    const estado = await getChecklistState();
    expect(estado.done).toEqual(['dte', 'relatorio']);
    expect(estado.situacao).toBe('notificado');
  });
  it('sobrescrever substitui (não duplica)', async () => {
    await saveChecklistState(['dte'], '');
    await saveChecklistState(['dte', 'separar'], '');
    const estado = await getChecklistState();
    expect(estado.done).toEqual(['dte', 'separar']);
    expect(await db.checklist.count()).toBe(1);
  });
});

describe('simulações salvas', () => {
  it('salva com foto do resultado e lista da mais recente', async () => {
    const result = simularCustoPosExclusao(INPUT);
    const id = await saveSimulation('Teste', INPUT, result);
    expect(typeof id).toBe('number');
    const lista = await listSimulations();
    expect(lista).toHaveLength(1);
    expect(lista[0].result.totalMensalCents).toBe(result.totalMensalCents);
    expect(lista[0].input.faturamentoMensalCents).toBe(800_000);
  });
  it('nome vazio vira "Simulação sem nome"', async () => {
    const result = simularCustoPosExclusao(INPUT);
    await saveSimulation('   ', INPUT, result);
    const lista = await listSimulations();
    expect(lista[0].name).toBe('Simulação sem nome');
  });
  it('apaga a simulação', async () => {
    const result = simularCustoPosExclusao(INPUT);
    const id = await saveSimulation('Apagar', INPUT, result);
    await deleteSimulation(id);
    expect(await listSimulations()).toHaveLength(0);
  });
});

// --- Auditoria 14/12 (bloco B): revalidação na leitura ---
describe('linha corrompida no IndexedDB', () => {
  it('listSimulations descarta linha inválida e mantém a válida', async () => {
    const result = simularCustoPosExclusao(INPUT);
    await saveSimulation('Válida', INPUT, result);
    // Linha adulterada/versão antiga direto na tabela (sem passar pela API).
    await db.simulations.add({
      name: 'Corrompida',
      input: { ...INPUT, faturamentoMensalCents: 1.5 },
      result: { ...result, totalMensalCents: 'muito' },
      createdAt: Date.now() + 1000,
    } as never);
    const lista = await listSimulations();
    expect(lista).toHaveLength(1);
    expect(lista[0].name).toBe('Válida');
  });
  it('deleteAllLocalData apaga simulações e checklist', async () => {
    const { deleteAllLocalData, exportLocalData } = await import('../db');
    await saveSimulation('X', INPUT, simularCustoPosExclusao(INPUT));
    await saveChecklistState(['dte'], '');
    expect(JSON.parse(await exportLocalData()).simulations).toHaveLength(1);
    await deleteAllLocalData();
    expect(await listSimulations()).toHaveLength(0);
    expect((await getChecklistState()).done).toEqual([]);
  });
});
