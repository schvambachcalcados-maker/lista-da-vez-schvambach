// src/utils/index.js
// ============================================================
// FUNÇÕES UTILITÁRIAS
// ============================================================

import { startOfDay, endOfDay, subDays, isWithinInterval, parseISO } from 'date-fns';

/**
 * Retorna intervalo de datas com base no filtro selecionado
 */
export function getIntervaloFiltro(filtro, dataInicio, dataFim) {
  const hoje = new Date();

  switch (filtro) {
    case 'hoje':
      return { inicio: startOfDay(hoje), fim: endOfDay(hoje) };
    case 'ontem': {
      const ontem = subDays(hoje, 1);
      return { inicio: startOfDay(ontem), fim: endOfDay(ontem) };
    }
    case '7dias':
      return { inicio: startOfDay(subDays(hoje, 6)), fim: endOfDay(hoje) };
    case 'personalizado':
      if (dataInicio && dataFim) {
        return {
          inicio: startOfDay(new Date(dataInicio)),
          fim: endOfDay(new Date(dataFim))
        };
      }
      return { inicio: startOfDay(hoje), fim: endOfDay(hoje) };
    default:
      return { inicio: startOfDay(hoje), fim: endOfDay(hoje) };
  }
}

/**
 * Filtra atendimentos por intervalo de datas
 */
export function filtrarPorData(atendimentos, filtro, dataInicio, dataFim) {
  const { inicio, fim } = getIntervaloFiltro(filtro, dataInicio, dataFim);
  return atendimentos.filter(a => {
    if (!a.dataHora) return false;
    const data = a.dataHora?.toDate ? a.dataHora.toDate() : new Date(a.dataHora);
    return isWithinInterval(data, { start: inicio, end: fim });
  });
}

/**
 * Calcula métricas de um array de atendimentos
 */
export function calcularMetricas(atendimentos) {
  const total = atendimentos.length;
  const vendas = atendimentos.filter(a => a.tevevenda);
  const totalVendas = vendas.length;
  const faturamento = vendas.reduce((sum, a) => sum + (parseFloat(a.valor) || 0), 0);
  const conversao = total > 0 ? ((totalVendas / total) * 100).toFixed(1) : 0;
  const ticketMedio = totalVendas > 0 ? faturamento / totalVendas : 0;

  // Ranking de vendedoras
  const rankingMap = {};
  atendimentos.forEach(a => {
    const nome = a.vendedora?.nome || a.vendedoraNome || '-';
    if (!rankingMap[nome]) rankingMap[nome] = { nome, atendimentos: 0, vendas: 0, faturamento: 0 };
    rankingMap[nome].atendimentos++;
    if (a.tevevenda) {
      rankingMap[nome].vendas++;
      rankingMap[nome].faturamento += parseFloat(a.valor) || 0;
    }
  });

  const ranking = Object.values(rankingMap)
    .map(v => ({
      ...v,
      conversao: v.atendimentos > 0 ? ((v.vendas / v.atendimentos) * 100).toFixed(1) : 0
    }))
    .sort((a, b) => b.faturamento - a.faturamento);

  // Motivos de perda
  const motivosMap = {};
  atendimentos.filter(a => !a.tevevenda && a.motivo).forEach(a => {
    motivosMap[a.motivo] = (motivosMap[a.motivo] || 0) + 1;
  });
  const motivos = Object.entries(motivosMap)
    .map(([motivo, count]) => ({ motivo, count }))
    .sort((a, b) => b.count - a.count);

  return { total, totalVendas, faturamento, conversao, ticketMedio, ranking, motivos };
}

/**
 * Formata valor em moeda brasileira
 */
export function formatMoeda(valor) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(valor || 0);
}

/**
 * Formata data/hora para exibição
 */
export function formatDataHora(dataHora) {
  if (!dataHora) return '-';
  const data = dataHora?.toDate ? dataHora.toDate() : new Date(dataHora);
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(data);
}

/**
 * Gera CSV de atendimentos para exportação
 */
export function gerarCSV(atendimentos, nomeArquivo = 'atendimentos') {
  const headers = ['Vendedora', 'Data/Hora', 'Teve Venda', 'Valor', 'Qtd Peças', 'Cliente', 'Motivo', 'Manual'];
  const rows = atendimentos.map(a => [
    a.vendedora?.nome || a.vendedoraNome || '-',
    formatDataHora(a.dataHora),
    a.tevevenda ? 'Sim' : 'Não',
    a.tevevenda ? (a.valor || '0') : '',
    a.tevevenda ? (a.qtdPecas || '') : '',
    a.tevevenda ? (a.tipoCliente || '') : '',
    !a.tevevenda ? (a.motivo || '') : '',
    a.manual ? 'Sim' : 'Não'
  ]);

  const csvContent = [headers, ...rows]
    .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${nomeArquivo}_${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

/**
 * Debounce para ações críticas (evita cliques duplos)
 */
export function debounce(fn, delay = 500) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

/**
 * Gera ID único simples
 */
export function gerarId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}
