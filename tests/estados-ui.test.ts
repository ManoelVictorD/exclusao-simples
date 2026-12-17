// Estados da UI (A95) — guarda; exercício real no qa-visual (CI).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
const html = readFileSync('index.html', 'utf8');
const checklist = readFileSync('src/pages/Checklist.tsx', 'utf8');
const diagnostico = readFileSync('src/pages/Diagnostico.tsx', 'utf8');
const qa = JSON.parse(readFileSync('scripts/qa-visual.json', 'utf8'));
describe('estados-ui: carregando, vazio, erro', () => {
  it('carregando: skeleton no #root', () => {
    expect(html).toContain('data-estado="carregando"');
    expect(qa.estados.bloquear.length).toBeGreaterThan(0);
  });
  it('vazio: nenhum passo concluído com próxima ação', () => {
    expect(checklist).toContain('data-estado="vazio"');
    expect(qa.estados.vazio.esperarTexto).toContain('Nenhum passo');
  });
  it('erro: diagnóstico incompleto com recuperação', () => {
    expect(diagnostico).toContain('data-estado="erro"');
    expect(qa.estados.erro.esperarTexto).toContain('Responda as 3 perguntas');
  });
});
