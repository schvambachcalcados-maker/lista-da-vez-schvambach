// src/pages/FilaPage.jsx
// ============================================================
// PÁGINA PRINCIPAL DA FILA - Operação do dia a dia
// Lista da Vez + Atendimentos Ativos + Manual
// ============================================================

import { useState, useCallback } from 'react';
import { LOJAS_CONFIG } from '../lib/constants';
import { formatDataHora } from '../utils';
import ModalAtendimento from '../components/ModalAtendimento';
import {
  Users, PlayCircle, ChevronRight, Clock, Zap, UserCheck, AlertCircle
} from 'lucide-react';

export default function FilaPage({ lojaId, dados, hooks }) {
  const [atendimentoAberto, setAtendimentoAberto] = useState(null);
  const [vendedoraManual, setVendedoraManual] = useState('');
  const [chamando, setChamando] = useState(false);

  const config = LOJAS_CONFIG[lojaId];
  const fila = dados?.fila || [];
  const ativos = dados?.atendimentosAtivos || [];
  const vendedoras = dados?.vendedoras || [];

  // Vendedoras disponíveis (base config + firestore)
  const todasVendedoras = [
    ...config.vendedoras.map(nome => ({ nome, id: nome, pausada: false })),
    ...vendedoras.filter(v => !config.vendedoras.includes(v.nome))
  ];

  const proxima = fila[0];

  const handleChamar = useCallback(async () => {
    if (chamando || !fila.length) return;
    setChamando(true);
    await hooks.chamarProximo();
    setTimeout(() => setChamando(false), 700);
  }, [chamando, fila, hooks]);

  const handleManual = async () => {
    if (!vendedoraManual) return;
    const v = todasVendedoras.find(vv => vv.nome === vendedoraManual);
    if (!v) return;
    await hooks.iniciarAtendimentoManual(v);
    setVendedoraManual('');
  };

  const handleFinalizar = (atendimento) => {
    setAtendimentoAberto(atendimento);
  };

  const handleSalvarAtendimento = async (id, resultado) => {
    await hooks.finalizarAtendimento(id, resultado);
  };

  return (
    <div style={styles.page}>
      {/* ── LISTA DA VEZ ── */}
      <section style={styles.section}>
        <div style={styles.sectionHeader}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Users size={18} color={config.cor} />
            <h2 style={styles.sectionTitle}>Lista da Vez</h2>
          </div>
          <span style={{ ...styles.badge, background: config.corLight, color: config.cor }}>
            {fila.length} na fila
          </span>
        </div>

        {/* Destaque: próxima vendedora */}
        {proxima ? (
          <div style={{ ...styles.proximaCard, borderColor: config.cor, background: config.corLight }}>
            <div>
              <p style={styles.proximaLabel}>Próxima</p>
              <p style={{ ...styles.proximaNome, color: config.cor }}>{proxima?.nome || proxima}</p>
            </div>
            <button
              onClick={handleChamar}
              disabled={chamando}
              style={{
                ...styles.btnChamar,
                background: chamando ? '#94a3b8' : config.cor,
                cursor: chamando ? 'wait' : 'pointer'
              }}
            >
              <ChevronRight size={20} />
              {chamando ? 'Chamando...' : 'Chamar'}
            </button>
          </div>
        ) : (
          <div style={styles.filaVazia}>
            <AlertCircle size={22} color="#94a3b8" />
            <p>Nenhuma vendedora na fila</p>
            <small>Adicione vendedoras na aba "Gerenciar"</small>
          </div>
        )}

        {/* Fila completa */}
        {fila.length > 1 && (
          <div style={styles.filaLista}>
            {fila.slice(1).map((v, i) => (
              <div key={i} style={styles.filaItem}>
                <span style={styles.filaPos}>{i + 2}º</span>
                <span style={styles.filaNome}>{v?.nome || v}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ── ATENDIMENTO MANUAL ── */}
      <section style={styles.section}>
        <div style={styles.sectionHeader}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Zap size={18} color="#f59e0b" />
            <h2 style={styles.sectionTitle}>Atendimento Manual</h2>
          </div>
        </div>
        <div style={styles.manualRow}>
          <select
            value={vendedoraManual}
            onChange={e => setVendedoraManual(e.target.value)}
            style={styles.select}
          >
            <option value="">Selecionar vendedora...</option>
            {todasVendedoras.map(v => (
              <option key={v.nome} value={v.nome}>{v.nome}</option>
            ))}
          </select>
          <button
            onClick={handleManual}
            disabled={!vendedoraManual}
            style={{
              ...styles.btnManual,
              background: vendedoraManual ? '#f59e0b' : '#e5e7eb',
              color: vendedoraManual ? '#fff' : '#9ca3af',
              cursor: vendedoraManual ? 'pointer' : 'not-allowed'
            }}
          >
            Iniciar
          </button>
        </div>
      </section>

      {/* ── ATENDIMENTOS ATIVOS ── */}
      {ativos.length > 0 && (
        <section style={styles.section}>
          <div style={styles.sectionHeader}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <UserCheck size={18} color="#16a34a" />
              <h2 style={styles.sectionTitle}>Em Atendimento</h2>
            </div>
            <span style={{ ...styles.badge, background: '#dcfce7', color: '#16a34a' }}>
              {ativos.length} ativo{ativos.length > 1 ? 's' : ''}
            </span>
          </div>
          <div style={styles.ativosGrid}>
            {ativos.map(at => {
              const inicio = at.inicio?.toDate ? at.inicio.toDate() : new Date(at.inicio);
              const minutos = Math.floor((Date.now() - inicio.getTime()) / 60000);
              return (
                <div key={at.id} style={styles.ativoCard}>
                  <div style={styles.ativoInfo}>
                    <p style={styles.ativoNome}>{at?.vendedora?.nome || at?.vendedoraNome || '-'}</p>
                    <div style={styles.ativoMeta}>
                      <Clock size={12} />
                      <span>{minutos}min</span>
                      {at.manual && <span style={styles.badgeManualSmall}>Manual</span>}
                    </div>
                  </div>
                  <button
                    onClick={() => handleFinalizar(at)}
                    style={{ ...styles.btnFinalizar, background: config.cor }}
                  >
                    Finalizar
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Modal de registro */}
      {atendimentoAberto && (
        <ModalAtendimento
          atendimento={atendimentoAberto}
          onSalvar={handleSalvarAtendimento}
          onFechar={() => setAtendimentoAberto(null)}
        />
      )}
    </div>
  );
}

const styles = {
  page: { padding: '0 0 80px' },
  section: {
    background: '#fff', borderRadius: '16px', padding: '16px',
    marginBottom: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
  },
  sectionHeader: {
    display: 'flex', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: '12px'
  },
  sectionTitle: { fontSize: '15px', fontWeight: 700, color: '#0f172a', margin: 0 },
  badge: {
    fontSize: '12px', fontWeight: 600, padding: '3px 10px', borderRadius: '20px'
  },
  proximaCard: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '16px', borderRadius: '12px', border: '2px solid', marginBottom: '10px'
  },
  proximaLabel: { fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', color: '#64748b', margin: '0 0 4px' },
  proximaNome: { fontSize: '22px', fontWeight: 800, margin: 0 },
  btnChamar: {
    display: 'flex', alignItems: 'center', gap: '6px',
    padding: '12px 20px', borderRadius: '12px', border: 'none',
    color: '#fff', fontWeight: 700, fontSize: '15px',
    fontFamily: 'inherit', transition: 'all 0.2s',
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
  },
  filaVazia: {
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    padding: '24px', color: '#94a3b8', gap: '6px', textAlign: 'center'
  },
  filaLista: { display: 'flex', flexDirection: 'column', gap: '6px' },
  filaItem: {
    display: 'flex', alignItems: 'center', gap: '12px',
    padding: '10px 12px', background: '#f8fafc', borderRadius: '10px'
  },
  filaPos: { fontSize: '12px', fontWeight: 700, color: '#94a3b8', width: '24px' },
  filaNome: { fontSize: '14px', fontWeight: 600, color: '#374151' },
  manualRow: { display: 'flex', gap: '10px' },
  select: {
    flex: 1, padding: '12px 14px', border: '2px solid #e5e7eb',
    borderRadius: '10px', fontSize: '14px', fontFamily: 'inherit', outline: 'none'
  },
  btnManual: {
    padding: '12px 20px', borderRadius: '10px', border: 'none',
    fontWeight: 700, fontSize: '14px', fontFamily: 'inherit', transition: 'all 0.2s'
  },
  ativosGrid: { display: 'flex', flexDirection: 'column', gap: '8px' },
  ativoCard: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '12px 14px', background: '#f0fdf4', borderRadius: '12px', border: '1.5px solid #bbf7d0'
  },
  ativoInfo: {},
  ativoNome: { fontSize: '15px', fontWeight: 700, color: '#0f172a', margin: '0 0 4px' },
  ativoMeta: { display: 'flex', alignItems: 'center', gap: '6px', color: '#64748b', fontSize: '12px' },
  badgeManualSmall: {
    background: '#fef3c7', color: '#92400e', padding: '1px 6px',
    borderRadius: '4px', fontSize: '10px', fontWeight: 600
  },
  btnFinalizar: {
    padding: '10px 18px', borderRadius: '10px', border: 'none',
    color: '#fff', fontWeight: 700, fontSize: '14px',
    fontFamily: 'inherit', cursor: 'pointer'
  }
};
