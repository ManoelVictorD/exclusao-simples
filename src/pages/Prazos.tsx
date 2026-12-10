/**
 * Prazos.tsx — linha do tempo, o que é perdoado × o que continua devido
 * (classificador interativo, LC 238/2026) e as fontes oficiais.
 */
import { useState } from 'react';
import {
  classificarDivida,
  dataCiencia,
  EDITAL_PGDAU_FIM_ISO,
  EXCLUSAO_EFEITOS_ISO,
  formatarDataBR,
  PERDAO_CUTOFF_ISO,
  prazoRegularizacao,
  type TipoDivida,
} from '../lib/fiscal';
import { Card, Field, inputClassName, PrimaryButton, SectionTitle } from '../components/ui';

const LINHA_DO_TEMPO: Array<{ data: string; titulo: string; texto: string; alerta?: boolean }> = [
  {
    data: '20–23/mar/2026',
    titulo: 'Termos de Exclusão disponibilizados no DTE-SN',
    texto:
      'A Receita Federal disponibilizou os termos e os relatórios de pendências: 404.368 MEIs e 698.556 ME/EPP, com dívidas de ~R$ 12,9 bilhões.',
  },
  {
    data: '45 dias após a disponibilização',
    titulo: 'Ciência automática do termo',
    texto:
      'Quem não leu o termo em até 45 dias teve a ciência automática no 45º dia — e o prazo de 90 dias começou a correr mesmo sem leitura.',
  },
  {
    data: '90 dias da ciência',
    titulo: 'Prazo de regularização (LC 216/2025)',
    texto:
      'Prazo para pagar ou parcelar todos os débitos do relatório e tornar o termo sem efeito. Para os termos de março de 2026, esse prazo já terminou.',
    alerta: true,
  },
  {
    data: '13/out/2026',
    titulo: 'Corte do perdão (LC 238/2026)',
    texto:
      'Só a contribuição previdenciária do DAS-MEI vencida até esta data é perdoada. Guia vencida depois dela continua devida.',
  },
  {
    data: '01/jan/2027',
    titulo: 'Exclusão + perdão entram em vigor',
    texto:
      'Quem não regularizou sai do Simples Nacional (e do MEI) nesta data. No mesmo dia, as dívidas perdoadas são extintas automaticamente, sem pedido — e o teto do MEI sobe para R$ 110 mil/ano.',
    alerta: true,
  },
  {
    data: 'jan–jun/2027',
    titulo: 'DAS em dia: condição do perdão',
    texto:
      'Para manter o perdão, o MEI precisa pagar em dia as guias mensais do DAS durante os seis meses seguintes à entrada em vigor da lei.',
  },
  {
    data: '29/jan/2027',
    titulo: 'Fim da transação com desconto (Edital PGDAU 6/2026)',
    texto:
      'Último dia para aderir à transação da dívida inscrita: desconto de até 70% (multas, juros e encargos) e pagamento em até 145 meses. Adesão até as 19h.',
    alerta: true,
  },
  {
    data: 'jan/2027',
    titulo: 'Nova opção pelo MEI',
    texto:
      'O pedido para voltar a ser MEI é feito em janeiro — depois de quitar ou parcelar o que restou devido.',
  },
];

const FONTES: Array<{ titulo: string; url: string; detalhe: string }> = [
  {
    titulo: 'PGFN — Perguntas Frequentes: Perdão do MEI (LC 238/2026)',
    url: 'https://www.gov.br/pgfn/pt-br/servicos/perguntas-frequentes/perguntas-frequentes-perdao-do-mei',
    detalhe: 'O que é perdoado, o que fica de fora, a condição dos 6 meses e a extinção automática em 01/01/2027.',
  },
  {
    titulo: 'Receita Federal — Termo de Exclusão do Simples Nacional',
    url: 'https://www.gov.br/receitafederal/pt-br',
    detalhe: 'Comunicado oficial da notificação dos 404.368 MEIs e do procedimento pelo DTE-SN.',
  },
  {
    titulo: 'Lei Complementar nº 238, de 21/10/2026 (Prospera MEI)',
    url: 'https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp238.htm',
    detalhe: 'Remissão dos débitos federais do MEI, novo teto (R$ 110 mil em 2027, R$ 140 mil em 2028) e até 2 empregados.',
  },
  {
    titulo: 'Lei Complementar nº 123, de 14/12/2006 (Simples Nacional)',
    url: 'https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp123.htm',
    detalhe: 'Art. 16 (ciência pelo DTE-SN), art. 17, V (débito impede a opção) e art. 31 (exclusão e prazos).',
  },
];

export function Prazos() {
  const [tipo, setTipo] = useState<TipoDivida>('inss');
  const [vencimento, setVencimento] = useState('2026-06-20');
  const [classificacao, setClassificacao] = useState<ReturnType<typeof classificarDivida> | null>(null);
  const [erroClassificacao, setErroClassificacao] = useState<string | null>(null);

  const [disponibilizacao, setDisponibilizacao] = useState('2026-03-20');
  const [leitura, setLeitura] = useState('');
  const [prazos, setPrazos] = useState<{ ciencia: string; regularizacao: string } | null>(null);
  const [erroPrazos, setErroPrazos] = useState<string | null>(null);

  function classificar() {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(vencimento)) {
      setErroClassificacao('Informe o vencimento no formato aaaa-mm-dd.');
      setClassificacao(null);
      return;
    }
    setErroClassificacao(null);
    setClassificacao(classificarDivida(tipo, vencimento));
  }

  function calcularPrazos() {
    const ciencia = dataCiencia(disponibilizacao, leitura || undefined);
    if (ciencia === null) {
      setErroPrazos('Data de disponibilização inválida (use aaaa-mm-dd).');
      setPrazos(null);
      return;
    }
    const regularizacao = prazoRegularizacao(ciencia);
    if (regularizacao === null) {
      setErroPrazos('Não foi possível calcular o prazo.');
      setPrazos(null);
      return;
    }
    setErroPrazos(null);
    setPrazos({ ciencia, regularizacao });
  }

  return (
    <div className="space-y-6">
      <Card>
        <SectionTitle index="04" title="Prazos e perdão">
          As datas que decidem o seu caso — e a diferença entre o que a lei perdoa e o que
          continua devido. Tudo com a fonte ao lado.
        </SectionTitle>

        <ol className="relative space-y-5 border-l-2 border-verde-300 pl-6">
          {LINHA_DO_TEMPO.map((e) => (
            <li key={e.data} className="relative">
              <span
                className={`absolute -left-[31px] top-1 h-3 w-3 rounded-full border-2 ${
                  e.alerta ? 'border-carimbo-600 bg-carimbo-600' : 'border-verde-700 bg-paper'
                }`}
                aria-hidden="true"
              />
              <p className={`text-xs font-bold uppercase tracking-wide ${e.alerta ? 'text-carimbo-600' : 'text-verde-700'}`}>
                {e.data}
              </p>
              <p className="mt-0.5 font-display text-base font-bold text-verde-950">{e.titulo}</p>
              <p className="mt-1 text-sm leading-relaxed text-ink-soft">{e.texto}</p>
            </li>
          ))}
        </ol>
      </Card>

      <Card>
        <h2 className="font-display text-lg font-bold text-verde-900">
          Esta dívida é perdoada ou continua devida?
        </h2>
        <p className="mt-1 text-sm text-ink-soft">
          Classificador da LC 238/2026: o perdão cobre só a contribuição previdenciária federal
          (INSS do DAS-MEI) vencida até 13/10/2026. Confira uma dívida do seu Relatório de
          Pendências:
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Tipo da dívida">
            <select
              className={inputClassName}
              value={tipo}
              onChange={(e) => setTipo(e.target.value as TipoDivida)}
              aria-label="Tipo da dívida"
            >
              <option value="inss">INSS — contribuição previdenciária do DAS-MEI</option>
              <option value="icms">ICMS — imposto estadual (comércio/indústria)</option>
              <option value="iss">ISS — imposto municipal (serviços)</option>
            </select>
          </Field>
          <Field label="Vencimento da guia" hint="Formato aaaa-mm-dd, ex.: 2026-06-20.">
            <input
              className={inputClassName}
              value={vencimento}
              onChange={(e) => setVencimento(e.target.value)}
              placeholder="2026-06-20"
              aria-label="Vencimento da guia"
            />
          </Field>
        </div>
        {erroClassificacao ? (
          <p role="alert" className="mt-3 text-sm font-semibold text-carimbo-600">
            {erroClassificacao}
          </p>
        ) : null}
        <div className="mt-4">
          <PrimaryButton onClick={classificar}>Classificar a dívida</PrimaryButton>
        </div>
        {classificacao ? (
          <div
            className={`mt-4 rounded-xl border-2 px-4 py-3 ${
              classificacao.status === 'perdoada'
                ? 'border-verde-600 bg-verde-50'
                : 'border-carimbo-600 bg-carimbo-50'
            }`}
            role="status"
          >
            <p className="font-display text-lg font-bold text-verde-950">
              {classificacao.status === 'perdoada' ? 'Perdoada' : 'Devida'} —{' '}
              {tipo === 'inss' ? 'INSS do DAS-MEI' : tipo.toUpperCase()} vencido em{' '}
              {formatarDataBR(vencimento)}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">{classificacao.motivo}</p>
          </div>
        ) : null}
      </Card>

      <Card>
        <h2 className="font-display text-lg font-bold text-verde-900">
          Calcule os prazos do seu termo
        </h2>
        <p className="mt-1 text-sm text-ink-soft">
          Ciência: primeira leitura em até 45 dias da disponibilização, ou automática no 45º dia.
          Regularização: 90 dias corridos da ciência (LC 216/2025).
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Disponibilização do termo" hint="Os termos de 2026 saíram entre 20 e 23 de março.">
            <input
              className={inputClassName}
              value={disponibilizacao}
              onChange={(e) => setDisponibilizacao(e.target.value)}
              placeholder="2026-03-20"
              aria-label="Data de disponibilização do termo"
            />
          </Field>
          <Field label="Data da primeira leitura (opcional)" hint="Deixe em branco se nunca leu.">
            <input
              className={inputClassName}
              value={leitura}
              onChange={(e) => setLeitura(e.target.value)}
              placeholder="2026-04-02"
              aria-label="Data da primeira leitura do termo"
            />
          </Field>
        </div>
        {erroPrazos ? (
          <p role="alert" className="mt-3 text-sm font-semibold text-carimbo-600">
            {erroPrazos}
          </p>
        ) : null}
        <div className="mt-4">
          <PrimaryButton onClick={calcularPrazos}>Calcular meus prazos</PrimaryButton>
        </div>
        {prazos ? (
          <dl className="mt-4 space-y-2 text-sm" role="status">
            <div className="flex justify-between gap-4 rounded-xl bg-verde-50 px-4 py-3">
              <dt className="font-semibold text-verde-900">Ciência do termo</dt>
              <dd className="font-bold">{formatarDataBR(prazos.ciencia)}</dd>
            </div>
            <div className="flex justify-between gap-4 rounded-xl bg-carimbo-50 px-4 py-3">
              <dt className="font-semibold text-verde-900">Prazo final de regularização</dt>
              <dd className="font-bold text-carimbo-600">{formatarDataBR(prazos.regularizacao)}</dd>
            </div>
            <div className="flex justify-between gap-4 rounded-xl bg-verde-50 px-4 py-3">
              <dt className="font-semibold text-verde-900">Exclusão (se não regularizar)</dt>
              <dd className="font-bold">{formatarDataBR(EXCLUSAO_EFEITOS_ISO)}</dd>
            </div>
            <div className="flex justify-between gap-4 rounded-xl bg-verde-50 px-4 py-3">
              <dt className="font-semibold text-verde-900">Fim da transação com desconto</dt>
              <dd className="font-bold">{formatarDataBR(EDITAL_PGDAU_FIM_ISO)} (19h)</dd>
            </div>
          </dl>
        ) : null}
        <p className="mt-3 text-xs leading-relaxed text-ink-faint">
          Corte do perdão: {formatarDataBR(PERDAO_CUTOFF_ISO)} — INSS do DAS-MEI vencido até esta
          data é extinto em 01/01/2027, sem pedido.
        </p>
      </Card>

      <Card>
        <h2 className="font-display text-lg font-bold text-verde-900">Desenrola e transação</h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-verde-200 bg-white p-4">
            <p className="font-display text-base font-bold text-verde-900">Desenrola 3.0 — dívidas com bancos</p>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              Renegociação das dívidas bancárias de MEIs, com desconto mínimo de 90% nos leilões
              de carteiras (Prospera MEI). O perdão da LC 238/2026 não cobre dívida com banco —
              procure o seu banco.
            </p>
          </div>
          <div className="rounded-xl border border-verde-200 bg-white p-4">
            <p className="font-display text-base font-bold text-verde-900">Transação PGFN — dívida inscrita</p>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              Dívida já inscrita em dívida ativa se resolve por transação: o Edital PGDAU 6/2026
              dá desconto de até 70% (multas, juros e encargos) e pagamento em até 145 meses.
              Adesão até 29/01/2027, 19h, no Regularize (PGFN).
            </p>
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="font-display text-lg font-bold text-verde-900">Fontes</h2>
        <p className="mt-1 text-sm text-ink-soft">
          Nenhum número deste app foi inventado: cada fato tem a fonte e a data da verificação.
        </p>
        <ul className="mt-3 space-y-3">
          {FONTES.map((f) => (
            <li key={f.url} className="text-sm">
              <a
                href={f.url}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-verde-800 underline decoration-verde-300 underline-offset-2 hover:text-verde-950"
              >
                {f.titulo}
              </a>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-faint">{f.detalhe}</p>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
