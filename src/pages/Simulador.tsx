/**
 * Simulador.tsx — simulador do custo pós-exclusão (Lucro Presumido).
 *
 * Compara o DAS-MEI de hoje com o custo mensal de uma microempresa fora
 * do Simples Nacional. Cada linha do resultado mostra a fórmula que gerou
 * o valor — nenhum número aparece sem a conta. A simulação pode ser salva
 * (IndexedDB local) e impressa como laudo.
 */
import { useEffect, useState } from 'react';
import {
  aliquotaPadrao,
  ATIVIDADES,
  dasMeiMensal,
  simularCustoPosExclusao,
  type Atividade,
  type SimulationInput,
  type SimulationResult,
} from '../lib/fiscal';
import { parseBRLToCents, formatBRL } from '../lib/money';
import { savedSimulationSchema, simulationInputSchema } from '../lib/schemas';
import {
  deleteAllLocalData,
  deleteSimulation,
  exportLocalData,
  listSimulations,
  saveSimulation,
  type SavedSimulation,
} from '../db/db';
import { Card, Field, GhostButton, inputClassName, PrimaryButton, SectionTitle, WarningBanner } from '../components/ui';

const DEFAULT_INPUT: SimulationInput = {
  faturamentoMensalCents: 800_000, // R$ 8.000,00/mês
  atividade: 'servicos',
  aliquotaIcmsIssPercent: 3,
  folhaMensalCents: 0,
  contadorMensalCents: 35_000, // R$ 350,00/mês
};

export function Simulador() {
  const [faturamento, setFaturamento] = useState('8000');
  const [atividade, setAtividade] = useState<Atividade>('servicos');
  const [aliquota, setAliquota] = useState('3');
  const [folha, setFolha] = useState('0');
  const [contador, setContador] = useState('350');
  const [erros, setErros] = useState<Record<string, string>>({});
  const [resultado, setResultado] = useState<SimulationResult | null>(null);
  const [salvas, setSalvas] = useState<SavedSimulation[]>([]);
  const [nomeSalvar, setNomeSalvar] = useState('');
  const [mensagemSalvar, setMensagemSalvar] = useState<string | null>(null);

  useEffect(() => {
    void listSimulations()
      .then(setSalvas)
      .catch(() => setSalvas([]));
  }, []);

  function calcular() {
    const novosErros: Record<string, string> = {};
    const faturamentoCents = parseBRLToCents(faturamento);
    if (faturamentoCents === null) novosErros.faturamento = 'Informe um valor válido, ex.: 8000 ou 8.000,00.';
    const folhaCents = parseBRLToCents(folha);
    if (folhaCents === null) novosErros.folha = 'Informe um valor válido (0 se não tem empregados).';
    const contadorCents = parseBRLToCents(contador);
    if (contadorCents === null) novosErros.contador = 'Informe um valor válido.';
    const aliquotaNum = aliquota.trim() === '' ? Number.NaN : Number(aliquota.replace(',', '.'));
    if (!Number.isFinite(aliquotaNum) || aliquotaNum < 0 || aliquotaNum > 20) {
      novosErros.aliquota = 'A alíquota vai de 0 a 20%.';
    }
    if (Object.keys(novosErros).length > 0) {
      setErros(novosErros);
      setResultado(null);
      return;
    }
    const parsed = simulationInputSchema.safeParse({
      faturamentoMensalCents: faturamentoCents as number,
      atividade,
      aliquotaIcmsIssPercent: aliquotaNum,
      folhaMensalCents: folhaCents as number,
      contadorMensalCents: contadorCents as number,
    });
    if (!parsed.success) {
      const campo = parsed.error.issues[0];
      setErros({ geral: campo.message });
      setResultado(null);
      return;
    }
    setErros({});
    setResultado(simularCustoPosExclusao(parsed.data));
  }

  function mudarAtividade(a: Atividade) {
    setAtividade(a);
    setAliquota(String(aliquotaPadrao(a)));
  }

  async function salvar() {
    if (!resultado) return;
    try {
      const nome =
        nomeSalvar.trim() ||
        `${formatBRL(resultado.input.faturamentoMensalCents)}/mês — ${ATIVIDADES.find((a) => a.id === resultado.input.atividade)?.label ?? ''}`;
      await saveSimulation(nome, resultado.input, resultado);
      setSalvas(await listSimulations());
      setMensagemSalvar('Simulação salva no seu aparelho.');
    } catch {
      setMensagemSalvar('Não foi possível salvar (IndexedDB indisponível). O resultado continua na tela.');
    }
  }

  async function apagar(id: number) {
    try {
      await deleteSimulation(id);
      setSalvas(await listSimulations());
      setMensagemSalvar('Simulação apagada do aparelho.');
    } catch {
      // Falha do IndexedDB vira mensagem em tela, nunca rejeição no console (A39).
      setMensagemSalvar('Não foi possível apagar (IndexedDB indisponível). Tente de novo.');
    }
  }

  async function apagarTudo() {
    if (!window.confirm('Apagar TODAS as simulações e o progresso do checklist deste aparelho?')) return;
    try {
      await deleteAllLocalData();
      setSalvas([]);
      setResultado(null);
      setMensagemSalvar('Todos os seus dados locais foram apagados deste aparelho.');
    } catch {
      setMensagemSalvar('Não foi possível apagar tudo (IndexedDB indisponível). Tente de novo.');
    }
  }

  async function exportar() {
    try {
      const conteudo = await exportLocalData();
      const url = URL.createObjectURL(new Blob([conteudo], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'exclusao-simples-meus-dados.json';
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setMensagemSalvar('Não foi possível exportar (IndexedDB indisponível). Tente de novo.');
    }
  }

  function carregar(s: SavedSimulation) {
    // Revalida a foto salva antes de tocar o estado/render (auditoria 14/12).
    const parsed = savedSimulationSchema.safeParse(s);
    if (!parsed.success) {
      setMensagemSalvar(
        'Esta simulação salva está em formato antigo ou corrompido e não foi carregada. Apague-a e simule de novo.',
      );
      return;
    }
    const valida = parsed.data;
    setFaturamento(String(valida.input.faturamentoMensalCents / 100));
    setAtividade(valida.input.atividade);
    setAliquota(String(valida.input.aliquotaIcmsIssPercent));
    setFolha(String(valida.input.folhaMensalCents / 100));
    setContador(String(valida.input.contadorMensalCents / 100));
    setResultado(valida.result);
    setMensagemSalvar(null);
  }

  const maxBarra = resultado ? Math.max(resultado.totalMensalCents, resultado.dasMeiCents, 1) : 1;
  const larguraDas = resultado ? Math.max(2, Math.round((resultado.dasMeiCents / maxBarra) * 100)) : 0;

  return (
    <div className="space-y-6">
      <Card>
        <SectionTitle index="03" title="Simulador — quanto custa sair do Simples?">
          Fora do Simples, a empresa vira microempresa no Lucro Presumido: IRPJ, CSLL, PIS,
          COFINS, ICMS/ISS, INSS sobre a folha e contador — tudo separado, todo mês. O simulador
          mostra a conta linha a linha, com as fórmulas à vista.
        </SectionTitle>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Faturamento mensal (R$)"
            hint="Quanto a empresa fatura por mês, em média."
            error={erros.faturamento}
          >
            <input
              className={inputClassName}
              inputMode="decimal"
              value={faturamento}
              onChange={(e) => setFaturamento(e.target.value)}
              placeholder="8000"
              aria-label="Faturamento mensal em reais"
            />
          </Field>

          <Field label="Atividade" hint="A presunção do lucro muda por atividade.">
            <select
              className={inputClassName}
              value={atividade}
              onChange={(e) => mudarAtividade(e.target.value as Atividade)}
              aria-label="Atividade da empresa"
            >
              {ATIVIDADES.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label} — {a.detalhe}
                </option>
              ))}
            </select>
          </Field>

          <Field
            label="Alíquota de ICMS/ISS (%)"
            hint="Alíquota efetiva do seu estado/município — ajuste conforme a sua realidade. Padrão: 4% comércio/indústria, 3% serviços."
            error={erros.aliquota}
          >
            <input
              className={inputClassName}
              inputMode="decimal"
              value={aliquota}
              onChange={(e) => setAliquota(e.target.value)}
              placeholder="3"
              aria-label="Alíquota de ICMS ou ISS em porcentagem"
            />
          </Field>

          <Field
            label="Folha mensal de salários (R$)"
            hint="Soma dos salários brutos. 0 se não tem empregados."
            error={erros.folha}
          >
            <input
              className={inputClassName}
              inputMode="decimal"
              value={folha}
              onChange={(e) => setFolha(e.target.value)}
              placeholder="0"
              aria-label="Folha mensal de salários em reais"
            />
          </Field>

          <Field
            label="Contador — honorários mensais (R$)"
            hint="Fora do Simples, a contabilidade mensal passa a ser obrigatória na prática."
            error={erros.contador}
          >
            <input
              className={inputClassName}
              inputMode="decimal"
              value={contador}
              onChange={(e) => setContador(e.target.value)}
              placeholder="350"
              aria-label="Honorários mensais do contador em reais"
            />
          </Field>
        </div>

        {erros.geral ? (
          <p role="alert" className="mt-4 text-sm font-semibold text-carimbo-600">
            {erros.geral}
          </p>
        ) : null}

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <PrimaryButton onClick={calcular}>Calcular o custo pós-exclusão</PrimaryButton>
          <GhostButton
            onClick={() => {
              setFaturamento(String(DEFAULT_INPUT.faturamentoMensalCents / 100));
              setAtividade(DEFAULT_INPUT.atividade);
              setAliquota(String(DEFAULT_INPUT.aliquotaIcmsIssPercent));
              setFolha(String(DEFAULT_INPUT.folhaMensalCents / 100));
              setContador(String(DEFAULT_INPUT.contadorMensalCents / 100));
              setErros({});
              setResultado(null);
            }}
          >
            Limpar
          </GhostButton>
        </div>
      </Card>

      {resultado ? (
        <Card>
          <div id="laudo-simulacao">
            <h2 className="font-display text-xl font-bold text-verde-900">Laudo da simulação</h2>
            <p className="mt-1 text-sm text-ink-soft">
              Faturamento de {formatBRL(resultado.input.faturamentoMensalCents)}/mês ·{' '}
              {ATIVIDADES.find((a) => a.id === resultado.input.atividade)?.label} · Lucro Presumido
              (fora do Simples Nacional)
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-verde-50 p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-ink-faint">Hoje (MEI)</p>
                <p className="mt-1 font-display text-2xl font-bold text-verde-800">
                  {formatBRL(resultado.dasMeiCents)}
                  <span className="text-sm font-semibold text-ink-soft">/mês</span>
                </p>
                <p className="text-xs text-ink-soft">{formatBRL(resultado.dasMeiAnualCents)}/ano</p>
              </div>
              <div className="rounded-xl bg-carimbo-50 p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-ink-faint">
                  Fora do Simples
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-carimbo-600">
                  {formatBRL(resultado.totalMensalCents)}
                  <span className="text-sm font-semibold text-ink-soft">/mês</span>
                </p>
                <p className="text-xs text-ink-soft">{formatBRL(resultado.totalAnualCents)}/ano</p>
              </div>
              <div className="rounded-xl bg-verde-100 p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-ink-faint">Diferença</p>
                <p className="mt-1 font-display text-2xl font-bold text-verde-900">
                  +{formatBRL(resultado.diferencaMensalCents)}
                  <span className="text-sm font-semibold text-ink-soft">/mês</span>
                </p>
                <p className="text-xs text-ink-soft">
                  {resultado.vezes.toFixed(1).replace('.', ',')}× o DAS de hoje
                </p>
              </div>
            </div>

            {/* Comparação visual: as larguras são atributos SVG, não estilo
                inline — a CSP (`style-src 'self'`) bloqueia estilo inline e
                o console tem que ficar silencioso (A39). */}
            <div className="mt-5" aria-hidden="true">
              <svg viewBox="0 0 100 44" className="h-16 w-full" role="img" aria-label="Comparação visual entre o DAS de hoje e o custo fora do Simples">
                <rect x="0" y="2" width={larguraDas} height="14" rx="3" fill="#14532D" />
                <rect x="0" y="26" width="100" height="14" rx="3" fill="#B42318" />
              </svg>
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-verde-800">■ DAS hoje: {formatBRL(resultado.dasMeiCents)}/mês</span>
                <span className="text-carimbo-600">■ Fora do Simples: {formatBRL(resultado.totalMensalCents)}/mês</span>
              </div>
            </div>

            <table className="mt-5 w-full text-sm">
              <caption className="py-2 text-left font-display text-base font-bold text-verde-900">
                A conta, linha a linha
              </caption>
              <thead>
                <tr className="border-b-2 border-verde-800 text-left text-xs uppercase tracking-wide text-ink-faint">
                  <th className="py-2 pr-2">Item</th>
                  <th className="py-2 pr-2">Fórmula</th>
                  <th className="py-2 text-right">Mensal</th>
                </tr>
              </thead>
              <tbody>
                {resultado.linhas.map((l) => (
                  <tr key={l.label} className="border-b border-verde-100">
                    <td className="py-2 pr-2 font-semibold text-verde-950">{l.label}</td>
                    <td className="py-2 pr-2 text-xs text-ink-soft">{l.formula}</td>
                    <td className="py-2 text-right font-bold">{formatBRL(l.cents)}</td>
                  </tr>
                ))}
                <tr className="border-t-2 border-verde-800">
                  <td className="py-2 pr-2 font-bold text-verde-950">Total fora do Simples</td>
                  <td className="py-2 pr-2 text-xs text-ink-soft">soma das linhas</td>
                  <td className="py-2 text-right font-display text-lg font-bold text-carimbo-600">
                    {formatBRL(resultado.totalMensalCents)}
                  </td>
                </tr>
              </tbody>
            </table>

            <p className="mt-3 text-xs leading-relaxed text-ink-faint">
              Bases presumidas: IRPJ {formatBRL(resultado.baseIrpjCents)} · CSLL{' '}
              {formatBRL(resultado.baseCsllCents)}. DAS-MEI 2026: 5% do salário mínimo (R${' '}
              1.518,00 → R$ 75,90) + R$ 1,00 de ICMS ou R$ 5,00 de ISS —{' '}
              {formatBRL(dasMeiMensal(resultado.input.atividade))} para{' '}
              {ATIVIDADES.find((a) => a.id === resultado.input.atividade)?.label.toLowerCase()}.
              O ICMS/ISS usa a alíquota informada por você ({resultado.input.aliquotaIcmsIssPercent}
              %): o valor real varia por estado e município.
            </p>
          </div>

          <WarningBanner>
            Esta simulação é educativa e usa o Lucro Presumido com as alíquotas padrão da lei. O
            valor real depende do seu estado, do seu município, do seu CNAE e da sua folha — e o
            regime pode não ser o Lucro Presumido (há também o Lucro Real). Não é consultoria
            tributária e não substitui o seu contador.
          </WarningBanner>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <input
              className={inputClassName}
              value={nomeSalvar}
              onChange={(e) => setNomeSalvar(e.target.value)}
              placeholder="Nome da simulação (opcional)"
              aria-label="Nome da simulação para salvar"
            />
            <PrimaryButton onClick={() => void salvar()}>Salvar simulação</PrimaryButton>
            <GhostButton onClick={() => window.print()}>Imprimir laudo</GhostButton>
          </div>
          {mensagemSalvar ? (
            <p className="mt-2 text-sm font-semibold text-verde-800" role="status">
              {mensagemSalvar}
            </p>
          ) : null}
        </Card>
      ) : null}

      {salvas.length > 0 ? (
        <Card>
          <h2 className="font-display text-lg font-bold text-verde-900">Simulações salvas</h2>
          <p className="mt-1 text-sm text-ink-soft">
            Guardadas só no seu aparelho. Carregar uma simulação restaura as entradas e o resultado
            da época em que foi salva.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <GhostButton onClick={() => void exportar()}>Exportar meus dados (JSON)</GhostButton>
            <GhostButton onClick={() => void apagarTudo()}>Apagar todos os meus dados</GhostButton>
          </div>
          <ul className="mt-4 space-y-3">
            {salvas.map((s) => (
              <li
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-verde-200 bg-white px-4 py-3"
              >
                <div>
                  <p className="font-semibold text-verde-950">{s.name}</p>
                  <p className="text-xs text-ink-faint">
                    {new Date(s.createdAt).toLocaleDateString('pt-BR')} ·{' '}
                    {formatBRL(s.result.totalMensalCents)}/mês fora do Simples · DAS{' '}
                    {formatBRL(s.result.dasMeiCents)}/mês
                  </p>
                </div>
                <div className="flex gap-2">
                  <GhostButton onClick={() => carregar(s)}>Carregar</GhostButton>
                  <GhostButton onClick={() => void apagar(s.id as number)}>Apagar</GhostButton>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}
    </div>
  );
}
