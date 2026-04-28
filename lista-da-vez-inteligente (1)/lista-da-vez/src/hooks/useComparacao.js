// src/hooks/useComparacao.js
// ============================================================
// HOOK PARA COMPARAÇÃO ENTRE LOJAS
// Carrega dados das 3 lojas em paralelo
// ============================================================

import { useState, useEffect } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { LOJAS_CONFIG } from '../lib/constants';

export function useComparacao() {
  const [dadosLojas, setDadosLojas] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubs = [];
    const estado = {};
    let count = 0;
    const total = Object.keys(LOJAS_CONFIG).length;

    Object.values(LOJAS_CONFIG).forEach(loja => {
      const ref = doc(db, 'lojas', loja.firestoreId);
      const unsub = onSnapshot(ref, (snap) => {
        estado[loja.id] = snap.exists()
          ? { ...snap.data(), config: loja }
          : { atendimentos: [], config: loja };
        count++;
        if (count >= total) setLoading(false);
        setDadosLojas({ ...estado });
      }, (err) => {
        console.error(`Erro ao carregar loja ${loja.id}:`, err);
        estado[loja.id] = { atendimentos: [], config: loja };
        setDadosLojas({ ...estado });
        setLoading(false);
      });
      unsubs.push(unsub);
    });

    return () => unsubs.forEach(u => u());
  }, []);

  return { dadosLojas, loading };
}
