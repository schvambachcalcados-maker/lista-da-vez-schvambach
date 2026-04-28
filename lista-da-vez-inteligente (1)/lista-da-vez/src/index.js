// src/index.js
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Estilos globais e animações
const globalStyles = document.createElement('style');
globalStyles.textContent = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
    background: #f1f5f9;
    -webkit-font-smoothing: antialiased;
  }
  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
  @keyframes slideUp {
    from { transform: translateY(100%); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
  }
  input, select, button { font-family: inherit; }
  input:focus, select:focus { border-color: #2563eb !important; }
`;
document.head.appendChild(globalStyles);

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<React.StrictMode><App /></React.StrictMode>);
