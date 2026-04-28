// src/pages/GerenciarAtendimentosPage.jsx
// ============================================================
// GERENCIAR ATENDIMENTOS - Listar, editar e excluir registros
// ============================================================

import { useState } from 'react';
import { FILTROS_DATA, MOTIVOS_PERDA } from '../lib/constants';
import { filtrarPorData, formatMoeda, formatDataHora } from '../utils';
import { Pencil, Trash2, Check, X, ChevronDown } from 'lucide-react';

export default function GerenciarAtendimentosPage({ dados, hooks, config }) {
  const [filtro, setFiltro] = useState('hoje');
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');
  const [editandoId, setEditandoId] = useState(null);
  const [editDados, setEditDados] = useState({});
  const [confirmExcluir, setConfirmExcluir] = useState(null);

  const atendimentos = dados?.atendimentos || [];
  const filtrados = filtrarPorData(atendimentos, filtro, dataInicio, dataFim)
    .sort((a, b) => {
      const ta = a.dataHora?.toDate ? a.dataHora.toDate() : new Date(a.dataHora);
      const tb = b.dataHora?.toDate ? b.dataHora.toDate() : new Date(b.dataHora);
      return tb - ta;
    });

  const iniciarEdicao = (at) => {
    setEditandoId(at.id);
    setEditDados({
      tevevenda: at.tevevenda,
      valor: at.valor || '',
      qtdPecas: at.qtdPecas || '',
      tipoCliente: at.tipoCliente || '',
      motivo: at.motivo || ''
    });
  };

  const salvarEdicao = async () => {
    await hooks.editarAtendimento(editandoId, editDados);
    setEditandoId(null);
    setEditDados({});
  };

  const excluir = async (id) => {
    await hooks.excluirAtendimento(id);
    setConfirmExcluir(null);
  };

  return (
    <div style={styles.page}>
      {/* Filtros */}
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
      {filtro === 'personalizado' && (
        <div style={styles.dateRow}>
          <input type="date" value={dataInicio} onChange={e => setDataInicio(e.target.value)} style={styles.dateInput} />
          <span style={{ color: '#94a3b8' }}>até</span>
          <input type="date" value={dataFim} onChange={e => setDataFim(e.target.value)} style={styles.dateInput} />
        </div>
      )}

      <p style={styles.count}>{filtrados.length} atendimento{filtrados.length !== 1 ? 's' : ''}</p>

      {/* Lista */}
      {filtrados.length === 0 ? (
        <div style={styles.vazio}>Nenhum atendimento neste período</div>
      ) : (
        <div style={styles.lista}>
          {filtrados.map(at => {
            const isEditing = editandoId === at.id;
            const nome = at?.vendedora?.nome || at?.vendedoraNome || '-';
            return (
              <div key={at.id} style={{
                ...styles.card,
                borderLeft: `4px solid ${at.tevevenda ? '#16a34a' : '#dc2626'}`
              }}>
                {/* Header do card */}
                <div style={styles.cardHeader}>
                  <div>
                    <p style={styles.cardNome}>{nome}</p>
                    <p style={styles.cardData}>{formatDataHora(at.dataHora)}</p>
                  </div>
                  <div style={styles.cardAcoes}>
                    {!isEditing ? (
                      <>
                        <button onClick={() => iniciarEdicao(at)} style={styles.btnEdit}>
                          <Pencil size={14} />
                        </button>
                        <button onClick={() => setConfirmExcluir(at.id)} style={styles.btnDel}>
                          <Trash2 size={14} />
                        </button>
                      </>
                    ) : (
                      <>
                        <button onClick={salvarEdicao} style={styles.btnSave}>
                          <Check size={14} />
                        </button>
                        <button onClick={() => setEditandoId(null)} style={styles.btnCancel}>
                          <X size={14} />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Confirmação de exclusão */}
                {confirmExcluir === at.id && (
                  <div style={styles.confirmBox}>
                    <p style={styles.confirmTxt}>Excluir este atendimento?</p>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button onClick={() => excluir(at.id)} style={styles.btnConfirmSim}>Sim, excluir</button>
                      <button onClick={() => setConfirmExcluir(null)} style={styles.btnConfirmNao}>Cancelar</button>
                    </div>
                  </div>
                )}

                {/* Modo visualização */}
                {!isEditing && (
                  <div style={styles.cardBody}>
                    <span style={{
                      ...styles.vendaBadge,
                      background: at.tevevenda ? '#dcfce7' : '#fee2e2',
                      color: at.tevevenda ? '#16a34a' : '#dc2626'
                    }}>
                      {at.tevevenda ? '✓ Venda' : '✗ Não vendeu'}
                    </span>
                    {at.tevevenda ? (
                      <>
                        <span style={styles.cardInfo}>{formatMoeda(at.valor)}</span>
                        {at.qtdPecas && <span style={styles.cardInfo}>{at.qtdPecas} peça{at.qtdPecas > 1 ? 's' : ''}</span>}
                        {at.tipoCliente && <span style={styles.cardInfo}>{at.tipoCliente}</span>}
                      </>
                    ) : (
                      at.motivo && <span style={styles.cardInfo}>{at.motivo}</span>
                    )}
                    {at.manual && <span style={styles.badgeManual}>Manual</span>}
                  </div>
                )}

                {/* Modo edição */}
                {isEditing && (
                  <div style={styles.editArea}>
                    <div style={styles.editRow}>
                      <label style={styles.editLabel}>Teve venda?</label>
                      <select
                        value={editDados.tevevenda ? 'sim' : 'nao'}
                        onChange={e => setEditDados(d => ({ ...d, tevevenda: e.target.value === 'sim' }))}
                        style={styles.editSelect}
                      >
                        <option value="sim">Sim</option>
                        <option value="nao">Não</option>
                      </select>
                    </div>
                    {editDados.tevevenda ? (
                      <>
                        <div style={styles.editRow}>
                          <label style={styles.editLabel}>Valor (R$)</label>
                          <input
                            type="number" step="0.01" value={editDados.valor}
                            onChange={e => setEditDados(d => ({ ...d, valor: e.target.value }))}
                            style={styles.editInput}
                          />
                        </div>
                        <div style={styles.editRow}>
                          <label style={styles.editLabel}>Qtd Peças</label>
                          <input
                            type="number" value={editDados.qtdPecas}
                            onChange={e => setEditDados(d => ({ ...d, qtdPecas: e.target.value }))}
                            style={styles.editInput}
                          />
                        </div>
                        <div style={styles.editRow}>
                          <label style={styles.editLabel}>Tipo Cliente</label>
                          <select
                            value={editDados.tipoCliente}
                            onChange={e => setEditDados(d => ({ ...d, tipoCliente: e.target.value }))}
                            style={styles.editSelect}
                          >
                            <option value="Novo">Novo</option>
                            <option value="Recorrente">Recorrente</option>
                          </select>
                        </div>
                      </>
                    ) : (
                      <div style={styles.editRow}>
                        <label style={styles.editLabel}>Motivo</label>
                        <select
                          value={editDados.motivo}
                          onChange={e => setEditDados(d => ({ ...d, motivo: e.target.value }))}
                          style={styles.editSelect}
                        >
                          {MOTIVOS_PERDA.map(m => <option key={m} value={m}>{m}</option>)}
                        </select>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const styles = {
  page: { padding: '0 0 80px' },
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
  count: { fontSize: '13px', color: '#94a3b8', margin: '0 0 12px', fontWeight: 500 },
  vazio: { textAlign: 'center', padding: '40px', color: '#94a3b8', background: '#fff', borderRadius: '16px' },
  lista: { display: 'flex', flexDirection: 'column', gap: '10px' },
  card: {
    background: '#fff', borderRadius: '12px', padding: '14px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
  },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' },
  cardNome: { fontSize: '15px', fontWeight: 700, color: '#0f172a', margin: 0 },
  cardData: { fontSize: '11px', color: '#94a3b8', margin: '2px 0 0' },
  cardAcoes: { display: 'flex', gap: '6px' },
  btnEdit: {
    padding: '6px', border: 'none', borderRadius: '8px',
    background: '#eff6ff', color: '#2563eb', cursor: 'pointer'
  },
  btnDel: {
    padding: '6px', border: 'none', borderRadius: '8px',
    background: '#fef2f2', color: '#dc2626', cursor: 'pointer'
  },
  btnSave: {
    padding: '6px', border: 'none', borderRadius: '8px',
    background: '#dcfce7', color: '#16a34a', cursor: 'pointer'
  },
  btnCancel: {
    padding: '6px', border: 'none', borderRadius: '8px',
    background: '#f1f5f9', color: '#64748b', cursor: 'pointer'
  },
  confirmBox: {
    background: '#fef2f2', borderRadius: '8px', padding: '12px',
    marginBottom: '8px'
  },
  confirmTxt: { fontSize: '13px', color: '#dc2626', fontWeight: 600, margin: '0 0 8px' },
  btnConfirmSim: {
    padding: '6px 14px', background: '#dc2626', color: '#fff', border: 'none',
    borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', fontSize: '13px'
  },
  btnConfirmNao: {
    padding: '6px 14px', background: '#f1f5f9', color: '#374151', border: 'none',
    borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', fontSize: '13px'
  },
  cardBody: { display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' },
  vendaBadge: {
    padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 700
  },
  cardInfo: {
    padding: '3px 10px', background: '#f1f5f9', borderRadius: '20px',
    fontSize: '12px', color: '#374151', fontWeight: 500
  },
  badgeManual: {
    padding: '3px 8px', background: '#fef3c7', color: '#92400e',
    borderRadius: '20px', fontSize: '11px', fontWeight: 600
  },
  editArea: { borderTop: '1px solid #f1f5f9', paddingTop: '10px' },
  editRow: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' },
  editLabel: { fontSize: '12px', color: '#64748b', fontWeight: 600, width: '90px', flexShrink: 0 },
  editInput: {
    flex: 1, padding: '7px 10px', border: '1.5px solid #e5e7eb',
    borderRadius: '8px', fontSize: '14px', fontFamily: 'inherit', outline: 'none'
  },
  editSelect: {
    flex: 1, padding: '7px 10px', border: '1.5px solid #e5e7eb',
    borderRadius: '8px', fontSize: '14px', fontFamily: 'inherit', outline: 'none'
  }
};
