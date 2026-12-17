/**
 * Checklist.tsx — checklist interativo de regularização (8 passos).
 *
 * O progresso persiste no IndexedDB do aparelho (Dexie): fechar e abrir
 * o app não apaga o que já foi feito. Se o IndexedDB estiver indisponível
 * (modo privado, por exemplo), o checklist segue funcionando em memória —
 * nada quebra (baseline A10).
 */
import { useEffect, useState } from 'react';
import { CHECKLIST_STEPS } from '../lib/checklist';
import { getChecklistState, saveChecklistState } from '../db/db';
import { Card, GhostButton, SectionTitle } from '../components/ui';

export function Checklist() {
  const [done, setDone] = useState<string[]>([]);
  const [carregado, setCarregado] = useState(false);
  const [salvoEm, setSalvoEm] = useState<string | null>(null);

  useEffect(() => {
    let cancelado = false;
    void getChecklistState()
      .then((estado) => {
        if (!cancelado) {
          setDone(estado.done);
          setCarregado(true);
        }
      })
      .catch(() => {
        // IndexedDB indisponível: segue em memória (A10).
        if (!cancelado) setCarregado(true);
      });
    return () => {
      cancelado = true;
    };
  }, []);

  async function alternar(id: string) {
    const novo = done.includes(id) ? done.filter((d) => d !== id) : [...done, id];
    setDone(novo);
    try {
      await saveChecklistState(novo, '');
      setSalvoEm(new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }));
    } catch {
      // Falha ao persistir não apaga o progresso em tela (A10).
      setSalvoEm(null);
    }
  }

  async function reiniciar() {
    if (!window.confirm('Recomeçar o checklist? O progresso marcado será apagado.')) return;
    setDone([]);
    try {
      await saveChecklistState([], '');
    } catch {
      // Segue em memória.
    }
  }

  const concluidos = CHECKLIST_STEPS.filter((p) => done.includes(p.id)).length;
  const total = CHECKLIST_STEPS.length;
  const percentual = Math.round((concluidos / total) * 100);

  // Largura da barra por classe Tailwind (literal, para o scanner gerar):
  // `style={{ width }}` inline é bloqueado pela CSP (`style-src 'self'`)
  // e geraria violação no console (baseline A39).
  const LARGURAS: Record<number, string> = {
    0: 'w-0',
    13: 'w-[13%]',
    25: 'w-1/4',
    38: 'w-[38%]',
    50: 'w-1/2',
    63: 'w-[63%]',
    75: 'w-3/4',
    88: 'w-[88%]',
    100: 'w-full',
  };
  const larguraClasse = LARGURAS[percentual] ?? 'w-0';

  return (
    <div className="space-y-6">
      <Card>
        <SectionTitle index="02" title="Checklist de regularização">
          Os 8 passos, na ordem do processo. Marque cada um quando terminar — o progresso fica
          salvo no seu aparelho e sobrevive a fechar o app.
        </SectionTitle>

        <div className="flex items-center gap-4">
          <div
            className="h-3 flex-1 overflow-hidden rounded-full bg-verde-100"
            role="progressbar"
            aria-valuenow={percentual}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Progresso do checklist: ${concluidos} de ${total} passos`}
          >
            <div
              className={`h-full rounded-full bg-verde-700 transition-all ${larguraClasse}`}
            />
          </div>
          <p className="whitespace-nowrap text-sm font-bold text-verde-900">
            {concluidos}/{total} · {percentual}%
          </p>
        </div>
        <p className="mt-2 text-xs text-ink-faint" aria-live="polite">
          {carregado
            ? salvoEm
              ? `Progresso salvo no seu aparelho às ${salvoEm}.`
              : 'Progresso salvo no seu aparelho.'
            : 'Carregando seu progresso…'}
        </p>
        {carregado && concluidos === 0 ? (
          <p data-estado="vazio" className="mt-3 rounded-xl bg-verde-50 px-4 py-3 text-sm font-semibold text-verde-900">
            Nenhum passo concluído ainda. Comece pelo primeiro item do checklist abaixo —
            o progresso fica salvo só no seu aparelho.
          </p>
        ) : null}
        {concluidos === total ? (
          <p className="mt-3 rounded-xl bg-verde-100 px-4 py-3 text-sm font-semibold text-verde-900">
            Checklist completo. Em janeiro de 2027, confira o enquadramento no Portal do Simples
            Nacional — e mantenha o DAS em dia de janeiro a junho para não perder o perdão.
          </p>
        ) : null}
        <div className="mt-4">
          <GhostButton onClick={() => void reiniciar()}>Recomeçar o checklist</GhostButton>
        </div>
      </Card>

      <ol className="space-y-4">
        {CHECKLIST_STEPS.map((passo, i) => {
          const feito = done.includes(passo.id);
          return (
            <li key={passo.id}>
              <Card className={feito ? 'border-verde-600 bg-verde-50' : ''}>
                <div className="flex gap-4">
                  <input
                    type="checkbox"
                    id={`passo-${passo.id}`}
                    checked={feito}
                    onChange={() => void alternar(passo.id)}
                    className="mt-1 h-5 w-5 shrink-0 accent-[#14532D]"
                    aria-label={`Passo ${i + 1}: ${passo.titulo}`}
                  />
                  <div className="min-w-0">
                    <label
                      htmlFor={`passo-${passo.id}`}
                      className={`block cursor-pointer font-display text-lg font-bold leading-snug ${
                        feito ? 'text-verde-800 line-through decoration-2' : 'text-verde-950'
                      }`}
                    >
                      <span className="mr-2 text-verde-300" aria-hidden="true">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      {passo.titulo}
                    </label>
                    <p className="mt-2 text-sm leading-relaxed text-ink-soft">{passo.oQueFazer}</p>
                    <dl className="mt-3 space-y-1 text-xs">
                      <div className="flex gap-2">
                        <dt className="shrink-0 font-bold text-verde-900">Onde:</dt>
                        <dd className="text-ink-soft">{passo.onde}</dd>
                      </div>
                      <div className="flex gap-2">
                        <dt className="shrink-0 font-bold text-verde-900">Prazo:</dt>
                        <dd className="font-semibold text-carimbo-600">{passo.prazo}</dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </Card>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
