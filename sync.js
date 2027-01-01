/* ═══════════════════════════════════════════════════════════════
   Sincronização entre aparelhos (celular, iPad, computador), via Supabase.

   Fala com a API REST por fetch puro, sem SDK e sem build step.
   Se config.js estiver vazio, tudo aqui fica desligado e o app
   continua funcionando só com os dados locais.
   ═══════════════════════════════════════════════════════════════ */

'use strict';

const Nuvem = (() => {

  const CFG = window.NUVEM_CONFIG || { url: '', chave: '' };
  const CHAVE_ESTADO = 'evolucao.nuvem';

  let estado = ler();

  function ler() {
    try {
      return Object.assign(
        { sessao: null, ultimoSync: null },
        JSON.parse(localStorage.getItem(CHAVE_ESTADO) || '{}')
      );
    } catch {
      return { sessao: null, ultimoSync: null };
    }
  }

  const gravar = () => localStorage.setItem(CHAVE_ESTADO, JSON.stringify(estado));

  const configurada = () => Boolean(CFG.url && CFG.chave);
  const logado = () => Boolean(estado.sessao?.access_token);

  // ── HTTP ────────────────────────────────────────────────────

  async function pedir(caminho, opcoes = {}, comToken = true) {
    if (!configurada()) throw new Error('Sincronização não configurada.');

    if (comToken && estado.sessao) await renovarSePreciso();

    const cabecalhos = {
      apikey: CFG.chave,
      'Content-Type': 'application/json',
      ...(opcoes.headers || {})
    };
    if (comToken && estado.sessao) {
      cabecalhos.Authorization = `Bearer ${estado.sessao.access_token}`;
    }

    let resposta;
    try {
      resposta = await fetch(CFG.url.replace(/\/+$/, '') + caminho, { ...opcoes, headers: cabecalhos });
    } catch {
      // fetch só rejeita assim quando não houve resposta nenhuma: sem rede ou endereço errado.
      throw new Error('Sem conexão. Verifique a internet e o endereço em config.js.');
    }

    if (!resposta.ok) {
      let detalhe = await resposta.text();
      try { detalhe = JSON.parse(detalhe).message || JSON.parse(detalhe).error_description || detalhe; } catch {}
      throw new Error(traduzirErro(detalhe, resposta.status));
    }

    return resposta.status === 204 ? null : resposta.json().catch(() => null);
  }

  function traduzirErro(msg, status) {
    const m = String(msg).toLowerCase();
    if (m.includes('invalid login')) return 'E-mail ou senha incorretos.';
    if (m.includes('already registered') || m.includes('already been registered')) return 'Esse e-mail já tem cadastro. Use "Entrar".';
    if (m.includes('password') && m.includes('6')) return 'A senha precisa ter pelo menos 6 caracteres.';
    if (m.includes('email') && m.includes('confirm')) return 'Confirme seu e-mail antes de entrar.';
    if (status === 401) return 'Sessão expirada. Entre de novo.';
    if (status === 0 || m.includes('failed to fetch')) return 'Sem internet.';
    return msg || 'Algo deu errado.';
  }

  // ── Conta de usuário ────────────────────────────────────────

  function guardarSessao(dados) {
    estado.sessao = {
      access_token: dados.access_token,
      refresh_token: dados.refresh_token,
      expira_em: Date.now() + (dados.expires_in || 3600) * 1000,
      usuario: dados.user?.email || ''
    };
    gravar();
  }

  async function cadastrar(email, senha) {
    const r = await pedir('/auth/v1/signup', {
      method: 'POST',
      body: JSON.stringify({ email: email.trim(), password: senha })
    }, false);

    // Se o projeto exigir confirmação por e-mail, não vem token.
    if (!r?.access_token) return { precisaConfirmar: true };
    guardarSessao(r);
    return { precisaConfirmar: false };
  }

  async function entrar(email, senha) {
    const r = await pedir('/auth/v1/token?grant_type=password', {
      method: 'POST',
      body: JSON.stringify({ email: email.trim(), password: senha })
    }, false);
    guardarSessao(r);
  }

  async function renovarSePreciso() {
    if (!estado.sessao) return;
    if (Date.now() < estado.sessao.expira_em - 60000) return;   // ainda vale por >1min

    try {
      const r = await pedir('/auth/v1/token?grant_type=refresh_token', {
        method: 'POST',
        body: JSON.stringify({ refresh_token: estado.sessao.refresh_token })
      }, false);
      guardarSessao(r);
    } catch {
      estado.sessao = null;      // força novo login
      gravar();
      throw new Error('Sessão expirada. Entre de novo.');
    }
  }

  function sair() {
    estado = { sessao: null, ultimoSync: null };
    gravar();
  }

  // ── Tradução entre o formato local e o do banco, por coleção ─

  const MAPAS = {
    evolucoes: {
      tabela: 'evolucoes',
      paraBanco: r => ({
        id: r.id, data: r.data, paciente: r.paciente || '',
        qpd: r.qpd || '', hda: r.hda || '', alergia: r.alergia || '',
        medicamentos: r.medicamentos || '', hpp: r.hpp || '', hist_familiar: r.histFamiliar || '',
        exame_acv: r.exameAcv || '', exame_ar: r.exameAr || '', exame_abd: r.exameAbd || '', exame_ext: r.exameExt || '',
        hd: r.hd || '', conduta: r.conduta || '', prescricao: r.prescricao || [],
        do_plaud: !!r.doPlaud, desenho: r.desenho || null, removido: !!r.removido
      }),
      doBanco: r => ({
        id: r.id, data: r.data, paciente: r.paciente,
        qpd: r.qpd, hda: r.hda, alergia: r.alergia,
        medicamentos: r.medicamentos, hpp: r.hpp, histFamiliar: r.hist_familiar,
        exameAcv: r.exame_acv, exameAr: r.exame_ar, exameAbd: r.exame_abd, exameExt: r.exame_ext,
        hd: r.hd, conduta: r.conduta, prescricao: r.prescricao || [],
        doPlaud: r.do_plaud, desenho: r.desenho, removido: r.removido, atualizadoEm: r.atualizado_em
      })
    },
    notasEstudo: {
      tabela: 'notas_estudo',
      paraBanco: r => ({
        id: r.id, data: r.data, titulo: r.titulo || '', texto: r.texto || '',
        imagens: r.imagens || [], desenho: r.desenho || null, removido: !!r.removido
      }),
      doBanco: r => ({
        id: r.id, data: r.data, titulo: r.titulo, texto: r.texto,
        imagens: r.imagens || [], desenho: r.desenho, removido: r.removido, atualizadoEm: r.atualizado_em
      })
    }
  };

  // ── Sincronização ───────────────────────────────────────────

  /**
   * Envia o que mudou aqui e traz o que mudou lá, para cada coleção.
   * Conflito resolve por "quem escreveu por último vence", comparando atualizadoEm.
   * Devolve true se algo chegou de fora (a tela precisa se redesenhar).
   */
  async function sincronizar(db, salvarLocal) {
    if (!configurada() || !logado()) return false;

    const desde = estado.ultimoSync;
    const marcaDoCiclo = new Date().toISOString();
    let mudou = false;

    for (const [chave, mapa] of Object.entries(MAPAS)) {
      const locais = db[chave] || [];

      // ── Enviar o que mudou desde o último sync, inclusive o que foi apagado ──
      const lapides = (db.removidos || [])
        .filter(r => r.colecao === chave && (!desde || r.atualizadoEm > desde))
        .map(r => r.registro);

      const pendentes = [
        ...locais.filter(x => !desde || !x.atualizadoEm || x.atualizadoEm > desde),
        ...lapides
      ];

      if (pendentes.length) {
        await pedir(`/rest/v1/${mapa.tabela}`, {
          method: 'POST',
          headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
          body: JSON.stringify(pendentes.map(mapa.paraBanco))
        });
      }

      // ── Trazer o que mudou do outro lado ──
      const filtro = desde ? `&atualizado_em=gt.${encodeURIComponent(desde)}` : '';
      const remotos = await pedir(`/rest/v1/${mapa.tabela}?select=*${filtro}&order=atualizado_em.asc`) || [];

      const porId = new Map(locais.map(x => [x.id, x]));
      for (const bruto of remotos) {
        const vindo = mapa.doBanco(bruto);
        const aqui = porId.get(vindo.id);

        if (!aqui) {
          if (!vindo.removido) { locais.push(vindo); mudou = true; }
        } else if (!aqui.atualizadoEm || vindo.atualizadoEm > aqui.atualizadoEm) {
          Object.assign(aqui, vindo);
          mudou = true;
        }
      }

      // Some da tela o que foi apagado no outro aparelho.
      db[chave] = locais.filter(x => !x.removido);
    }

    // Lápides já sincronizadas não precisam mais ocupar espaço.
    if (db.removidos?.length) {
      const limite = new Date(Date.now() - 90 * 86400000).toISOString();
      db.removidos = db.removidos.filter(r => r.atualizadoEm > limite);
    }

    estado.ultimoSync = marcaDoCiclo;
    gravar();
    salvarLocal();          // grava também a limpeza das lápides
    return mudou;
  }

  return {
    configurada, logado,
    get email() { return estado.sessao?.usuario || ''; },
    cadastrar, entrar, sair,
    sincronizar
  };
})();
