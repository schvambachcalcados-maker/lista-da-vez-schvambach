// src/pages/GerenciarVendedorasPage.jsx
// ============================================================
// GERENCIAR VENDEDORAS - Adicionar, pausar, remover da fila
// ============================================================

import { useState } from 'react';
import { LOJAS_CONFIG } from '../lib/constants';
import { Plus, Pause, Play, Trash2, List, PlusCircle } from 'lucide-react';

export default function GerenciarVendedorasPage({ lojaId, dados, hooks }) {
  const [novoNome, setNovoNome] = useState('');
  const [adicionando, setAdicionando] = useState(false);

  const config = LOJAS_CONFIG[lojaId];
  const fila = dados?.fila || [];
  const vendedorasFirestore = dados?.vendedoras || [];

  // Combina vendedoras fixas do config com as adicionadas no Firestore
  const todasVendedoras = [
    ...config.vendedoras.map(nome => ({
      nome, id: nome, pausada: false, fixa: true
    })),
    ...vendedorasFirestore.filter(v => !config.vendedoras.includes(v.nome))
  ];

  const handleAdicionar = async () => {
    if (!novoNome.trim()) return;
    setAdicionando(true);
    await hooks.adicionarVendedora(novoNome.trim());
    setNovoNome('');
    setAdicionando(false);
  };

  const estaFila = (nome) => fila.some(v => (v?.nome || v) === nome);

  const handleToggleFila = async (vendedora) => {
    if (estaFila(vendedora.nome)) {
      await hooks.removerDaFila(vendedora);
    } else {
      await hooks.adicionarNaFila(vendedora);
    }
  };

  return (
    <div style={styles.page}>
      {/* ── FILA ATUAL ── */}
      <div style={styles.card}>
        <div style={styles.cardHeader}>
          <List size={16} color={config.cor} />
          <h3 style={styles.cardTitle}>Ordem da Fila Atual</h3>
        </div>
        {fila.length === 0 ? (
          <p style={styles.vazio}>Fila vazia</p>
        ) : (
          <div style={styles.filaLista}>
            {fila.map((v, i) => (
              <div key={i} style={styles.filaItem}>
                <span style={{ ...styles.filaPos, background: i === 0 ? config.cor : '#e5e7eb', color: i === 0 ? '#fff' : '#64748b' }}>
                  {i + 1}
                </span>
                <span style={styles.filaNome}>{v?.nome || v}</span>
                {i === 0 && <span style={{ ...styles.badge, background: config.corLight, color: config.cor }}>Próxima</span>}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── LISTA DE VENDEDORAS ── */}
      <div style={styles.card}>
        <div style={styles.cardHeader}>
          <PlusCircle size={16} color={config.cor} />
          <h3 style={styles.cardTitle}>Vendedoras — {config.nome}</h3>
        </div>

        {todasVendedoras.map(v => {
          const naFila = estaFila(v.nome);
          return (
            <div key={v.nome} style={{
              ...styles.vendedoraItem,
              opacity: v.pausada ? 0.5 : 1
            }}>
              <div style={styles.vendedoraInfo}>
                <div style={{
                  ...styles.avatar,
                  background: naFila ? config.cor : '#e5e7eb',
                  color: naFila ? '#fff' : '#64748b'
                }}>
                  {v.nome[0].toUpperCase()}
                </div>
                <div>
                  <p style={styles.vendedoraNome}>{v.nome}</p>
                  <div style={styles.vendedoraStatus}>
                    {naFila && <span style={{ ...styles.badge, background: config.corLight, color: config.cor }}>Na fila</span>}
                    {v.pausada && <span style={{ ...styles.badge, background: '#fef3c7', color: '#92400e' }}>Pausada</span>}
                    {v.fixa && <span style={{ ...styles.badge, background: '#f1f5f9', color: '#64748b' }}>Padrão</span>}
                  </div>
                </div>
              </div>
              <div style={styles.vendedoraAcoes}>
                <button
                  onClick={() => handleToggleFila(v)}
                  style={{
                    ...styles.actionBtn,
                    background: naFila ? '#fef2f2' : '#f0fdf4',
                    color: naFila ? '#dc2626' : '#16a34a'
                  }}
                  title={naFila ? 'Remover da fila' : 'Adicionar à fila'}
                >
                  {naFila ? <Trash2 size={14} /> : <Plus size={14} />}
                  {naFila ? 'Sair' : 'Fila'}
                </button>
                {!v.fixa && (
                  <>
                    <button
                      onClick={() => hooks.pausarVendedora(v)}
                      style={{ ...styles.actionBtn, background: '#fef3c7', color: '#92400e' }}
                      title={v.pausada ? 'Retomar' : 'Pausar'}
                    >
                      {v.pausada ? <Play size={14} /> : <Pause size={14} />}
                    </button>
                    <button
                      onClick={() => hooks.removerVendedora(v)}
                      style={{ ...styles.actionBtn, background: '#fef2f2', color: '#dc2626' }}
                      title="Remover vendedora"
                    >
                      <Trash2 size={14} />
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}

        {/* Adicionar nova vendedora */}
        <div style={styles.addRow}>
          <input
            type="text"
            value={novoNome}
            onChange={e => setNovoNome(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAdicionar()}
            placeholder="Nome da nova vendedora"
            style={styles.addInput}
          />
          <button
            onClick={handleAdicionar}
            disabled={!novoNome.trim() || adicionando}
            style={{
              ...styles.addBtn,
              background: novoNome.trim() ? config.cor : '#94a3b8',
              cursor: novoNome.trim() ? 'pointer' : 'not-allowed'
            }}
          >
            <Plus size={16} />
            Adicionar
          </button>
        </div>
      </div>

      <p style={styles.dica}>
        💡 Para montar a fila do dia, clique em "Fila" para adicionar cada vendedora.
        A ordem da fila é a ordem de atendimento.
      </p>
    </div>
  );
}

const styles = {
  page: { padding: '0 0 80px' },
  card: {
    background: '#fff', borderRadius: '16px', padding: '16px',
    marginBottom: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
  },
  cardHeader: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' },
  cardTitle: { fontSize: '15px', fontWeight: 700, color: '#0f172a', margin: 0 },
  vazio: { color: '#94a3b8', fontSize: '14px', textAlign: 'center', padding: '12px 0' },
  filaLista: { display: 'flex', flexDirection: 'column', gap: '6px' },
  filaItem: {
    display: 'flex', alignItems: 'center', gap: '10px',
    padding: '10px 12px', background: '#f8fafc', borderRadius: '10px'
  },
  filaPos: {
    width: '26px', height: '26px', borderRadius: '8px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '12px', fontWeight: 700, flexShrink: 0
  },
  filaNome: { fontSize: '14px', fontWeight: 600, color: '#374151', flex: 1 },
  badge: { fontSize: '11px', fontWeight: 600, padding: '2px 8px', borderRadius: '20px' },
  vendedoraItem: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '12px 0', borderBottom: '1px solid #f1f5f9', gap: '8px'
  },
  vendedoraInfo: { display: 'flex', alignItems: 'center', gap: '12px' },
  avatar: {
    width: '38px', height: '38px', borderRadius: '12px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '16px', fontWeight: 800, flexShrink: 0
  },
  vendedoraNome: { fontSize: '14px', fontWeight: 700, color: '#0f172a', margin: '0 0 4px' },
  vendedoraStatus: { display: 'flex', gap: '4px', flexWrap: 'wrap' },
  vendedoraAcoes: { display: 'flex', gap: '6px', flexShrink: 0 },
  actionBtn: {
    display: 'flex', alignItems: 'center', gap: '4px',
    padding: '7px 10px', border: 'none', borderRadius: '8px',
    fontSize: '12px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit'
  },
  addRow: { display: 'flex', gap: '8px', marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #f1f5f9' },
  addInput: {
    flex: 1, padding: '10px 14px', border: '2px solid #e5e7eb',
    borderRadius: '10px', fontSize: '14px', fontFamily: 'inherit', outline: 'none'
  },
  addBtn: {
    display: 'flex', alignItems: 'center', gap: '6px',
    padding: '10px 16px', border: 'none', borderRadius: '10px',
    color: '#fff', fontWeight: 700, fontSize: '14px', fontFamily: 'inherit',
    flexShrink: 0
  },
  dica: {
    fontSize: '13px', color: '#94a3b8', textAlign: 'center',
    background: '#f8fafc', padding: '12px', borderRadius: '10px', lineHeight: 1.5
  }
};
