// src/pages/DashboardPage.jsx
// ============================================================
// DASHBOARD - Métricas, gráficos e análise de performance
// Com filtro de data completo
// ============================================================

import { useState } from 'react';
import { FILTROS_DATA } from '../lib/constants';
import { filtrarPorData, calcularMetricas, formatMoeda, gerarCSV } from '../utils';
import { TrendingUp, TrendingDown, DollarSign, Users, Percent, Download, Award } from 'lucide-react';

export default function DashboardPage({ lojaId, dados, config }) {
  const [filtro, setFiltro] = useState('hoje');
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');

  const atendimentos = dados?.atendimentos || [];
  const filtrados = filtrarPorData(atendimentos, filtro, dataInicio, dataFim);
  const metricas = calcularMetricas(filtrados);

  const handleExportar = () => {
    gerarCSV(filtrados, `loja_${lojaId}`);
  };

  return (
    <div style={styles.page}>
      {/* ── FILTROS DE DATA ── */}
      <div style={styles.filtroBar}>
        {FILTROS_DATA.map(f => (
          <button
            key={f.value}
            onClick={() => setFiltro(f.value)}
            style={{
              ...styles.filtroBtn,
              background: filtro === f.value ? config.cor : '#f1f5f9',
              color: filtro === f.value ? '#fff' : '#374151',
              fontWeight: filtro === f.value ? 700 : 500
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Período personalizado */}
      {filtro === 'personalizado' && (
        <div style={styles.dateRow}>
          <input
            type="date"
            value={dataInicio}
            onChange={e => setDataInicio(e.target.value)}
            style={styles.dateInput}
          />
          <span style={{ color: '#94a3b8' }}>até</span>
          <input
            type="date"
            value={dataFim}
            onChange={e => setDataFim(e.target.value)}
            style={styles.dateInput}
          />
        </div>
      )}

      {/* ── CARDS DE MÉTRICAS ── */}
      <div style={styles.metricsGrid}>
        <MetricCard
          icon={<Users size={20} />}
          label="Atendimentos"
          value={metricas.total}
          cor="#2563eb"
        />
        <MetricCard
          icon={<TrendingUp size={20} />}
          label="Vendas"
          value={metricas.totalVendas}
          cor="#16a34a"
        />
        <MetricCard
          icon={<Percent size={20} />}
          label="Conversão"
          value={`${metricas.conversao}%`}
          cor={metricas.conversao >= 50 ? '#16a34a' : '#f59e0b'}
        />
        <MetricCard
          icon={<DollarSign size={20} />}
          label="Faturamento"
          value={formatMoeda(metricas.faturamento)}
          cor="#7c3aed"
          small
        />
        <MetricCard
          icon={<TrendingDown size={20} />}
          label="Perdas"
          value={metricas.total - metricas.totalVendas}
          cor="#dc2626"
        />
        <MetricCard
          icon={<Award size={20} />}
          label="Ticket Médio"
          value={formatMoeda(metricas.ticketMedio)}
          cor="#0891b2"
          small
        />
      </div>

      {/* ── RANKING DE VENDEDORAS ── */}
      {metricas.ranking.length > 0 && (
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>🏆 Ranking de Vendedoras</h3>
          {metricas.ranking.map((v, i) => (
            <div key={v.nome} style={styles.rankingItem}>
              <div style={styles.rankingLeft}>
                <span style={{
                  ...styles.rankPos,
                  background: i === 0 ? '#fbbf24' : i === 1 ? '#94a3b8' : i === 2 ? '#f97316' : '#e5e7eb',
                  color: i < 3 ? '#fff' : '#64748b'
                }}>
                  {i + 1}
                </span>
                <div>
                  <p style={styles.rankNome}>{v.nome}</p>
                  <p style={styles.rankSub}>{v.atendimentos} atend. · {v.vendas} vendas · {v.conversao}%</p>
                </div>
              </div>
              <span style={styles.rankFat}>{formatMoeda(v.faturamento)}</span>
            </div>
          ))}
        </div>
      )}

      {/* ── MOTIVOS DE PERDA ── */}
      {metricas.motivos.length > 0 && (
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>❌ Motivos de Perda</h3>
          {metricas.motivos.map(m => {
            const pct = metricas.total > 0 ? (m.count / (metricas.total - metricas.totalVendas)) * 100 : 0;
            return (
              <div key={m.motivo} style={styles.motivoRow}>
                <div style={styles.motivoInfo}>
                  <span style={styles.motivoNome}>{m.motivo}</span>
                  <span style={styles.motivoCont}>{m.count}x</span>
                </div>
                <div style={styles.motivoBarBg}>
                  <div style={{ ...styles.motivoBarFill, width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── EXPORTAR CSV ── */}
      <button onClick={handleExportar} style={styles.btnExportar}>
        <Download size={16} />
        Exportar Excel (CSV) — {filtrados.length} registros
      </button>
    </div>
  );
}

function MetricCard({ icon, label, value, cor, small }) {
  return (
    <div style={styles.metricCard}>
      <div style={{ ...styles.metricIcon, background: cor + '18', color: cor }}>
        {icon}
      </div>
      <p style={styles.metricLabel}>{label}</p>
      <p style={{ ...styles.metricValue, color: cor, fontSize: small ? '16px' : '24px' }}>
        {value}
      </p>
    </div>
  );
}

const styles = {
  page: { padding: '0 0 80px' },
  filtroBar: {
    display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap'
  },
  filtroBtn: {
    padding: '8px 14px', borderRadius: '20px', border: 'none',
    fontSize: '13px', cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s'
  },
  dateRow: {
    display: 'flex', gap: '8px', alignItems: 'center',
    marginBottom: '12px', flexWrap: 'wrap'
  },
  dateInput: {
    padding: '8px 12px', border: '2px solid #e5e7eb', borderRadius: '8px',
    fontSize: '14px', fontFamily: 'inherit', outline: 'none'
  },
  metricsGrid: {
    display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '10px', marginBottom: '12px'
  },
  metricCard: {
    background: '#fff', borderRadius: '14px', padding: '14px 12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)', textAlign: 'center'
  },
  metricIcon: {
    width: '38px', height: '38px', borderRadius: '10px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    margin: '0 auto 8px'
  },
  metricLabel: { fontSize: '11px', color: '#94a3b8', fontWeight: 600, margin: '0 0 4px', textTransform: 'uppercase' },
  metricValue: { fontSize: '24px', fontWeight: 800, margin: 0, lineHeight: 1 },
  card: {
    background: '#fff', borderRadius: '16px', padding: '16px',
    marginBottom: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
  },
  cardTitle: { fontSize: '15px', fontWeight: 700, color: '#0f172a', margin: '0 0 12px' },
  rankingItem: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '10px 0', borderBottom: '1px solid #f1f5f9'
  },
  rankingLeft: { display: 'flex', alignItems: 'center', gap: '12px' },
  rankPos: {
    width: '28px', height: '28px', borderRadius: '8px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '13px', fontWeight: 700
  },
  rankNome: { fontSize: '14px', fontWeight: 700, color: '#0f172a', margin: '0 0 2px' },
  rankSub: { fontSize: '11px', color: '#94a3b8', margin: 0 },
  rankFat: { fontSize: '14px', fontWeight: 700, color: '#16a34a' },
  motivoRow: { marginBottom: '10px' },
  motivoInfo: { display: 'flex', justifyContent: 'space-between', marginBottom: '4px' },
  motivoNome: { fontSize: '13px', color: '#374151', fontWeight: 500 },
  motivoCont: { fontSize: '13px', color: '#dc2626', fontWeight: 700 },
  motivoBarBg: { height: '6px', background: '#f1f5f9', borderRadius: '3px', overflow: 'hidden' },
  motivoBarFill: { height: '100%', background: '#dc2626', borderRadius: '3px', transition: 'width 0.5s' },
  btnExportar: {
    width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
    gap: '8px', padding: '14px', borderRadius: '12px', border: '2px dashed #e5e7eb',
    background: '#f8fafc', color: '#374151', fontSize: '14px', fontWeight: 600,
    cursor: 'pointer', fontFamily: 'inherit', marginBottom: '12px'
  }
};
