// src/pages/Login.jsx
// ============================================================
// TELA DE LOGIN - Seleção de loja + validação de senha
// ============================================================

import { useState } from 'react';
import { LOJAS_CONFIG, SENHA_COMPARACAO } from '../lib/constants';
import { Eye, EyeOff, Store } from 'lucide-react';

export default function Login({ onLogin, onComparacao }) {
  const [lojaSelecionada, setLojaSelecionada] = useState(null);
  const [senha, setSenha] = useState('');
  const [senhaComparacao, setSenhaComparacao] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erro, setErro] = useState('');
  const [modoComparacao, setModoComparacao] = useState(false);

  const handleLogin = () => {
    setErro('');
    if (!lojaSelecionada) { setErro('Selecione uma loja'); return; }
    const config = LOJAS_CONFIG[lojaSelecionada];
    if (senha !== config.senha) { setErro('Senha incorreta'); return; }
    onLogin(lojaSelecionada);
  };

  const handleComparacao = () => {
    if (senhaComparacao !== SENHA_COMPARACAO) {
      setErro('Senha incorreta para comparação');
      return;
    }
    onComparacao();
  };

  return (
    <div style={styles.container}>
      {/* Background decorativo */}
      <div style={styles.bg1} />
      <div style={styles.bg2} />

      <div style={styles.card}>
        {/* Logo */}
        <div style={styles.logoArea}>
          <div style={styles.logoIcon}>
            <Store size={28} color="#fff" />
          </div>
          <h1 style={styles.titulo}>Lista da Vez</h1>
          <p style={styles.subtitulo}>Sistema Inteligente de Atendimento</p>
        </div>

        {!modoComparacao ? (
          <>
            {/* Seleção de Loja */}
            <p style={styles.label}>Selecione sua loja</p>
            <div style={styles.lojaGrid}>
              {Object.values(LOJAS_CONFIG).map(loja => (
                <button
                  key={loja.id}
                  onClick={() => { setLojaSelecionada(loja.id); setErro(''); setSenha(''); }}
                  style={{
                    ...styles.lojaBtn,
                    background: lojaSelecionada === loja.id ? loja.cor : '#f8fafc',
                    color: lojaSelecionada === loja.id ? '#fff' : '#374151',
                    borderColor: lojaSelecionada === loja.id ? loja.cor : '#e5e7eb',
                    transform: lojaSelecionada === loja.id ? 'scale(1.04)' : 'scale(1)',
                    boxShadow: lojaSelecionada === loja.id ? `0 4px 20px ${loja.cor}55` : '0 1px 4px rgba(0,0,0,0.07)'
                  }}
                >
                  <span style={styles.lojaBtnNome}>{loja.nome}</span>
                  <span style={{ fontSize: 11, opacity: 0.7 }}>{loja.vendedoras.length} vendedoras</span>
                </button>
              ))}
            </div>

            {/* Campo de senha */}
            {lojaSelecionada && (
              <div style={styles.senhaArea}>
                <p style={styles.label}>Senha</p>
                <div style={styles.senhaInput}>
                  <input
                    type={mostrarSenha ? 'text' : 'password'}
                    value={senha}
                    onChange={e => { setSenha(e.target.value); setErro(''); }}
                    onKeyDown={e => e.key === 'Enter' && handleLogin()}
                    placeholder="Digite a senha"
                    style={styles.input}
                    autoFocus
                  />
                  <button onClick={() => setMostrarSenha(!mostrarSenha)} style={styles.eyeBtn}>
                    {mostrarSenha ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            )}

            {erro && <p style={styles.erro}>{erro}</p>}

            <button
              onClick={handleLogin}
              disabled={!lojaSelecionada || !senha}
              style={{
                ...styles.btnEntrar,
                background: lojaSelecionada ? LOJAS_CONFIG[lojaSelecionada]?.cor : '#94a3b8',
                cursor: !lojaSelecionada || !senha ? 'not-allowed' : 'pointer',
                opacity: !lojaSelecionada || !senha ? 0.6 : 1
              }}
            >
              Entrar
            </button>

            {/* Link para comparação */}
            <button onClick={() => { setModoComparacao(true); setErro(''); }} style={styles.linkComparacao}>
              📊 Comparação entre lojas
            </button>
          </>
        ) : (
          <>
            {/* Modo comparação */}
            <p style={styles.label}>Acesso Restrito — Comparação de Lojas</p>
            <div style={styles.senhaInput}>
              <input
                type={mostrarSenha ? 'text' : 'password'}
                value={senhaComparacao}
                onChange={e => { setSenhaComparacao(e.target.value); setErro(''); }}
                onKeyDown={e => e.key === 'Enter' && handleComparacao()}
                placeholder="Senha de gerência"
                style={styles.input}
                autoFocus
              />
              <button onClick={() => setMostrarSenha(!mostrarSenha)} style={styles.eyeBtn}>
                {mostrarSenha ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {erro && <p style={styles.erro}>{erro}</p>}
            <button onClick={handleComparacao} style={{ ...styles.btnEntrar, background: '#7c3aed' }}>
              Acessar Comparação
            </button>
            <button onClick={() => { setModoComparacao(false); setErro(''); }} style={styles.linkComparacao}>
              ← Voltar
            </button>
          </>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
    padding: '20px',
    position: 'relative',
    overflow: 'hidden'
  },
  bg1: {
    position: 'absolute', top: '-200px', right: '-200px',
    width: '500px', height: '500px', borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(37,99,235,0.15) 0%, transparent 70%)',
    pointerEvents: 'none'
  },
  bg2: {
    position: 'absolute', bottom: '-200px', left: '-200px',
    width: '500px', height: '500px', borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(124,58,237,0.12) 0%, transparent 70%)',
    pointerEvents: 'none'
  },
  card: {
    background: '#fff',
    borderRadius: '20px',
    padding: '40px 36px',
    width: '100%',
    maxWidth: '420px',
    boxShadow: '0 25px 60px rgba(0,0,0,0.35)',
    position: 'relative',
    zIndex: 1
  },
  logoArea: { textAlign: 'center', marginBottom: '28px' },
  logoIcon: {
    width: '56px', height: '56px', borderRadius: '16px',
    background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    margin: '0 auto 12px', boxShadow: '0 8px 24px rgba(37,99,235,0.35)'
  },
  titulo: { fontSize: '22px', fontWeight: 800, color: '#0f172a', margin: 0 },
  subtitulo: { fontSize: '13px', color: '#64748b', margin: '4px 0 0' },
  label: { fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '10px' },
  lojaGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginBottom: '20px' },
  lojaBtn: {
    border: '2px solid', borderRadius: '12px', padding: '14px 8px',
    cursor: 'pointer', display: 'flex', flexDirection: 'column',
    alignItems: 'center', gap: '4px', transition: 'all 0.2s ease', fontFamily: 'inherit'
  },
  lojaBtnNome: { fontSize: '15px', fontWeight: 700 },
  senhaArea: { marginBottom: '8px' },
  senhaInput: { display: 'flex', alignItems: 'center', position: 'relative' },
  input: {
    width: '100%', padding: '12px 44px 12px 14px',
    border: '2px solid #e5e7eb', borderRadius: '10px',
    fontSize: '15px', outline: 'none', fontFamily: 'inherit',
    boxSizing: 'border-box', transition: 'border-color 0.2s'
  },
  eyeBtn: {
    position: 'absolute', right: '12px',
    background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: 0
  },
  erro: { color: '#ef4444', fontSize: '13px', margin: '8px 0', textAlign: 'center' },
  btnEntrar: {
    width: '100%', padding: '14px', borderRadius: '12px', border: 'none',
    color: '#fff', fontSize: '16px', fontWeight: 700, cursor: 'pointer',
    marginTop: '16px', transition: 'all 0.2s', fontFamily: 'inherit',
    boxShadow: '0 4px 14px rgba(0,0,0,0.15)'
  },
  linkComparacao: {
    display: 'block', width: '100%', marginTop: '14px',
    background: 'none', border: 'none', color: '#64748b',
    fontSize: '13px', cursor: 'pointer', textAlign: 'center', fontFamily: 'inherit'
  }
};
