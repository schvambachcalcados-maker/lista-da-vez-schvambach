// src/components/ModalAtendimento.jsx
// ============================================================
// MODAL DE REGISTRO DE ATENDIMENTO
// Fecha automaticamente ao salvar, UX rápida, sem travamentos
// ============================================================

import { useState, useEffect } from 'react';
import { MOTIVOS_PERDA } from '../lib/constants';
import { X, TrendingUp, TrendingDown, DollarSign, Users, Package } from 'lucide-react';

export default function ModalAtendimento({ atendimento, onSalvar, onFechar }) {
  const [tevevenda, setTeveVenda] = useState(null);
  const [valor, setValor] = useState('');
  const [qtdPecas, setQtdPecas] = useState('');
  const [tipoCliente, setTipoCliente] = useState('');
  const [motivo, setMotivo] = useState('');
  const [salvando, setSalvando] = useState(false);

  // Limpar estado ao abrir novo atendimento
  useEffect(() => {
    setTeveVenda(null);
    setValor('');
    setQtdPecas('');
    setTipoCliente('');
    setMotivo('');
    setSalvando(false);
  }, [atendimento?.id]);

  const podeEnviar = tevevenda !== null &&
    (tevevenda ? (valor && tipoCliente) : motivo);

  const handleSalvar = async () => {
    if (!podeEnviar || salvando) return;
    setSalvando(true);
    try {
      await onSalvar(atendimento.id, {
        tevevenda,
        valor: tevevenda ? parseFloat(valor.replace(',', '.')) : null,
        qtdPecas: tevevenda ? parseInt(qtdPecas) || null : null,
        tipoCliente: tevevenda ? tipoCliente : null,
        motivo: !tevevenda ? motivo : null
      });
      // Fecha automaticamente após salvar
      onFechar();
    } catch (e) {
      console.error('Erro ao salvar:', e);
      setSalvando(false);
    }
  };

  if (!atendimento) return null;

  const nome = atendimento?.vendedora?.nome || atendimento?.vendedoraNome || '-';

  return (
    <div style={styles.overlay} onClick={e => e.target === e.currentTarget && onFechar()}>
      <div style={styles.modal}>
        {/* Header */}
        <div style={styles.header}>
          <div>
            <p style={styles.headerSub}>Registrar atendimento</p>
            <h2 style={styles.headerNome}>{nome}</h2>
            {atendimento.manual && (
              <span style={styles.badgeManual}>Atendimento Manual</span>
            )}
          </div>
          <button onClick={onFechar} style={styles.btnFechar}>
            <X size={20} />
          </button>
        </div>

        {/* Pergunta principal */}
        <div style={styles.pergunta}>
          <p style={styles.perguntaTxt}>Teve venda?</p>
          <div style={styles.vendaBtns}>
            <button
              onClick={() => setTeveVenda(true)}
              style={{
                ...styles.vendaBtn,
                background: tevevenda === true ? '#16a34a' : '#f0fdf4',
                color: tevevenda === true ? '#fff' : '#16a34a',
                borderColor: tevevenda === true ? '#16a34a' : '#bbf7d0'
              }}
            >
              <TrendingUp size={22} />
              <span>SIM</span>
            </button>
            <button
              onClick={() => setTeveVenda(false)}
              style={{
                ...styles.vendaBtn,
                background: tevevenda === false ? '#dc2626' : '#fef2f2',
                color: tevevenda === false ? '#fff' : '#dc2626',
                borderColor: tevevenda === false ? '#dc2626' : '#fecaca'
              }}
            >
              <TrendingDown size={22} />
              <span>NÃO</span>
            </button>
          </div>
        </div>

        {/* Campos de VENDA */}
        {tevevenda === true && (
          <div style={styles.campos}>
            <div style={styles.campo}>
              <label style={styles.campoLabel}>
                <DollarSign size={14} /> Valor da venda (R$)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={valor}
                onChange={e => setValor(e.target.value)}
                placeholder="0,00"
                style={styles.input}
                autoFocus
              />
            </div>
            <div style={styles.campoRow}>
              <div style={{ ...styles.campo, flex: 1 }}>
                <label style={styles.campoLabel}>
                  <Package size={14} /> Qtd. peças
                </label>
                <input
                  type="number"
                  min="1"
                  value={qtdPecas}
                  onChange={e => setQtdPecas(e.target.value)}
                  placeholder="1"
                  style={styles.input}
                />
              </div>
              <div style={{ ...styles.campo, flex: 2 }}>
                <label style={styles.campoLabel}>
                  <Users size={14} /> Tipo de cliente
                </label>
                <div style={styles.clienteBtns}>
                  {['Novo', 'Recorrente'].map(tipo => (
                    <button
                      key={tipo}
                      onClick={() => setTipoCliente(tipo)}
                      style={{
                        ...styles.clienteBtn,
                        background: tipoCliente === tipo ? '#2563eb' : '#f1f5f9',
                        color: tipoCliente === tipo ? '#fff' : '#374151'
                      }}
                    >
                      {tipo}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Motivos de PERDA */}
        {tevevenda === false && (
          <div style={styles.campos}>
            <p style={styles.campoLabel}>Motivo da não-venda</p>
            <div style={styles.motivosGrid}>
              {MOTIVOS_PERDA.map(m => (
                <button
                  key={m}
                  onClick={() => setMotivo(m)}
                  style={{
                    ...styles.motivoBtn,
                    background: motivo === m ? '#dc2626' : '#fef2f2',
                    color: motivo === m ? '#fff' : '#991b1b',
                    borderColor: motivo === m ? '#dc2626' : '#fecaca',
                    fontWeight: motivo === m ? 700 : 400
                  }}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Botão salvar */}
        <button
          onClick={handleSalvar}
          disabled={!podeEnviar || salvando}
          style={{
            ...styles.btnSalvar,
            background: !podeEnviar ? '#94a3b8' : tevevenda ? '#16a34a' : '#dc2626',
            cursor: !podeEnviar || salvando ? 'not-allowed' : 'pointer',
            opacity: !podeEnviar ? 0.6 : 1
          }}
        >
          {salvando ? 'Salvando...' : 'Registrar Atendimento'}
        </button>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)',
    display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
    zIndex: 1000, padding: '0',
    backdropFilter: 'blur(3px)'
  },
  modal: {
    background: '#fff', borderRadius: '20px 20px 0 0',
    width: '100%', maxWidth: '520px', maxHeight: '90vh',
    overflow: 'auto', padding: '24px 20px',
    boxShadow: '0 -10px 40px rgba(0,0,0,0.2)',
    animation: 'slideUp 0.25s ease'
  },
  header: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
    marginBottom: '20px', paddingBottom: '16px', borderBottom: '2px solid #f1f5f9'
  },
  headerSub: { fontSize: '12px', color: '#94a3b8', margin: '0 0 4px', fontWeight: 500 },
  headerNome: { fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: 0 },
  badgeManual: {
    display: 'inline-block', marginTop: '4px', padding: '2px 8px',
    background: '#fef3c7', color: '#92400e', borderRadius: '6px', fontSize: '11px', fontWeight: 600
  },
  btnFechar: {
    background: '#f1f5f9', border: 'none', borderRadius: '10px',
    padding: '8px', cursor: 'pointer', color: '#64748b'
  },
  pergunta: { marginBottom: '20px' },
  perguntaTxt: { fontSize: '15px', fontWeight: 700, color: '#374151', marginBottom: '12px' },
  vendaBtns: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' },
  vendaBtn: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px',
    padding: '18px 12px', borderRadius: '14px', border: '2px solid',
    cursor: 'pointer', fontSize: '18px', fontWeight: 800,
    transition: 'all 0.15s', fontFamily: 'inherit'
  },
  campos: { marginBottom: '16px' },
  campo: { marginBottom: '12px' },
  campoRow: { display: 'flex', gap: '12px', alignItems: 'flex-start' },
  campoLabel: {
    fontSize: '12px', fontWeight: 600, color: '#64748b',
    marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '4px'
  },
  input: {
    width: '100%', padding: '11px 14px', border: '2px solid #e5e7eb',
    borderRadius: '10px', fontSize: '15px', outline: 'none',
    fontFamily: 'inherit', boxSizing: 'border-box'
  },
  clienteBtns: { display: 'flex', gap: '8px' },
  clienteBtn: {
    flex: 1, padding: '10px', borderRadius: '8px', border: 'none',
    cursor: 'pointer', fontWeight: 600, fontSize: '14px', fontFamily: 'inherit',
    transition: 'all 0.15s'
  },
  motivosGrid: { display: 'flex', flexWrap: 'wrap', gap: '8px' },
  motivoBtn: {
    padding: '8px 14px', borderRadius: '20px', border: '1.5px solid',
    cursor: 'pointer', fontSize: '13px', fontFamily: 'inherit', transition: 'all 0.15s'
  },
  btnSalvar: {
    width: '100%', padding: '16px', borderRadius: '14px', border: 'none',
    color: '#fff', fontSize: '16px', fontWeight: 700, fontFamily: 'inherit',
    transition: 'all 0.2s', boxShadow: '0 4px 14px rgba(0,0,0,0.15)', marginTop: '8px'
  }
};
