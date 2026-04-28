// src/lib/firebase.js
// ============================================================
// CONFIGURAÇÃO DO FIREBASE
// Substitua os valores abaixo pelas credenciais do seu projeto
// Firebase Console > Project Settings > Web App
// ============================================================

import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBT-JeDFZQpKhkrkzHJOyXgUsl29gHw-Vw",
  authDomain: "lista-da-vez-schvambach.firebaseapp.com",
  projectId: "lista-da-vez-schvambach",
  storageBucket: "lista-da-vez-schvambach.firebasestorage.app",
  messagingSenderId: "328976110598",
  appId: "1:328976110598:web:0fdaeffabef73ad8f85f87"
};

// Inicializa o Firebase
const app = initializeApp(firebaseConfig);

// Exporta instância do Firestore
export const db = getFirestore(app);

// IDs das lojas no Firestore
export const LOJA_IDS = {
  BR: 'loja_br',
  AW: 'loja_aw',
  UR: 'loja_ur'
};
