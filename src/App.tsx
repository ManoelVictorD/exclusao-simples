/**
 * App.tsx — concha do app: cabeçalho, abas e rodapé.
 *
 * Abas: Diagnóstico · Checklist · Simulador · Prazos e perdão. O app é
 * 100% local: nenhum dado sai do aparelho, não há conta nem servidor.
 */
import { useEffect, useState } from 'react';
import { Diagnostico } from './pages/Diagnostico';
import { Checklist } from './pages/Checklist';
import { Simulador } from './pages/Simulador';
import { Prazos } from './pages/Prazos';

type Tab = 'diagnostico' | 'checklist' | 'simulador' | 'prazos';

const TABS: Array<{ id: Tab; label: string }> = [
  { id: 'diagnostico', label: 'Diagnóstico' },
  { id: 'checklist', label: 'Checklist' },
  { id: 'simulador', label: 'Simulador' },
  { id: 'prazos', label: 'Prazos e perdão' },
];

export default function App() {
  const [tab, setTab] = useState<Tab>('diagnostico');
  useEffect(() => {
    document.title = {
      diagnostico: 'Diagnóstico: Exclusão Simples, o MEI notificado passo a passo',
      checklist: 'Checklist de regularização: Exclusão Simples',
      simulador: 'Simulador de débitos: Exclusão Simples',
      prazos: 'Prazos e perdão: Exclusão Simples',
    }[tab];
  }, [tab]);

  return (
    <div className="paper-texture min-h-screen">
      <header className="border-b-4 border-double border-verde-800 bg-verde-950 text-white">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-verde-200">
                Receita Federal · Simples Nacional · MEI
              </p>
              <h1 className="mt-2 font-display text-4xl font-bold leading-tight sm:text-5xl">
                Exclusão Simples
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-verde-200 sm:text-base">
                404.368 MEIs foram notificados e quem não regularizar sai do Simples Nacional em
                01/01/2027. Descubra se você foi notificado, faça o checklist de regularização e
                simule quanto custa ficar fora do Simples, tudo no seu aparelho, grátis.
              </p>
            </div>
            <span className="carimbo bg-paper text-sm" aria-label="Prazo final: 1º de janeiro de 2027">
              01/01/2027
            </span>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold">
            <span className="rounded-full bg-verde-800 px-3 py-1">LC 238/2026, perdão das dívidas</span>
            <span className="rounded-full bg-verde-800 px-3 py-1">DTE-SN, o único aviso oficial</span>
            <span className="rounded-full bg-verde-800 px-3 py-1">100% offline</span>
            <span className="rounded-full bg-verde-800 px-3 py-1">Sem conta, sem envio de dados</span>
          </div>
        </div>
        <nav className="border-t border-verde-800/60" aria-label="Seções do app">
          <div className="mx-auto flex max-w-5xl flex-wrap gap-1 px-4 sm:px-6" role="tablist">
            {TABS.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`whitespace-nowrap px-4 py-3 text-sm font-bold transition focus:outline-none focus:ring-2 focus:ring-inset focus:ring-verde-300 ${
                  tab === t.id
                    ? 'border-b-2 border-verde-200 text-white'
                    : 'text-verde-200 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
        {tab === 'diagnostico' ? <Diagnostico onIrParaChecklist={() => setTab('checklist')} /> : null}
        {tab === 'checklist' ? <Checklist /> : null}
        {tab === 'simulador' ? <Simulador /> : null}
        {tab === 'prazos' ? <Prazos /> : null}
      </main>

      <footer className="border-t border-verde-200 py-6">
        <div className="mx-auto max-w-5xl px-4 text-center text-xs leading-relaxed text-ink-faint sm:px-6">
          <p>
            <strong className="text-verde-900">Exclusão Simples</strong>, ferramenta educativa para
            o MEI notificado pela Receita Federal. Não é consultoria tributária, não é previsão do
            valor que será cobrado e não substitui o seu contador.
          </p>
          <p className="mt-1">
            Fontes: Receita Federal (notificação de 404.368 MEIs, mar/2026) · LC 123/2006 · LC
            216/2025 · LC 238/2026 · FAQ PGFN, Perdão do MEI · Edital PGDAU 6/2026 · Código aberto
            (MIT) · Seus dados ficam no seu aparelho.
          </p>
        </div>
      </footer>
    </div>
  );
}
