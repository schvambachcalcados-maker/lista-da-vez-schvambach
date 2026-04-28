// src/lib/constants.js
// ============================================================
// CONSTANTES GLOBAIS DO SISTEMA
// ============================================================

export const LOJAS_CONFIG = {
  BR: {
    id: 'BR',
    firestoreId: 'loja_br',
    nome: 'Loja BR',
    senha: '1020BR',
    cor: '#2563eb',
    corLight: '#dbeafe',
    vendedoras: ['Alessandra', 'Carol', 'Kenia', 'Vanessa', 'Gisa']
  },
  AW: {
    id: 'AW',
    firestoreId: 'loja_aw',
    nome: 'Loja AW',
    senha: '1020AW',
    cor: '#7c3aed',
    corLight: '#ede9fe',
    vendedoras: ['Camila Waltrick', 'Maiza', 'Nicoly', 'Cami']
  },
  UR: {
    id: 'UR',
    firestoreId: 'loja_ur',
    nome: 'Loja UR',
    senha: '1020UR',
    cor: '#059669',
    corLight: '#d1fae5',
    vendedoras: ['Jozi', 'Luiza', 'Suelen']
  }
};

export const SENHA_COMPARACAO = '1020eliana';

export const MOTIVOS_PERDA = [
  'Não encontrou numeração',
  'Não encontrou modelo desejado',
  'Preço',
  'Só estava pesquisando',
  'Indecisão',
  'Preferiu outra loja',
  'Atendimento',
  'Condicional',
  'Outro'
];

export const FILTROS_DATA = [
  { label: 'Hoje', value: 'hoje' },
  { label: 'Ontem', value: 'ontem' },
  { label: 'Últimos 7 dias', value: '7dias' },
  { label: 'Personalizado', value: 'personalizado' }
];
