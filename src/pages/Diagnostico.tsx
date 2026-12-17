/**
 * Diagnostico.tsx — wizard "Você foi notificado?" (3 perguntas, 1 veredito).
 *
 * O problema central do projeto: o MEI não sabe que foi notificado, porque
 * a Receita só avisa pelo DTE-SN. O diagnóstico não consulta nada externo
 * (não há integração com a Receita — tudo é local): ele cruza o que o
 * usuário sabe e diz qual é o próximo passo certo.
 */
import { useState } from 'react';
import { EMPRESAS_NOTIFICADAS, MEIS_NOTIFICADOS } from '../lib/fiscal';
import { diagnosticoSchema, vereditoDiagnostico, type DiagnosticoRespostas } from '../lib/schemas';
import { Card, PrimaryButton, SectionTitle } from '../components/ui';
import { formatBRL } from '../lib/money';

type Pergunta = {
  id: keyof DiagnosticoRespostas;
  pergunta: string;
  opcoes: Array<{ id: string; label: string }>;
};

const PERGUNTAS: Pergunta[] = [
  {
    id: 'abriuDte',
    pergunta: 'Você já abriu o DTE-SN (a caixa de mensagens do Simples Nacional) em 2026?',
    opcoes: [
      { id: 'sim', label: 'Sim, já abri' },
      { id: 'nao', label: 'Não, nunca abri' },
      { id: 'nao-sei', label: 'Não sei o que é o DTE-SN' },
    ],
  },
  {
    id: 'dasAtrasado',
    pergunta: 'Você tem DAS (a guia mensal do MEI) em atraso?',
    opcoes: [
      { id: 'sim', label: 'Sim, tenho guias atrasadas' },
      { id: 'nao', label: 'Não, está tudo em dia' },
      { id: 'nao-sei', label: 'Não sei' },
    ],
  },
  {
    id: 'avisoRecebido',
    pergunta: 'Você recebeu algum aviso da Receita Federal sobre exclusão do Simples?',
    opcoes: [
      { id: 'termo', label: 'Sim — um Termo de Exclusão' },
      { id: 'cobranca', label: 'Só cobrança de dívida, sem termo' },
      { id: 'nenhum', label: 'Nenhum aviso' },
      { id: 'nao-sei', label: 'Não sei dizer' },
    ],
  },
];

const VEREDITOS = {
  notificado: {
    titulo: 'Você foi notificado — siga o checklist agora',
    texto:
      'Quem recebe o Termo de Exclusão e não regulariza sai do Simples Nacional em 01/01/2027 — e sai do MEI junto. O prazo de 90 dias corre da ciência do termo. Vá para a aba Checklist e faça os 8 passos, começando pelo Relatório de Pendências.',
    tom: 'bg-carimbo-50 border-carimbo-600',
  },
  risco: {
    titulo: 'Você está no grupo de risco — confira o DTE-SN hoje',
    texto:
      'DAS em atraso é o motivo da exclusão: em 2026 a Receita notificou 404.368 MEIs por débito. O aviso só chega pelo DTE-SN — carta e e-mail não existem. Abra o DTE-SN hoje e veja se há um Termo de Exclusão no seu CNPJ.',
    tom: 'bg-carimbo-50 border-carimbo-600',
  },
  'pode-ter-sido-notificado': {
    titulo: 'Você pode ter sido notificado sem saber',
    texto:
      'A ciência do termo acontece na primeira leitura — ou automaticamente no 45º dia, mesmo sem você abrir nada. Se você nunca abriu o DTE-SN, não dá para afirmar que não foi notificado. Abra o DTE-SN hoje: são 2 minutos e é a única forma de saber.',
    tom: 'bg-verde-50 border-verde-600',
  },
  'sem-indicio': {
    titulo: 'Nada indica notificação — mas confira o DTE-SN para ter certeza',
    texto:
      'DAS em dia e nenhum aviso: você está fora do grupo notificado por débito. Mesmo assim, vale abrir o DTE-SN uma vez: é lá que a Receita fala com você, e a conferência leva 2 minutos. Depois, use o simulador para entender o que aconteceria se um dia você saísse do Simples.',
    tom: 'bg-verde-50 border-verde-600',
  },
} as const;

export function Diagnostico({ onIrParaChecklist }: { onIrParaChecklist: () => void }) {
  const [respostas, setRespostas] = useState<Partial<DiagnosticoRespostas>>({});
  const [erro, setErro] = useState<string | null>(null);
  const [veredito, setVeredito] = useState<keyof typeof VEREDITOS | null>(null);

  function responder(id: keyof DiagnosticoRespostas, valor: string) {
    setRespostas((atual) => ({ ...atual, [id]: valor }));
    setErro(null);
  }

  function diagnosticar() {
    const parsed = diagnosticoSchema.safeParse(respostas);
    if (!parsed.success) {
      setErro('Responda as 3 perguntas para receber o diagnóstico.');
      setVeredito(null);
      return;
    }
    setVeredito(vereditoDiagnostico(parsed.data));
  }

  const v = veredito === null ? null : VEREDITOS[veredito];

  return (
    <div className="space-y-6">
      <Card>
        <SectionTitle index="01" title="Você foi notificado?">
          3 perguntas, 1 minuto — e você descobre se precisa agir agora. Nenhuma resposta sai do
          seu aparelho.
        </SectionTitle>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-verde-50 p-4 text-center">
            <p className="font-display text-3xl font-bold text-verde-800">
              {MEIS_NOTIFICADOS.toLocaleString('pt-BR')}
            </p>
            <p className="mt-1 text-xs font-semibold text-ink-soft">
              MEIs notificados pela Receita em 2026
            </p>
          </div>
          <div className="rounded-xl bg-verde-50 p-4 text-center">
            <p className="font-display text-3xl font-bold text-verde-800">
              {EMPRESAS_NOTIFICADAS.toLocaleString('pt-BR')}
            </p>
            <p className="mt-1 text-xs font-semibold text-ink-soft">
              empresas notificadas no total (MEI + ME/EPP)
            </p>
          </div>
          <div className="rounded-xl bg-carimbo-50 p-4 text-center">
            <p className="font-display text-3xl font-bold text-carimbo-600">01/01/2027</p>
            <p className="mt-1 text-xs font-semibold text-ink-soft">
              quem não regularizar sai do Simples — e do MEI
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-5">
          {PERGUNTAS.map((p, i) => (
            <fieldset key={p.id}>
              <legend className="text-sm font-semibold text-verde-900">
                {i + 1}. {p.pergunta}
              </legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {p.opcoes.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    aria-pressed={respostas[p.id] === o.id}
                    onClick={() => responder(p.id, o.id)}
                    className={`rounded-full border px-3 py-1.5 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-verde-300 ${
                      respostas[p.id] === o.id
                        ? 'border-verde-800 bg-verde-800 text-white'
                        : 'border-verde-300 bg-white text-verde-800 hover:bg-verde-50'
                    }`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </fieldset>
          ))}
        </div>

        {erro ? (
          <p role="alert" data-estado="erro" className="mt-4 text-sm font-semibold text-carimbo-600">
            {erro}
          </p>
        ) : null}

        <div className="mt-6">
          <PrimaryButton onClick={diagnosticar}>Ver meu diagnóstico</PrimaryButton>
        </div>
      </Card>

      {v ? (
        <Card className={`${v.tom} border-2`}>
          <h2 className="font-display text-xl font-bold text-verde-950 sm:text-2xl">{v.titulo}</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft sm:text-base">{v.texto}</p>
          {(veredito === 'notificado' || veredito === 'risco') ? (
            <div className="mt-4">
              <PrimaryButton onClick={onIrParaChecklist}>Abrir o checklist de regularização</PrimaryButton>
            </div>
          ) : null}
        </Card>
      ) : null}

      <Card>
        <h2 className="font-display text-lg font-bold text-verde-900">Por que você pode não saber?</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          A Receita Federal <strong>não manda carta nem e-mail</strong>. A comunicação é feita
          exclusivamente pelo Domicílio Tributário Eletrônico do Simples Nacional e MEI, o DTE-SN —
          a caixa de mensagens do Portal do Simples Nacional (ou do e-CAC, com gov.br prata/ouro ou
          certificado digital). Os termos de 2026 foram disponibilizados entre 20 e 23 de março. A
          dívida consolidada dos notificados passa de R$ 12,9 bilhões
          ({formatBRL(1290000000000)}).
        </p>
      </Card>
    </div>
  );
}
