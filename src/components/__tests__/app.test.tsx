/**
 * Simulador.test.tsx — o caminho principal do app: preencher, calcular,
 * ver o laudo com a conta linha a linha. E o diagnóstico: 3 respostas,
 * 1 veredito.
 */
import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Simulador } from '../../pages/Simulador';
import { Diagnostico } from '../../pages/Diagnostico';
import { Checklist } from '../../pages/Checklist';

describe('Simulador', () => {
  it('calcula e mostra o laudo com o total fora do Simples', async () => {
    const user = userEvent.setup();
    render(<Simulador />);
    await user.click(screen.getByRole('button', { name: /calcular o custo pós-exclusão/i }));
    expect(await screen.findByText('Laudo da simulação')).toBeInTheDocument();
    // Serviços, R$ 8.000/mês: base 256.000 → IRPJ 38.400; CSLL 23.040;
    // PIS 5.200; COFINS 24.000; ISS 24.000; total tributos 114.640;
    // + contador 35.000 = 149.640 → R$ 1.496,40/mês
    expect(screen.getAllByText('R$ 1.496,40')).toHaveLength(2); // cartão + total da tabela
    expect(screen.getByText(/A conta, linha a linha/)).toBeInTheDocument();
  });

  it('entrada inválida mostra erro e não calcula', async () => {
    const user = userEvent.setup();
    render(<Simulador />);
    const campo = screen.getByLabelText('Faturamento mensal em reais');
    await user.clear(campo);
    await user.type(campo, 'abc');
    await user.click(screen.getByRole('button', { name: /calcular o custo pós-exclusão/i }));
    expect(screen.queryByText('Laudo da simulação')).not.toBeInTheDocument();
    expect(screen.getByText(/Informe um valor válido/)).toBeInTheDocument();
  });
});

describe('Diagnostico', () => {
  it('termo de exclusão → veredito "notificado"', async () => {
    const user = userEvent.setup();
    render(<Diagnostico onIrParaChecklist={() => undefined} />);
    await user.click(screen.getByRole('button', { name: 'Sim, já abri' }));
    await user.click(screen.getByRole('button', { name: 'Não, está tudo em dia' }));
    await user.click(screen.getByRole('button', { name: 'Sim — um Termo de Exclusão' }));
    await user.click(screen.getByRole('button', { name: /ver meu diagnóstico/i }));
    expect(await screen.findByText('Você foi notificado — siga o checklist agora')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /abrir o checklist/i })).toBeInTheDocument();
  });

  it('sem responder tudo, pede as 3 perguntas', async () => {
    const user = userEvent.setup();
    render(<Diagnostico onIrParaChecklist={() => undefined} />);
    await user.click(screen.getByRole('button', { name: /ver meu diagnóstico/i }));
    expect(screen.getByText(/Responda as 3 perguntas/)).toBeInTheDocument();
  });
});

describe('Checklist', () => {
  it('marca um passo e mostra o progresso 1/8', async () => {
    const user = userEvent.setup();
    render(<Checklist />);
    expect(await screen.findByText(/0\/8/)).toBeInTheDocument();
    await user.click(screen.getByLabelText(/Passo 1: Abrir o DTE-SN/));
    expect(await screen.findByText(/1\/8/)).toBeInTheDocument();
  });
});
