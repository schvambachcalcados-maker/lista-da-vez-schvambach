# 🛍️ Lista da Vez Inteligente

Sistema completo de gestão de atendimento para lojas físicas com múltiplas unidades.

---

## 🚀 Setup em 5 Passos

### 1. Criar projeto no Firebase

1. Acesse [console.firebase.google.com](https://console.firebase.google.com)
2. Clique em **"Adicionar projeto"**
3. Nomeie (ex: `lista-da-vez`) e confirme
4. Vá em **Firestore Database** → **Criar banco de dados**
5. Escolha **modo de produção** e selecione a região `southamerica-east1` (São Paulo)

### 2. Registrar o app Web

1. No Firebase Console, clique em **"<>"** (Web)
2. Nomeie o app e clique em **"Registrar app"**
3. Copie o objeto `firebaseConfig`

### 3. Configurar credenciais

Abra o arquivo `src/lib/firebase.js` e substitua:

```js
const firebaseConfig = {
  apiKey: "SUA_API_KEY_AQUI",
  authDomain: "seu-projeto.firebaseapp.com",
  projectId: "seu-project-id",
  storageBucket: "seu-projeto.appspot.com",
  messagingSenderId: "000000000000",
  appId: "1:000000000000:web:xxxxxxxxxxxxxxxx"
};
```

### 4. Configurar regras do Firestore

No Firebase Console → **Firestore → Rules**, cole:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /lojas/{lojaId} {
      allow read, write: if true;
    }
  }
}
```

### 5. Instalar e rodar

```bash
npm install
npm start
```

---

## 📦 Deploy no Vercel

```bash
npm install -g vercel
vercel --prod
```

O arquivo `vercel.json` já está configurado.

---

## 🔐 Senhas de Acesso

| Loja | Senha |
|------|-------|
| Loja BR | `1020BR` |
| Loja AW | `1020AW` |
| Loja UR | `1020UR` |
| Comparação (gerência) | `1020eliana` |

---

## 👩‍💼 Vendedoras por Loja

**Loja BR:** Alessandra, Carol, Kenia, Vanessa, Gisa  
**Loja AW:** Camila Waltrick, Maiza, Nicoly, Cami  
**Loja UR:** Jozi, Luiza, Suelen

---

## 🗂️ Estrutura do Projeto

```
src/
├── lib/
│   ├── firebase.js       # Configuração Firebase + IDs
│   └── constants.js      # Lojas, senhas, motivos de perda
├── hooks/
│   ├── useLoja.js        # Hook principal (onSnapshot + CRUD)
│   └── useComparacao.js  # Hook multi-loja para comparação
├── utils/
│   └── index.js          # Filtros de data, métricas, CSV, formatação
├── pages/
│   ├── Login.jsx                    # Tela de login
│   ├── FilaPage.jsx                 # Lista da vez + atendimentos ativos
│   ├── DashboardPage.jsx            # Métricas e gráficos
│   ├── GerenciarAtendimentosPage.jsx # Listar/editar/excluir
│   ├── GerenciarVendedorasPage.jsx  # Gerenciar equipe e fila
│   └── ComparacaoPage.jsx           # Comparação multi-loja
├── components/
│   └── ModalAtendimento.jsx         # Modal de registro
├── App.jsx                          # Roteamento e navegação
└── index.js                         # Entry point
```

---

## 🔥 Estrutura no Firestore

```
lojas/
  loja_br/
    fila: []            # Ordem atual de atendimento
    atendimentosAtivos: []  # Em andamento agora
    atendimentos: []    # Histórico completo
    vendedoras: []      # Vendedoras adicionadas via sistema
  loja_aw/ ...
  loja_ur/ ...
```

---

## ✨ Funcionalidades

- ✅ Multi-loja independente (BR, AW, UR)
- ✅ Lista da vez com rotação automática
- ✅ Múltiplos atendimentos simultâneos
- ✅ Atendimento manual (fora da fila)
- ✅ Registro de venda/não-venda com detalhes
- ✅ Dashboard com métricas e ranking
- ✅ Filtro de data (hoje, ontem, 7 dias, personalizado)
- ✅ Gerenciar atendimentos (editar/excluir)
- ✅ Gerenciar equipe (adicionar/pausar/remover)
- ✅ Comparação entre lojas (senha gerência)
- ✅ Exportação CSV
- ✅ Tempo real via Firebase onSnapshot
- ✅ Responsivo para celular
- ✅ Proteção contra cliques duplos (debounce)
- ✅ Loading states em todas as operações
- ✅ Tratamento de erros com optional chaining (v?.nome)
