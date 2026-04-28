// src/hooks/useLoja.js
// ============================================================
// HOOK PRINCIPAL - DADOS DA LOJA EM TEMPO REAL
// Usa onSnapshot para sincronização em múltiplos dispositivos
// ============================================================

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  doc, onSnapshot, updateDoc, arrayUnion, arrayRemove,
  setDoc, getDoc, Timestamp
} from 'firebase/firestore';
import { db, LOJA_IDS } from '../lib/firebase';
import { gerarId } from '../utils';

export function useLoja(lojaId) {
  const [dados, setDados] = useState(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState(null);
  // Ref para evitar múltiplos cliques simultâneos
  const processando = useRef(false);

  const docRef = lojaId ? doc(db, 'lojas', LOJA_IDS[lojaId]) : null;

  // ── Inicializa documento da loja se não existir ──
  useEffect(() => {
    if (!docRef) return;

    const inicializar = async () => {
      try {
        const snap = await getDoc(docRef);
        if (!snap.exists()) {
          await setDoc(docRef, {
            fila: [],
            atendimentos: [],
            atendimentosAtivos: [],
            vendedoras: []
          });
        }
      } catch (e) {
        console.error('Erro ao inicializar loja:', e);
      }
    };

    inicializar();
  }, [lojaId]);

  // ── Listener em tempo real (onSnapshot) ──
  useEffect(() => {
    if (!docRef) return;

    setLoading(true);
    const unsub = onSnapshot(
      docRef,
      (snap) => {
        if (snap.exists()) {
          setDados(snap.data());
        } else {
          setDados({ fila: [], atendimentos: [], atendimentosAtivos: [], vendedoras: [] });
        }
        setLoading(false);
      },
      (err) => {
        console.error('Erro no onSnapshot:', err);
        setErro(err.message);
        setLoading(false);
      }
    );

    return () => unsub();
  }, [lojaId]);

  // ── FILA: Chamar próxima vendedora ──
  const chamarProximo = useCallback(async () => {
    if (!docRef || !dados?.fila?.length || processando.current) return;
    processando.current = true;
    try {
      const fila = [...(dados.fila || [])];
      const proxima = fila.shift();
      const atendimento = {
        id: gerarId(),
        vendedora: proxima,
        vendedoraNome: proxima?.nome || proxima,
        inicio: Timestamp.now(),
        fim: null,
        tevevenda: null,
        valor: null,
        qtdPecas: null,
        tipoCliente: null,
        motivo: null,
        manual: false,
        status: 'ativo'
      };
      // Coloca na fila de volta (rotação)
      fila.push(proxima);

      await updateDoc(docRef, {
        fila: fila,
        atendimentosAtivos: arrayUnion(atendimento)
      });
    } catch (e) {
      console.error('Erro ao chamar próximo:', e);
    } finally {
      setTimeout(() => { processando.current = false; }, 600);
    }
  }, [docRef, dados]);

  // ── ATENDIMENTO MANUAL: iniciar fora da fila ──
  const iniciarAtendimentoManual = useCallback(async (vendedora) => {
    if (!docRef || !vendedora || processando.current) return;
    processando.current = true;
    try {
      const atendimento = {
        id: gerarId(),
        vendedora: vendedora,
        vendedoraNome: vendedora?.nome || vendedora,
        inicio: Timestamp.now(),
        fim: null,
        tevevenda: null,
        valor: null,
        qtdPecas: null,
        tipoCliente: null,
        motivo: null,
        manual: true,
        status: 'ativo'
      };
      await updateDoc(docRef, {
        atendimentosAtivos: arrayUnion(atendimento)
      });
    } catch (e) {
      console.error('Erro ao iniciar atendimento manual:', e);
    } finally {
      setTimeout(() => { processando.current = false; }, 600);
    }
  }, [docRef]);

  // ── FINALIZAR ATENDIMENTO: registra resultado ──
  const finalizarAtendimento = useCallback(async (atendimentoId, resultado) => {
    if (!docRef || !dados || processando.current) return;
    processando.current = true;
    try {
      const ativo = (dados.atendimentosAtivos || []).find(a => a.id === atendimentoId);
      if (!ativo) return;

      const finalizado = {
        ...ativo,
        ...resultado,
        fim: Timestamp.now(),
        dataHora: Timestamp.now(),
        status: 'finalizado'
      };

      const novosAtivos = (dados.atendimentosAtivos || []).filter(a => a.id !== atendimentoId);

      await updateDoc(docRef, {
        atendimentosAtivos: novosAtivos,
        atendimentos: arrayUnion(finalizado)
      });
    } catch (e) {
      console.error('Erro ao finalizar atendimento:', e);
    } finally {
      setTimeout(() => { processando.current = false; }, 600);
    }
  }, [docRef, dados]);

  // ── GERENCIAR FILA: adicionar vendedora à fila ──
  const adicionarNaFila = useCallback(async (vendedora) => {
    if (!docRef) return;
    try {
      // Verifica se já está na fila
      const jaEstaFila = (dados?.fila || []).some(v => v.nome === vendedora.nome);
      if (jaEstaFila) return;
      await updateDoc(docRef, { fila: arrayUnion(vendedora) });
    } catch (e) {
      console.error('Erro ao adicionar na fila:', e);
    }
  }, [docRef, dados]);

  const removerDaFila = useCallback(async (vendedora) => {
    if (!docRef) return;
    try {
      const novaFila = (dados?.fila || []).filter(v => v.nome !== vendedora.nome);
      await updateDoc(docRef, { fila: novaFila });
    } catch (e) {
      console.error('Erro ao remover da fila:', e);
    }
  }, [docRef, dados]);

  // ── GERENCIAR VENDEDORAS ──
  const adicionarVendedora = useCallback(async (nome) => {
    if (!docRef || !nome?.trim()) return;
    try {
      const vendedora = { nome: nome.trim(), pausada: false, id: gerarId() };
      await updateDoc(docRef, { vendedoras: arrayUnion(vendedora) });
    } catch (e) {
      console.error('Erro ao adicionar vendedora:', e);
    }
  }, [docRef]);

  const removerVendedora = useCallback(async (vendedora) => {
    if (!docRef) return;
    try {
      await updateDoc(docRef, { vendedoras: arrayRemove(vendedora) });
    } catch (e) {
      console.error('Erro ao remover vendedora:', e);
    }
  }, [docRef]);

  const pausarVendedora = useCallback(async (vendedora) => {
    if (!docRef || !dados) return;
    try {
      const novas = (dados.vendedoras || []).map(v =>
        v.id === vendedora.id ? { ...v, pausada: !v.pausada } : v
      );
      await updateDoc(docRef, { vendedoras: novas });
    } catch (e) {
      console.error('Erro ao pausar vendedora:', e);
    }
  }, [docRef, dados]);

  // ── EDITAR ATENDIMENTO FINALIZADO ──
  const editarAtendimento = useCallback(async (atendimentoId, dadosNovos) => {
    if (!docRef || !dados) return;
    try {
      const atualizados = (dados.atendimentos || []).map(a =>
        a.id === atendimentoId ? { ...a, ...dadosNovos } : a
      );
      await updateDoc(docRef, { atendimentos: atualizados });
    } catch (e) {
      console.error('Erro ao editar atendimento:', e);
    }
  }, [docRef, dados]);

  // ── EXCLUIR ATENDIMENTO ──
  const excluirAtendimento = useCallback(async (atendimentoId) => {
    if (!docRef || !dados) return;
    try {
      const filtrados = (dados.atendimentos || []).filter(a => a.id !== atendimentoId);
      await updateDoc(docRef, { atendimentos: filtrados });
    } catch (e) {
      console.error('Erro ao excluir atendimento:', e);
    }
  }, [docRef, dados]);

  return {
    dados,
    loading,
    erro,
    chamarProximo,
    iniciarAtendimentoManual,
    finalizarAtendimento,
    adicionarNaFila,
    removerDaFila,
    adicionarVendedora,
    removerVendedora,
    pausarVendedora,
    editarAtendimento,
    excluirAtendimento
  };
}
