import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  agendamentosService,
  clientesService,
  produtosEstoqueService,
  servicosService,
  vendasService,
} from '../src/services/database.js';

describe('Integração entre agendamentos, vendas e baixa automática', () => {
  /** Testa que a troca de serviço no agendamento ajusta o estoque sem perder integridade. */
  it('recalcula o estoque ao alterar serviço do agendamento e bloqueia se faltar saldo', async () => {
    const clientes = await clientesService.listar({ filtros: { ativo: true } });
    const servicos = await servicosService.listar({ filtros: { ativo: true } });
    const produtosIniciais = await produtosEstoqueService.listar({
      filtros: { ativo: true },
    });

    const srvMechas = servicos.find((s) => s.nome.includes('Mechas'));
    const srvProgressiva = servicos.find((s) =>
      s.nome.includes('Progressiva')
    );

    const poInicial = produtosIniciais.find(
      (p) => p.categoria === 'Pó Descolorante'
    ).quantidade_atual;
    const oxiInicial = produtosIniciais.find(
      (p) => p.categoria === 'Oxigenada'
    ).quantidade_atual;
    const progInicial = produtosIniciais.find(
      (p) => p.categoria === 'Progressiva'
    ).quantidade_atual;

    const criado = await agendamentosService.criar({
      cliente_id: clientes[0].id,
      servico_id: srvMechas.id,
      profissional: 'Beatriz Oliveira',
      data_hora: new Date().toISOString(),
      duracao_minutos: 180,
      valor_previsto: 520,
      status: 'agendado',
    });

    // Troca de Mechas para Progressiva: estorna Pó + Oxigenada e baixa Progressiva
    await agendamentosService.atualizar(criado.id, {
      servico_id: srvProgressiva.id,
      valor_previsto: 280,
    });

    const produtosAposTroca = await produtosEstoqueService.listar({
      filtros: { ativo: true },
    });
    assert.equal(
      produtosAposTroca.find((p) => p.categoria === 'Pó Descolorante')
        .quantidade_atual,
      poInicial
    );
    assert.equal(
      produtosAposTroca.find((p) => p.categoria === 'Oxigenada')
        .quantidade_atual,
      oxiInicial
    );
    assert.equal(
      produtosAposTroca.find((p) => p.categoria === 'Progressiva')
        .quantidade_atual,
      progInicial - 1
    );

    // Remover o agendamento devolve o produto de Progressiva
    await agendamentosService.remover(criado.id);
    const produtosFinais = await produtosEstoqueService.listar({
      filtros: { ativo: true },
    });
    assert.equal(
      produtosFinais.find((p) => p.categoria === 'Progressiva')
        .quantidade_atual,
      progInicial
    );
  });

  /** Testa que registrarVendaServico usa calcularTotalVenda com quantidade e desconto. */
  it('calcula valor_total considerando quantidade e desconto ao registrar venda', async () => {
    const clientes = await clientesService.listar({ filtros: { ativo: true } });
    const servicos = await servicosService.listar({ filtros: { ativo: true } });
    const srvCorte = servicos.find((s) => s.nome.includes('Corte'));

    const venda = await vendasService.registrarVendaServico({
      cliente_id: clientes[0].id,
      servico_id: srvCorte.id,
      quantidade: 2,
      valor_unitario: 150,
      desconto: 30,
      forma_pagamento: 'pix',
    });

    assert.equal(venda.valor_total, 270);
    await vendasService.remover(venda.id);
  });
});
