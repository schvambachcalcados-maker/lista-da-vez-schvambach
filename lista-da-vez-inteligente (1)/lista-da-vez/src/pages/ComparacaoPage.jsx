// src/pages/ComparacaoPage.jsx
// ============================================================
// COMPARAÇÃO ENTRE LOJAS - Acesso restrito à gerência
// Analisa BR, AW e UR lado a lado
// ============================================================

import { useState } from 'react';
import { useComparacao } from '../hooks/useComparacao';
import { LOJAS_CONFIG, FILTROS_DATA } from '../lib/constants';
import { filtrarPorData, calcularMetricas, formatMoeda } from '../utils';
import { ArrowLeft, Trophy, TrendingDown, TrendingUp, BarChart2, Loader } from 'lucide-react';

export default function ComparacaoPage({ onVoltar }) {
  const { dadosLojas, loading } = useComparacao();
  const [filtro, setFiltro] = useState('hoje');
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');

  if (loading) {
    return (
      <div style={styles.loading}>
        <Loader size={32} color="#7c3aed" style={{ animation: 'spin 1s linear infinite' }} />
        <p>Carregando dados das lojas...</p>
      </div>
    );
  }

  // Calcula métricas por loja com filtro de data
  const metricasPorLoja = Object.values(LOJAS_CONFIG).map(loja => {
    const dadosLoja = dadosLojas[loja.id];
    const atendimentos = dadosLoja?.atendimentos || [];
    const filtrados = filtrarPorData(atendimentos, filtro, dataInicio, dataFim);
    const metricas = calcularMetricas(filtrados);
    return { loja, metricas, filtrados };
  });

  // Rankings
  const ordenadoPorFat = [...metricasPorLoja].sort((a, b) => b.metricas.faturamento - a.metricas.faturamento);
  const ordenadoPorConv = [...metricasPorLoja].sort((a, b) => b.metricas.conversao - a.metricas.conversao);
  const melhorLoja = ordenadoPorFat[0];
  const piorConversao = ordenadoPorConv[ordenadoPorConv.length - 1];

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <button onClick={onVoltar} style={styles.voltarBtn}>
          <ArrowLeft size={16} /> Voltar
        </button>
        <div>
          <h1 style={styles.titulo}>Comparação de Lojas</h1>
          <p style={styles.subtitulo}>Visão gerencial — dados em tempo real</p>
        </div>
      </div>

      <div style={styles.content}>
        {/* Filtros */}
        <div style={styles.filtroBar}>
          {FILTROS_DATA.map(f => (
            <button
              key={f.value}
              onClick={() => setFiltro(f.value)}
              style={{
                ...styles.filtroBtn,
                background: filtro === f.value ? '#7c3aed' : '#f1f5f9',
                color: filtro === f.value ? '#fff' : '#374151',
                fontWeight: filtro === f.value ? 700 : 500
              }}
            >
              {f.label}
            </button>
          ))}
        </div>

        {filtro === 'personalizado' && (
          <div style={styles.dateRow}>
            <input type="date" value={dataInicio} onChange={e => setDataInicio(e.target.value)} style={styles.dateInput} />
            <span style={{ color: '#94a3b8' }}>até</span>
            <input type="date" value={dataFim} onChange={e => setDataFim(e.target.value)} style={styles.dateInput} />
          </div>
        )}

        {/* Destaques */}
        <div style={styles.destaquesGrid}>
          <div style={{ ...styles.destaqueCard, borderColor: '#fbbf24', background: '#fffbeb' }}>
            <Trophy size={20} color="#f59e0b" />
            <p style={styles.destaqueLabel}>Melhor Faturamento</p>
            <p style={styles.destaqueValor}>{melhorLoja.loja.nome}</p>
            <p style={styles.destaqueSub}>{formatMoeda(melhorLoja.metricas.faturamento)}</p>
          </div>
          <div style={{ ...styles.destaqueCard, borderColor: '#fca5a5', background: '#fef2f2' }}>
            <TrendingDown size={20} color="#dc2626" />
            <p style={styles.destaqueLabel}>Menor Conversão</p>
            <p style={styles.destaqueValor}>{piorConversao.loja.nome}</p>
            <p style={styles.destaqueSub}>{piorConversao.metricas.conversao}%</p>
          </div>
          <div style={{ ...styles.destaqueCard, borderColor: '#86efac', background: '#f0fdf4' }}>
            <TrendingUp size={20} color="#16a34a" />
            <p style={styles.destaqueLabel}>Maior Conversão</p>
            <p style={styles.destaqueValor}>{ordenadoPorConv[0].loja.nome}</p>
            <p style={styles.destaqueSub}>{ordenadoPorConv[0].metricas.conversao}%</p>
          </div>
        </div>

        {/* Cards por loja */}
        {metricasPorLoja.map(({ loja, metricas }, i) => (
          <div key={loja.id} style={{ ...styles.lojaCard, borderTop: `4px solid ${loja.cor}` }}>
            <div style={styles.lojaCardHeader}>
              <div style={{ ...styles.lojaTag, background: loja.cor }}>
                {loja.nome}
              </div>
              <span style={styles.rankTag}>#{ordenadoPorFat.findIndex(x => x.loja.id === loja.id) + 1} em faturamento</span>
            </div>

            <div style={styles.lojaMetrics}>
              <div style={styles.lojaMet}>
                <p style={styles.lojaMetVal}>{metricas.total}</p>
                <p style={styles.lojaMetLabel}>Atendimentos</p>
              </div>
              <div style={styles.lojaMet}>
                <p style={{ ...styles.lojaMetVal, color: '#16a34a' }}>{metricas.totalVendas}</p>
                <p style={styles.lojaMetLabel}>Vendas</p>
              </div>
              <div style={styles.lojaMet}>
                <p style={{
                  ...styles.lojaMetVal,
                  color: metricas.conversao >= 50 ? '#16a34a' : '#f59e0b'
                }}>
                  {metricas.conversao}%
                </p>
                <p style={styles.lojaMetLabel}>Conversão</p>
              </div>
            </div>

            <div style={styles.lojaFat}>
              <div>
                <p style={styles.lojaFatLabel}>Faturamento</p>
                <p style={{ ...styles.lojaFatVal, color: loja.cor }}>{formatMoeda(metricas.faturamento)}</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={styles.lojaFatLabel}>Ticket Médio</p>
                <p style={styles.lojaFatVal}>{formatMoeda(metricas.ticketMedio)}</p>
              </div>
            </div>

            {/* Ranking das vendedoras da loja */}
            {metricas.ranking.length > 0 && (
              <div style={styles.lojaRanking}>
                <p style={styles.lojaRankTitle}>Top Vendedoras</p>
                {metricas.ranking.slice(0, 3).map((v, ri) => (
                  <div key={v.nome} style={styles.lojaRankItem}>
                    <span style={styles.lojaRankPos}>{ri + 1}º</span>
                    <span style={styles.lojaRankNome}>{v.nome}</span>
                    <span style={styles.lojaRankFat}>{formatMoeda(v.faturamento)}</span>
                    <span style={styles.lojaRankConv}>{v.conversao}%</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}

        {/* Tabela comparativa */}
        <div style={styles.tabelaCard}>
          <h3 style={styles.tabelaTitulo}>
            <BarChart2 size={16} /> Resumo Comparativo
          </h3>
          <div style={styles.tabelaGrid}>
            <div style={styles.tabelaHeader}>
              <span>Loja</span>
              <span>Atend.</span>
              <span>Vendas</span>
              <span>Conv.</span>
              <span>Fatur.</span>
            </div>
            {metricasPorLoja.map(({ loja, metricas }) => (
              <div key={loja.id} style={styles.tabelaRow}>
                <span style={{ fontWeight: 700, color: loja.cor }}>{loja.nome}</span>
                <span>{metricas.total}</span>
                <span style={{ color: '#16a34a' }}>{metricas.totalVendas}</span>
                <span style={{ color: metricas.conversao >= 50 ? '#16a34a' : '#f59e0b' }}>
                  {metricas.conversao}%
                </span>
                <span style={{ fontWeight: 700 }}>{formatMoeda(metricas.faturamento)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', background: '#f1f5f9' },
  header: {
    background: '#fff', padding: '16px 20px',
    display: 'flex', alignItems: 'center', gap: '14px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)', position: 'sticky', top: 0, zIndex: 10
  },
  voltarBtn: {
    display: 'flex', alignItems: 'center', gap: '6px',
    background: '#f1f5f9', border: 'none', borderRadius: '8px',
    padding: '8px 12px', cursor: 'pointer', color: '#374151',
    fontFamily: 'inherit', fontWeight: 600, fontSize: '14px', flexShrink: 0
  },
  titulo: { fontSize: '18px', fontWeight: 800, color: '#0f172a', margin: 0 },
  subtitulo: { fontSize: '12px', color: '#94a3b8', margin: '2px 0 0' },
  content: { padding: '16px', maxWidth: '600px', margin: '0 auto', paddingBottom: '60px' },
  filtroBar: { display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' },
  filtroBtn: {
    padding: '8px 14px', borderRadius: '20px', border: 'none',
    fontSize: '13px', cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s'
  },
  dateRow: { display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '12px' },
  dateInput: {
    padding: '8px 12px', border: '2px solid #e5e7eb', borderRadius: '8px',
    fontSize: '14px', fontFamily: 'inherit', outline: 'none'
  },
  destaquesGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginBottom: '12px' },
  destaqueCard: {
    background: '#fff', borderRadius: '12px', padding: '12px', border: '2px solid',
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', textAlign: 'center'
  },
  destaqueLabel: { fontSize: '10px', color: '#64748b', fontWeight: 600, textTransform: 'uppercase', margin: 0 },
  destaqueValor: { fontSize: '15px', fontWeight: 800, color: '#0f172a', margin: 0 },
  destaqueSub: { fontSize: '12px', color: '#64748b', margin: 0 },
  lojaCard: {
    background: '#fff', borderRadius: '16px', padding: '16px',
    marginBottom: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
  },
  lojaCardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' },
  lojaTag: { padding: '4px 14px', borderRadius: '20px', color: '#fff', fontSize: '14px', fontWeight: 800 },
  rankTag: { fontSize: '12px', color: '#64748b', fontWeight: 500 },
  lojaMetrics: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginBottom: '14px' },
  lojaMet: { textAlign: 'center', background: '#f8fafc', borderRadius: '10px', padding: '10px 4px' },
  lojaMetVal: { fontSize: '22px', fontWeight: 800, color: '#0f172a', margin: '0 0 2px' },
  lojaMetLabel: { fontSize: '11px', color: '#94a3b8', fontWeight: 600, margin: 0, textTransform: 'uppercase' },
  lojaFat: { display: 'flex', justifyContent: 'space-between', marginBottom: '14px', paddingBottom: '12px', borderBottom: '1px solid #f1f5f9' },
  lojaFatLabel: { fontSize: '11px', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', margin: '0 0 4px' },
  lojaFatVal: { fontSize: '18px', fontWeight: 800, color: '#0f172a', margin: 0 },
  lojaRanking: {},
  lojaRankTitle: { fontSize: '12px', fontWeight: 700, color: '#64748b', margin: '0 0 8px', textTransform: 'uppercase' },
  lojaRankItem: {
    display: 'flex', alignItems: 'center', gap: '8px',
    padding: '6px 0', borderBottom: '1px solid #f8fafc'
  },
  lojaRankPos: { fontSize: '12px', color: '#94a3b8', fontWeight: 700, width: '20px' },
  lojaRankNome: { flex: 1, fontSize: '13px', fontWeight: 600, color: '#374151' },
  lojaRankFat: { fontSize: '13px', fontWeight: 700, color: '#16a34a' },
  lojaRankConv: { fontSize: '12px', color: '#64748b', width: '36px', textAlign: 'right' },
  tabelaCard: {
    background: '#fff', borderRadius: '16px', padding: '16px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
  },
  tabelaTitulo: {
    fontSize: '15px', fontWeight: 700, color: '#0f172a',
    margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: '6px'
  },
  tabelaGrid: { display: 'flex', flexDirection: 'column', gap: '4px' },
  tabelaHeader: {
    display: 'grid', gridTemplateColumns: '1fr 60px 60px 60px 90px',
    padding: '8px 10px', fontSize: '11px', fontWeight: 700, color: '#94a3b8',
    textTransform: 'uppercase', background: '#f8fafc', borderRadius: '8px'
  },
  tabelaRow: {
    display: 'grid', gridTemplateColumns: '1fr 60px 60px 60px 90px',
    padding: '10px 10px', fontSize: '13px', color: '#374151',
    borderBottom: '1px solid #f1f5f9'
  },
  loading: {
    minHeight: '100vh', display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center', gap: '16px', color: '#64748b'
  }
};
