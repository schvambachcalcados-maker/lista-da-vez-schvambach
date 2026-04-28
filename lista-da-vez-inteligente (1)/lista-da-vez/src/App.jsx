// src/App.jsx
// ============================================================
// APP PRINCIPAL - Roteamento, navegação e estado global
// ============================================================

import { useState } from 'react';
import { LOJAS_CONFIG } from './lib/constants';
import { useLoja } from './hooks/useLoja';
import Login from './pages/Login';
import FilaPage from './pages/FilaPage';
import DashboardPage from './pages/DashboardPage';
import GerenciarAtendimentosPage from './pages/GerenciarAtendimentosPage';
import GerenciarVendedorasPage from './pages/GerenciarVendedorasPage';
import ComparacaoPage from './pages/ComparacaoPage';
import { List, BarChart2, ClipboardList, Users, LogOut, Loader } from 'lucide-react';

// ── ABAS DE NAVEGAÇÃO ──
const ABAS = [
  { id: 'fila', label: 'Fila', icon: List },
  { id: 'dashboard', label: 'Dashboard', icon: BarChart2 },
  { id: 'atendimentos', label: 'Registros', icon: ClipboardList },
  { id: 'vendedoras', label: 'Equipe', icon: Users }
];

export default function App() {
  const [lojaId, setLojaId] = useState(null);
  const [modoComparacao, setModoComparacao] = useState(false);
  const [abaAtiva, setAbaAtiva] = useState('fila');

  // Hook com todos os dados e actions da loja
  const lojaHooks = useLoja(lojaId);
  const { dados, loading, erro } = lojaHooks;

  const config = lojaId ? LOJAS_CONFIG[lojaId] : null;

  // ── Tela de Comparação (sem lojaId) ──
  if (modoComparacao) {
    return <ComparacaoPage onVoltar={() => setModoComparacao(false)} />;
  }

  // ── Tela de Login ──
  if (!lojaId) {
    return (
      <Login
        onLogin={(id) => { setLojaId(id); setAbaAtiva('fila'); }}
        onComparacao={() => setModoComparacao(true)}
      />
    );
  }

  // ── Loading inicial ──
  if (loading) {
    return (
      <div style={styles.loading}>
        <div style={{ ...styles.loadingSpinner, borderTopColor: config?.cor }} />
        <p style={styles.loadingTxt}>Carregando {config?.nome}...</p>
      </div>
    );
  }

  // ── Erro de conexão ──
  if (erro) {
    return (
      <div style={styles.erro}>
        <p>⚠️ Erro de conexão com o Firebase</p>
        <small>{erro}</small>
        <br />
        <small>Verifique as configurações em <code>src/lib/firebase.js</code></small>
      </div>
    );
  }

  const renderPage = () => {
    switch (abaAtiva) {
      case 'fila':
        return <FilaPage lojaId={lojaId} dados={dados} hooks={lojaHooks} />;
      case 'dashboard':
        return <DashboardPage lojaId={lojaId} dados={dados} config={config} />;
      case 'atendimentos':
        return <GerenciarAtendimentosPage dados={dados} hooks={lojaHooks} config={config} />;
      case 'vendedoras':
        return <GerenciarVendedorasPage lojaId={lojaId} dados={dados} hooks={lojaHooks} />;
      default:
        return null;
    }
  };

  return (
    <div style={styles.app}>
      {/* ── HEADER ── */}
      <header style={{ ...styles.header, borderBottom: `3px solid ${config.cor}` }}>
        <div style={styles.headerLeft}>
          <div style={{ ...styles.headerDot, background: config.cor }} />
          <div>
            <h1 style={styles.headerTitle}>{config.nome}</h1>
            <p style={styles.headerSub}>Lista da Vez Inteligente</p>
          </div>
        </div>
        <div style={styles.headerRight}>
          {/* Indicador de atendimentos ativos */}
          {(dados?.atendimentosAtivos?.length || 0) > 0 && (
            <div style={{ ...styles.ativosBadge, background: config.corLight, color: config.cor }}>
              {dados.atendimentosAtivos.length} ativo{dados.atendimentosAtivos.length > 1 ? 's' : ''}
            </div>
          )}
          <button onClick={() => setLojaId(null)} style={styles.logoutBtn} title="Sair">
            <LogOut size={18} />
          </button>
        </div>
      </header>

      {/* ── CONTEÚDO ── */}
      <main style={styles.main}>
        {renderPage()}
      </main>

      {/* ── NAVEGAÇÃO INFERIOR ── */}
      <nav style={styles.nav}>
        {ABAS.map(aba => {
          const Icon = aba.icon;
          const ativo = abaAtiva === aba.id;
          return (
            <button
              key={aba.id}
              onClick={() => setAbaAtiva(aba.id)}
              style={{
                ...styles.navBtn,
                color: ativo ? config.cor : '#94a3b8'
              }}
            >
              <div style={{
                ...styles.navIconWrap,
                background: ativo ? config.corLight : 'transparent'
              }}>
                <Icon size={20} />
              </div>
              <span style={{
                ...styles.navLabel,
                fontWeight: ativo ? 700 : 400
              }}>
                {aba.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

const styles = {
  app: {
    minHeight: '100vh',
    background: '#f1f5f9',
    display: 'flex',
    flexDirection: 'column',
    maxWidth: '600px',
    margin: '0 auto',
    position: 'relative'
  },
  header: {
    background: '#fff',
    padding: '12px 16px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    position: 'sticky',
    top: 0,
    zIndex: 100,
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
  },
  headerLeft: { display: 'flex', alignItems: 'center', gap: '10px' },
  headerDot: { width: '12px', height: '12px', borderRadius: '50%', flexShrink: 0 },
  headerTitle: { fontSize: '17px', fontWeight: 800, color: '#0f172a', margin: 0 },
  headerSub: { fontSize: '11px', color: '#94a3b8', margin: '1px 0 0', fontWeight: 500 },
  headerRight: { display: 'flex', alignItems: 'center', gap: '8px' },
  ativosBadge: {
    fontSize: '12px', fontWeight: 700, padding: '4px 10px', borderRadius: '20px'
  },
  logoutBtn: {
    background: '#f1f5f9', border: 'none', borderRadius: '8px',
    padding: '8px', cursor: 'pointer', color: '#64748b',
    display: 'flex', alignItems: 'center', justifyContent: 'center'
  },
  main: {
    flex: 1,
    padding: '12px 14px',
    overflow: 'auto',
    paddingBottom: '80px'
  },
  nav: {
    position: 'fixed',
    bottom: 0,
    left: '50%',
    transform: 'translateX(-50%)',
    width: '100%',
    maxWidth: '600px',
    background: '#fff',
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    borderTop: '1px solid #e5e7eb',
    boxShadow: '0 -4px 16px rgba(0,0,0,0.08)',
    zIndex: 100,
    paddingBottom: 'env(safe-area-inset-bottom)'
  },
  navBtn: {
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    gap: '2px', padding: '10px 4px', background: 'none', border: 'none',
    cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s'
  },
  navIconWrap: {
    width: '36px', height: '28px', borderRadius: '8px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'background 0.15s'
  },
  navLabel: { fontSize: '10px', color: 'inherit' },
  loading: {
    minHeight: '100vh', display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center', gap: '16px', background: '#f1f5f9'
  },
  loadingSpinner: {
    width: '40px', height: '40px', borderRadius: '50%',
    border: '4px solid #e5e7eb', borderTopColor: '#2563eb',
    animation: 'spin 0.8s linear infinite'
  },
  loadingTxt: { color: '#64748b', fontWeight: 500, fontSize: '15px' },
  erro: {
    minHeight: '100vh', display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center', gap: '8px',
    padding: '24px', textAlign: 'center', color: '#dc2626', background: '#fef2f2'
  }
};
