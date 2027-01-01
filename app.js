'use strict';

(() => {

  // ── Modelo de dados ──────────────────────────────────────────

  const CAMPOS_TEXTO = [
    'paciente', 'qpd', 'hda', 'alergia', 'medicamentos', 'hpp', 'histFamiliar',
    'exameAcv', 'exameAr', 'exameAbd', 'exameExt', 'hd', 'conduta'
  ];

  const EXAME_PADRAO = {
    exameAcv: 'BRNF em 2T, ausência de sopros.',
    exameAr: 'MV presentes em AHT, ausência de RA.',
    exameAbd: 'Plano, flácido, ausência de massas ou VMG. RHA+.',
    exameExt: 'Bem perfundidas, quentes, ausência de edema. TEC<3s.'
  };

  // Modelos de prescrição por doença de base.
  // Cada doença tem estágios/tipos; cada estágio/tipo é uma lista de medicamentos
  // (combinação única) OU um objeto com variantes nomeadas (ex: "BRA + BCC", "Mono").
  const MODELOS_PRESCRICAO = {
    'HAS': {
      'HAS estágio I': {
        'BRA + BCC': [
          { nome: 'Losartana', concentracao: '50mg', posologia: 'VO, 01 comprimido pela manhã — uso contínuo' },
          { nome: 'Anlodipino', concentracao: '5mg', posologia: 'VO, 01 comprimido à noite — uso contínuo' }
        ],
        'IECA + BCC': [
          { nome: 'Bhena', concentracao: '5mg', posologia: 'VO, 01 comprimido pela manhã — uso contínuo' },
          { nome: 'Anlodipino', concentracao: '5mg', posologia: 'VO, 01 comprimido à noite — uso contínuo' }
        ],
        'IECA + Tiazídico': [
          { nome: 'Bhena', concentracao: '5mg', posologia: 'VO, 01 comprimido à noite — uso contínuo' },
          { nome: 'Clortalidona', concentracao: '12,5mg', posologia: 'VO, 01 comprimido pela manhã — uso contínuo' }
        ],
        'BRA + Tiazídico': [
          { nome: 'Losartana', concentracao: '50mg', posologia: 'VO, 01 comprimido à noite — uso contínuo' },
          { nome: 'Clortalidona', concentracao: '12,5mg', posologia: 'VO, 01 comprimido pela manhã — uso contínuo' }
        ],
        'Monoterapia (Press Plus)': [
          { nome: 'Press Plus', concentracao: '10+2,5mg', posologia: 'VO, 01 comprimido pela manhã — uso contínuo' }
        ],
        'Monoterapia (Venzer HCT)': [
          { nome: 'Venzer HCT', concentracao: '8+12,5mg', posologia: 'VO, 01 comprimido pela manhã — uso contínuo' }
        ],
        'Monoterapia (Benicar HCT)': [
          { nome: 'Benicar HCT', concentracao: '20+5mg', posologia: 'VO, 01 comprimido pela manhã — uso contínuo' }
        ]
      },
      'HAS estágio II': {
        'BRA + BCC': [
          { nome: 'Losartana', concentracao: '50mg', posologia: 'VO, 01 comprimido de 12/12h — uso contínuo' },
          { nome: 'Anlodipino', concentracao: '10mg', posologia: 'VO, 01 comprimido à tarde — uso contínuo' }
        ],
        'IECA + BCC': [
          { nome: 'Bhena', concentracao: '10mg', posologia: 'VO, 01 comprimido pela manhã — uso contínuo' },
          { nome: 'Anlodipino', concentracao: '10mg', posologia: 'VO, 01 comprimido à noite — uso contínuo' }
        ],
        'IECA + Tiazídico': [
          { nome: 'Bhena', concentracao: '10mg', posologia: 'VO, 01 comprimido à noite — uso contínuo' },
          { nome: 'Clortalidona', concentracao: '25mg', posologia: 'VO, 01 comprimido pela manhã — uso contínuo' }
        ],
        'BRA + Tiazídico': [
          { nome: 'Losartana', concentracao: '50mg', posologia: 'VO, 01 comprimido de 12/12h — uso contínuo' },
          { nome: 'Clortalidona', concentracao: '25mg', posologia: 'VO, 01 comprimido pela manhã — uso contínuo' }
        ],
        'Monoterapia (Press Plus)': [
          { nome: 'Press Plus', concentracao: '20+5mg', posologia: 'VO, 01 comprimido pela manhã — uso contínuo' }
        ],
        'Monoterapia (Venzer HCT)': [
          { nome: 'Venzer HCT', concentracao: '16+12,5mg', posologia: 'VO, 01 comprimido pela manhã — uso contínuo' }
        ],
        'Monoterapia (Benicar HCT)': [
          { nome: 'Benicar HCT', concentracao: '40+5mg', posologia: 'VO, 01 comprimido pela manhã — uso contínuo' }
        ]
      },
      'HAS estágio III': {
        'BRA + BCC + Tiazídico': [
          { nome: 'Losartana', concentracao: '50mg', posologia: 'VO, 01 comprimido de 12/12h — uso contínuo' },
          { nome: 'Anlodipino', concentracao: '10mg', posologia: 'VO, 01 comprimido à tarde — uso contínuo' },
          { nome: 'Hidroclorotiazida', concentracao: '25mg', posologia: 'VO, 01 comprimido pela manhã — uso contínuo' }
        ],
        'IECA + BCC + Tiazídico': [
          { nome: 'Bhena', concentracao: '10mg', posologia: 'VO, 01 comprimido pela manhã — uso contínuo' },
          { nome: 'Anlodipino', concentracao: '10mg', posologia: 'VO, 01 comprimido à noite — uso contínuo' },
          { nome: 'Clortalidona', concentracao: '25mg', posologia: 'VO, 01 comprimido pela manhã — uso contínuo' }
        ],
        'IECA + Tiazídico + BCC': [
          { nome: 'Bhena', concentracao: '10mg', posologia: 'VO, 01 comprimido à noite — uso contínuo' },
          { nome: 'Clortalidona', concentracao: '25mg', posologia: 'VO, 01 comprimido pela manhã — uso contínuo' },
          { nome: 'Novanlo', concentracao: '5mg', posologia: 'VO, 01 comprimido à tarde — uso contínuo' }
        ],
        'BRA + Tiazídico + BCC': [
          { nome: 'Losartana', concentracao: '50mg', posologia: 'VO, 01 comprimido de 12/12h — uso contínuo' },
          { nome: 'Clortalidona', concentracao: '25mg', posologia: 'VO, 01 comprimido pela manhã — uso contínuo' },
          { nome: 'Levanlodipino', concentracao: '5mg', posologia: 'VO, 01 comprimido à tarde — uso contínuo' }
        ],
        'Monoterapia (Exforge HCT)': [
          { nome: 'Exforge HCT', concentracao: '320+10+25mg', posologia: 'VO, 01 comprimido pela manhã — uso contínuo' }
        ],
        'Monoterapia (Triplixam)': [
          { nome: 'Triplixam', concentracao: '10+2,5+10mg', posologia: 'VO, 01 comprimido pela manhã — uso contínuo' }
        ],
        'Monoterapia (Benicar Triplo)': [
          { nome: 'Benicar Triplo', concentracao: '40+10+25mg', posologia: 'VO, 01 comprimido pela manhã — uso contínuo' }
        ]
      },
      'HAS resistente': {
        'Politerapia + Espironolactona': [
          { nome: 'Losartana', concentracao: '50mg', posologia: 'VO, 01 comprimido de 12/12h — uso contínuo' },
          { nome: 'Anlodipino', concentracao: '10mg', posologia: 'VO, 01 comprimido à tarde — uso contínuo' },
          { nome: 'Hidroclorotiazida', concentracao: '25mg', posologia: 'VO, 01 comprimido pela manhã — uso contínuo' },
          { nome: 'Espironolactona', concentracao: '25mg', posologia: 'VO, 01 comprimido à tarde — uso contínuo' }
        ],
        'Politerapia + Clonidina': [
          { nome: 'Losartana', concentracao: '50mg', posologia: 'VO, 01 comprimido de 12/12h — uso contínuo' },
          { nome: 'Anlodipino', concentracao: '10mg', posologia: 'VO, 01 comprimido à tarde — uso contínuo' },
          { nome: 'Hidroclorotiazida', concentracao: '25mg', posologia: 'VO, 01 comprimido pela manhã — uso contínuo' },
          { nome: 'Clonidina', concentracao: '0,100mg', posologia: 'VO, 01 comprimido de 8/8h — uso contínuo' }
        ],
        'Monoterapia + Espironolactona': [
          { nome: 'Benicar Triplo', concentracao: '40+10+25mg', posologia: 'VO, 01 comprimido pela manhã — uso contínuo' },
          { nome: 'Espironolactona', concentracao: '25mg', posologia: 'VO, 01 comprimido à tarde — uso contínuo' }
        ]
      }
    },
    'Fibrilação atrial': {
      'Controle de frequência': [
        { nome: 'Selozok', concentracao: '25mg', posologia: 'VO, 01 comprimido por dia — uso contínuo' },
        { nome: 'Apixabana', concentracao: '5mg', posologia: 'VO, 01 comprimido de 12/12h — uso contínuo' }
      ],
      'Controle de ritmo (Amiodarona)': [
        { nome: 'Selozok', concentracao: '25mg', posologia: 'VO, 01 comprimido por dia — uso contínuo' },
        { nome: 'Amiodarona', concentracao: '200mg', posologia: 'VO, 01 comprimido por dia — uso contínuo' },
        { nome: 'Apixabana', concentracao: '5mg', posologia: 'VO, 01 comprimido de 12/12h — uso contínuo' }
      ],
      'Controle de ritmo (Propafenona)': [
        { nome: 'Propafenona', concentracao: '150mg', posologia: 'VO, 01 comprimido de 12/12h — uso contínuo' },
        { nome: 'Apixabana', concentracao: '5mg', posologia: 'VO, 01 comprimido de 12/12h — uso contínuo' }
      ],
      'Controle de ritmo (Sotalol)': [
        { nome: 'Sotalol', concentracao: '160mg', posologia: 'VO, meio comprimido de 12/12h — uso contínuo' },
        { nome: 'Apixabana', concentracao: '5mg', posologia: 'VO, 01 comprimido de 12/12h — uso contínuo' }
      ]
    },
    'Insuficiência cardíaca': {
      'Fração de ejeção reduzida': {
        'Terapia quádrupla (Entresto)': [
          { nome: 'Entresto', concentracao: '50mg', posologia: 'VO, 01 comprimido de 12/12h — uso contínuo' },
          { nome: 'Bisoprolol', concentracao: '2,5mg', posologia: 'VO, 01 comprimido por dia — uso contínuo' },
          { nome: 'Espironolactona', concentracao: '25mg', posologia: 'VO, 01 comprimido às 14h — uso contínuo' },
          { nome: 'Forxiga', concentracao: '10mg', posologia: 'VO, 01 comprimido pela manhã — uso contínuo' }
        ],
        'Terapia quádrupla (IECA)': [
          { nome: 'Enalapril', concentracao: '10mg', posologia: 'VO, 01 comprimido de 12/12h — uso contínuo' },
          { nome: 'Bisoprolol', concentracao: '2,5mg', posologia: 'VO, 01 comprimido por dia — uso contínuo' },
          { nome: 'Espironolactona', concentracao: '25mg', posologia: 'VO, 01 comprimido às 14h — uso contínuo' },
          { nome: 'Forxiga', concentracao: '10mg', posologia: 'VO, 01 comprimido pela manhã — uso contínuo' }
        ],
        'Terapia quádrupla (BRA)': [
          { nome: 'Losartana', concentracao: '50mg', posologia: 'VO, 01 comprimido de 12/12h — uso contínuo' },
          { nome: 'Bisoprolol', concentracao: '2,5mg', posologia: 'VO, 01 comprimido por dia — uso contínuo' },
          { nome: 'Espironolactona', concentracao: '25mg', posologia: 'VO, 01 comprimido às 14h — uso contínuo' },
          { nome: 'Forxiga', concentracao: '10mg', posologia: 'VO, 01 comprimido pela manhã — uso contínuo' }
        ]
      },
      'Fração de ejeção preservada': [
        { nome: 'Valsartana', concentracao: '80mg', posologia: 'VO, 01 comprimido de 12/12h — uso contínuo' },
        { nome: 'Finerenona', concentracao: '10mg', posologia: 'VO, 01 comprimido às 14h — uso contínuo' },
        { nome: 'Forxiga', concentracao: '10mg', posologia: 'VO, 01 comprimido pela manhã — uso contínuo' }
      ]
    },
    'DAC': {
      'Padrão': [
        { nome: 'AAS', concentracao: '100mg', posologia: 'VO, 01 comprimido às 12h — uso contínuo' },
        { nome: 'Rosuvastatina', concentracao: '20mg', posologia: 'VO, 01 comprimido às 20h — uso contínuo' },
        { nome: 'Bhena', concentracao: '5mg', posologia: 'VO, 01 comprimido pela manhã — uso contínuo' }
      ]
    },
    'IAM': {
      'Padrão': [
        { nome: 'AAS', concentracao: '100mg', posologia: 'VO, 01 comprimido às 12h — uso contínuo' },
        { nome: 'Rosuvastatina', concentracao: '20mg', posologia: 'VO, 01 comprimido às 20h — uso contínuo' },
        { nome: 'Bhena', concentracao: '5mg', posologia: 'VO, 01 comprimido pela manhã — uso contínuo' },
        { nome: 'Ticagrelor', concentracao: '90mg', posologia: 'VO, 01 comprimido de 12/12h — uso contínuo' },
        { nome: 'Selozok', concentracao: '25mg', posologia: 'VO, 01 comprimido por dia — uso contínuo' }
      ]
    }
  };

  const CHAVE_DB = 'evolucao.db';
  let db = carregarDB();
  let canvasApi = null;

  function carregarDB() {
    try {
      const salvo = JSON.parse(localStorage.getItem(CHAVE_DB) || '{}');
      return { evolucoes: salvo.evolucoes || [], notasEstudo: salvo.notasEstudo || [], removidos: salvo.removidos || [] };
    } catch {
      return { evolucoes: [], notasEstudo: [], removidos: [] };
    }
  }

  function salvarDB() {
    try {
      localStorage.setItem(CHAVE_DB, JSON.stringify(db));
      return true;
    } catch {
      return false;
    }
  }

  function gerarId() {
    return (window.crypto?.randomUUID) ? crypto.randomUUID() : 'e-' + Date.now() + '-' + Math.random().toString(36).slice(2, 9);
  }

  // ── Utilidades ───────────────────────────────────────────────

  const MARCAS_DIACRITICAS = new RegExp('[' + String.fromCharCode(0x300) + '-' + String.fromCharCode(0x36f) + ']', 'g');
  function normalizar(s) {
    return String(s ?? '').normalize('NFD').replace(MARCAS_DIACRITICAS, '').toLowerCase();
  }

  function escaparHtml(s) {
    return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function valor(id) {
    return document.getElementById(id).value;
  }

  function saudacaoPorHora() {
    const h = new Date().getHours();
    if (h < 12) return 'Bom dia';
    if (h < 18) return 'Boa tarde';
    return 'Boa noite';
  }

  function rotuloData(dataISO) {
    const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    const d = new Date(dataISO + 'T00:00:00');
    const diffDias = Math.round((hoje - d) / 86400000);
    if (diffDias === 0) return 'Hoje';
    if (diffDias === 1) return 'Ontem';
    const opcoes = { weekday: 'long', day: 'numeric', month: 'long' };
    if (d.getFullYear() !== hoje.getFullYear()) opcoes.year = 'numeric';
    return d.toLocaleDateString('pt-BR', opcoes);
  }

  function formatarDataLonga(dataISO) {
    if (!dataISO) return '';
    const d = new Date(dataISO + 'T00:00:00');
    return d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  let toastTimer = null;
  function toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.remove('oculto');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('oculto'), 2600);
  }

  // ── Modal genérico ───────────────────────────────────────────

  function abrirModal(titulo, corpoHtml) {
    document.getElementById('modal-titulo').textContent = titulo;
    document.getElementById('modal-corpo').innerHTML = corpoHtml;
    document.getElementById('fundo-modal').classList.remove('oculto');
  }

  function fecharModal() {
    document.getElementById('fundo-modal').classList.add('oculto');
    document.getElementById('modal-corpo').innerHTML = '';
    canvasApi = null;
  }

  // ── Desenho (Apple Pencil / dedo / mouse) ───────────────────

  function configurarCanvas(canvas) {
    const ctx = canvas.getContext('2d');
    let tracos = [];
    let tracoAtual = null;
    let imagemBase = null;
    let corAtual = '#111827';
    let somenteCaneta = true;

    function ajustarTamanho() {
      const rect = canvas.getBoundingClientRect();
      const escala = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, rect.width * escala);
      canvas.height = Math.max(1, rect.height * escala);
      ctx.setTransform(escala, 0, 0, escala, 0, 0);
      redesenhar();
    }

    function redesenhar() {
      const rect = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);
      if (imagemBase) ctx.drawImage(imagemBase, 0, 0, rect.width, rect.height);
      for (const t of tracos) desenharTraco(t);
    }

    function desenharTraco(t) {
      if (t.pontos.length === 1) {
        const p = t.pontos[0];
        ctx.beginPath();
        ctx.fillStyle = t.cor;
        ctx.arc(p.x, p.y, Math.max(1, p.p * 2.5), 0, Math.PI * 2);
        ctx.fill();
        return;
      }
      ctx.strokeStyle = t.cor;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 1; i < t.pontos.length; i++) {
        const a = t.pontos[i - 1], b = t.pontos[i];
        ctx.beginPath();
        ctx.lineWidth = Math.max(1.2, ((a.p + b.p) / 2) * 5);
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }

    function posicao(e) {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top, p: e.pressure > 0 ? e.pressure : 0.5 };
    }

    function permitido(e) {
      return !(e.pointerType === 'touch' && somenteCaneta);
    }

    canvas.addEventListener('pointerdown', e => {
      if (!permitido(e)) return;
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      tracoAtual = { pontos: [posicao(e)], cor: corAtual };
      tracos.push(tracoAtual);
    });
    canvas.addEventListener('pointermove', e => {
      if (!tracoAtual || !permitido(e)) return;
      tracoAtual.pontos.push(posicao(e));
      redesenhar();
    });
    const finalizar = () => { tracoAtual = null; };
    canvas.addEventListener('pointerup', finalizar);
    canvas.addEventListener('pointercancel', finalizar);
    canvas.addEventListener('pointerleave', finalizar);

    window.addEventListener('resize', ajustarTamanho);
    ajustarTamanho();

    return {
      limpar() { tracos = []; imagemBase = null; redesenhar(); },
      desfazer() { tracos.pop(); redesenhar(); },
      vazio() { return tracos.length === 0 && !imagemBase; },
      exportar() { return canvas.toDataURL('image/png'); },
      carregar(dataUrl) {
        if (!dataUrl) return;
        const img = new Image();
        img.onload = () => { imagemBase = img; redesenhar(); };
        img.src = dataUrl;
      },
      setCor(c) { corAtual = c; },
      setSomenteCaneta(v) { somenteCaneta = v; }
    };
  }

  // ── Texto corrido (visualização) ─────────────────────────────

  const ROTULOS_CAMPO = {
    qpd: 'QPD', hda: 'HDA', alergia: 'Alergia', medicamentos: 'Medicamentos em uso',
    hpp: 'HPP', histFamiliar: 'Histórico familiar', hd: 'HD', conduta: 'Conduta'
  };

  function textoCorrido(reg) {
    const linhas = [];
    const dataFormatada = new Date(reg.data + 'T00:00:00').toLocaleDateString('pt-BR');
    linhas.push(`Evolução — ${dataFormatada}${reg.paciente ? ' — ' + reg.paciente : ''}`, '');

    for (const campo of ['qpd', 'hda', 'alergia', 'medicamentos', 'hpp', 'histFamiliar']) {
      if (reg[campo]) linhas.push(`${ROTULOS_CAMPO[campo]}: ${reg[campo]}`, '');
    }

    const exame = [
      reg.exameAcv && `ACV: ${reg.exameAcv}`,
      reg.exameAr && `AR: ${reg.exameAr}`,
      reg.exameAbd && `Abd: ${reg.exameAbd}`,
      reg.exameExt && `Ext: ${reg.exameExt}`
    ].filter(Boolean);
    if (exame.length) linhas.push('Exame físico:', ...exame, '');

    if (reg.hd) linhas.push(`HD: ${reg.hd}`, '');
    if (reg.conduta) linhas.push(`Conduta: ${reg.conduta}`, '');

    if (reg.prescricao?.length) {
      linhas.push('Prescrição:');
      reg.prescricao.forEach((m, i) => {
        const nomeConcentracao = [m.nome, m.concentracao].filter(Boolean).join(' ');
        linhas.push(`${i + 1}. ${nomeConcentracao}${m.posologia ? ' — ' + m.posologia : ''}`);
      });
      linhas.push('');
    }

    return linhas.join('\n').trim();
  }

  async function copiarTexto(texto) {
    try {
      await navigator.clipboard.writeText(texto);
      return true;
    } catch {
      try {
        const area = document.createElement('textarea');
        area.value = texto;
        area.style.position = 'fixed';
        area.style.left = '-9999px';
        document.body.appendChild(area);
        area.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(area);
        return ok;
      } catch {
        return false;
      }
    }
  }

  function corpoVisualizacao(reg) {
    return `
      <div class="texto-corrido">${escaparHtml(textoCorrido(reg))}</div>
      ${reg.desenho ? `<img class="visualizacao-desenho" src="${reg.desenho}" alt="Anotação à mão">` : ''}
      <button class="botao-secundario" id="btn-copiar-texto">📋 Copiar texto</button>
      <button class="botao-primario" id="btn-editar-registro" style="margin-top:10px">✎ Editar</button>
      <button class="botao-perigo" id="btn-excluir-registro">Excluir evolução</button>
    `;
  }

  function montarVisualizacao(reg) {
    document.getElementById('btn-copiar-texto').addEventListener('click', async () => {
      const ok = await copiarTexto(textoCorrido(reg));
      toast(ok ? 'Texto copiado! Agora é só colar no prontuário do hospital.' : 'Não copiou automaticamente — toque e segure no texto acima pra selecionar e copiar.');
    });
    document.getElementById('btn-editar-registro').addEventListener('click', () => abrirEdicaoEvolucao(reg.id));
    document.getElementById('btn-excluir-registro').addEventListener('click', () => excluirEvolucao(reg.id));
  }

  // ── Compressão de fotos antes de guardar (evita estourar o armazenamento local) ──

  function comprimirImagem(dataUrl, ladoMaximo = 1600, qualidade = 0.82) {
    return new Promise(resolve => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > ladoMaximo || height > ladoMaximo) {
          const escala = ladoMaximo / Math.max(width, height);
          width = Math.round(width * escala);
          height = Math.round(height * escala);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', qualidade));
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });
  }

  // ── Seção de escrita à mão, compartilhada entre evolução e nota de estudo ──

  function montarSecaoDesenho(reg) {
    const secaoDesenho = document.getElementById('secao-desenho');
    const btnAlternarDesenho = document.getElementById('btn-alternar-desenho');
    const canvas = document.getElementById('canvas-desenho');
    let corAtual = '#111827';

    const CORES = { '#111827': 'btn-desenho-preto', '#1d4ed8': 'btn-desenho-azul', '#b91c1c': 'btn-desenho-vermelho' };
    function marcarCorAtiva() {
      document.querySelectorAll('.desenho-cor').forEach(b => b.classList.remove('ativa'));
      document.getElementById(CORES[corAtual])?.classList.add('ativa');
    }

    function abrirSecaoDesenho() {
      secaoDesenho.classList.remove('oculto');
      if (!canvasApi) {
        canvasApi = configurarCanvas(canvas);
        marcarCorAtiva();
        if (reg?.desenho) canvasApi.carregar(reg.desenho);
      }
    }

    btnAlternarDesenho.addEventListener('click', () => {
      const aberta = !secaoDesenho.classList.contains('oculto');
      if (aberta) secaoDesenho.classList.add('oculto');
      else abrirSecaoDesenho();
    });

    if (reg?.desenho) abrirSecaoDesenho();

    document.getElementById('btn-desenho-preto').addEventListener('click', () => { corAtual = '#111827'; canvasApi?.setCor(corAtual); marcarCorAtiva(); });
    document.getElementById('btn-desenho-azul').addEventListener('click', () => { corAtual = '#1d4ed8'; canvasApi?.setCor(corAtual); marcarCorAtiva(); });
    document.getElementById('btn-desenho-vermelho').addEventListener('click', () => { corAtual = '#b91c1c'; canvasApi?.setCor(corAtual); marcarCorAtiva(); });
    document.getElementById('btn-desfazer').addEventListener('click', () => canvasApi?.desfazer());
    document.getElementById('btn-limpar').addEventListener('click', () => canvasApi?.limpar());
    document.getElementById('f-somente-caneta').addEventListener('change', e => canvasApi?.setSomenteCaneta(e.target.checked));
  }

  // ── Formulário de evolução ───────────────────────────────────

  function campoTexto(id, label, valorAtual) {
    return `<div class="campo"><label>${label}</label>
      <input type="text" id="${id}" value="${escaparHtml(valorAtual || '')}"></div>`;
  }

  function campoTextarea(id, label, valorAtual, linhas) {
    const altura = linhas ? ` style="min-height:${linhas * 22}px"` : '';
    return `<div class="campo"><label>${label}</label>
      <textarea id="${id}"${altura}>${escaparHtml(valorAtual || '')}</textarea></div>`;
  }

  function linhaPrescricao(item, i) {
    return `
    <div class="linha-medicamento" data-indice="${i}">
      <div class="dupla">
        <div class="campo"><label>Medicamento</label><input type="text" class="p-nome" value="${escaparHtml(item.nome)}" placeholder="Ex.: Dipirona"></div>
        <div class="campo"><label>Concentração</label><input type="text" class="p-concentracao" value="${escaparHtml(item.concentracao)}" placeholder="Ex.: 500mg/mL"></div>
      </div>
      <div class="campo"><label>Posologia</label><input type="text" class="p-posologia" value="${escaparHtml(item.posologia)}" placeholder="Ex.: 1 ampola IV 6/6h se dor"></div>
      <button type="button" class="chip chip-perigo botao-remover-medicamento">🗑 Remover medicamento</button>
    </div>`;
  }

  function corpoFormulario(reg) {
    const hoje = new Date().toISOString().slice(0, 10);
    const v = campo => reg ? reg[campo] : (EXAME_PADRAO[campo] || '');

    return `
      <div class="dupla">
        <div class="campo"><label>Data</label><input type="date" id="f-data" value="${reg?.data || hoje}"></div>
        ${campoTexto('f-paciente', 'Paciente / leito', v('paciente'))}
      </div>

      ${campoTextarea('f-qpd', 'QPD — queixa principal e duração', v('qpd'), 2)}

      ${campoTextarea('f-hda', 'HDA — história da doença atual', v('hda'), 4)}
      <label class="ajuda" style="display:flex;align-items:center;gap:8px;margin:-8px 0 14px;text-transform:none">
        <input type="checkbox" id="f-plaud" style="width:auto" ${reg?.doPlaud ? 'checked' : ''}> Veio do Plaud Note (cole a transcrição acima)
      </label>

      ${campoTextarea('f-alergia', 'Alergia', v('alergia'), 2)}
      ${campoTextarea('f-medicamentos', 'Medicamentos em uso', v('medicamentos'), 2)}
      ${campoTextarea('f-hpp', 'HPP — história patológica pregressa', v('hpp'), 2)}
      ${campoTextarea('f-hist-familiar', 'Histórico familiar', v('histFamiliar'), 2)}

      <h2 class="titulo-secao" style="margin-top:18px">Exame físico</h2>
      ${campoTextarea('f-exame-acv', 'ACV', v('exameAcv'), 2)}
      ${campoTextarea('f-exame-ar', 'AR', v('exameAr'), 2)}
      ${campoTextarea('f-exame-abd', 'Abd', v('exameAbd'), 2)}
      ${campoTextarea('f-exame-ext', 'Ext', v('exameExt'), 2)}

      ${campoTextarea('f-hd', 'HD — hipótese diagnóstica', v('hd'), 2)}
      ${campoTextarea('f-conduta', 'Conduta', v('conduta'), 3)}

      <h2 class="titulo-secao" style="margin-top:18px">Prescrição</h2>
      ${Object.keys(MODELOS_PRESCRICAO).length ? `
        <div class="linha-modelo">
          <select id="f-modelo-doenca">
            <option value="">Usar modelo (doença de base)...</option>
            ${Object.keys(MODELOS_PRESCRICAO).map(nome => `<option value="${escaparHtml(nome)}">${escaparHtml(nome)}</option>`).join('')}
          </select>
        </div>
        <div class="linha-modelo oculto" id="linha-modelo-subtipo">
          <select id="f-modelo-subtipo"><option value="">Escolha o estágio/tipo...</option></select>
        </div>
        <div class="linha-modelo oculto" id="linha-modelo-variante">
          <select id="f-modelo-variante"><option value="">Escolha a combinação...</option></select>
        </div>
        <button type="button" class="botao-secundario oculto" id="btn-aplicar-modelo" style="margin-bottom:12px">Aplicar modelo à prescrição</button>` : ''}
      <div id="lista-prescricao"></div>
      <button type="button" class="botao-largo" id="btn-add-medicamento">+ Adicionar medicamento</button>

      <button type="button" class="botao-largo" id="btn-alternar-desenho">✎ ${reg?.desenho ? 'Editar' : 'Adicionar'} anotação à mão</button>
      <div class="oculto" id="secao-desenho">
        <canvas id="canvas-desenho" class="area-desenho"></canvas>
        <div class="desenho-barra">
          <label style="display:flex;align-items:center;gap:6px;text-transform:none;font-size:12.5px;color:var(--apagado)">
            <input type="checkbox" id="f-somente-caneta" style="width:auto" checked> Só aceitar caneta (Apple Pencil)
          </label>
          <button type="button" class="desenho-cor ativa" id="btn-desenho-preto" style="background:#111827"></button>
          <button type="button" class="desenho-cor" id="btn-desenho-azul" style="background:#1d4ed8"></button>
          <button type="button" class="desenho-cor" id="btn-desenho-vermelho" style="background:#b91c1c"></button>
          <button type="button" class="chip" id="btn-desfazer">↩ Desfazer</button>
          <button type="button" class="chip" id="btn-limpar">🗑 Limpar</button>
        </div>
      </div>

      <button class="botao-primario" id="btn-salvar-registro" style="margin-top:18px">Salvar</button>
      ${reg ? '<button class="botao-perigo" id="btn-excluir-registro">Excluir evolução</button>' : ''}
    `;
  }

  function montarFormulario(reg) {
    canvasApi = null;

    // ── Prescrição ──
    let prescricao = reg?.prescricao ? reg.prescricao.map(m => ({ ...m })) : [];
    const listaPrescricaoEl = document.getElementById('lista-prescricao');

    function renderizarPrescricao() {
      listaPrescricaoEl.innerHTML = prescricao.length
        ? prescricao.map(linhaPrescricao).join('')
        : '<p class="ajuda">Nenhum medicamento adicionado.</p>';
      listaPrescricaoEl.querySelectorAll('.linha-medicamento').forEach(linha => {
        const i = Number(linha.dataset.indice);
        linha.querySelector('.p-nome').addEventListener('input', e => { prescricao[i].nome = e.target.value; });
        linha.querySelector('.p-concentracao').addEventListener('input', e => { prescricao[i].concentracao = e.target.value; });
        linha.querySelector('.p-posologia').addEventListener('input', e => { prescricao[i].posologia = e.target.value; });
        linha.querySelector('.botao-remover-medicamento').addEventListener('click', () => {
          prescricao.splice(i, 1);
          renderizarPrescricao();
        });
      });
    }
    renderizarPrescricao();

    document.getElementById('btn-add-medicamento').addEventListener('click', () => {
      prescricao.push({ nome: '', concentracao: '', posologia: '' });
      renderizarPrescricao();
    });

    // ── Modelo de prescrição por doença de base (doença → estágio/tipo → combinação) ──
    const selDoenca = document.getElementById('f-modelo-doenca');
    const linhaSubtipo = document.getElementById('linha-modelo-subtipo');
    const selSubtipo = document.getElementById('f-modelo-subtipo');
    const linhaVariante = document.getElementById('linha-modelo-variante');
    const selVariante = document.getElementById('f-modelo-variante');
    const btnAplicarModelo = document.getElementById('btn-aplicar-modelo');

    function opcoesDe(chaves, rotulo) {
      return `<option value="">${rotulo}</option>` +
        chaves.map(n => `<option value="${escaparHtml(n)}">${escaparHtml(n)}</option>`).join('');
    }

    function resolverModeloAtual() {
      const doenca = MODELOS_PRESCRICAO[selDoenca?.value];
      const subtipo = doenca?.[selSubtipo?.value];
      if (!subtipo) return null;
      return Array.isArray(subtipo) ? subtipo : (subtipo[selVariante?.value] || null);
    }

    function atualizarBotaoAplicar() {
      btnAplicarModelo?.classList.toggle('oculto', !resolverModeloAtual());
    }

    selDoenca?.addEventListener('change', () => {
      const doenca = MODELOS_PRESCRICAO[selDoenca.value];
      linhaVariante.classList.add('oculto');
      selVariante.innerHTML = opcoesDe([], 'Escolha a combinação...');
      if (doenca) {
        selSubtipo.innerHTML = opcoesDe(Object.keys(doenca), 'Escolha o estágio/tipo...');
        linhaSubtipo.classList.remove('oculto');
      } else {
        linhaSubtipo.classList.add('oculto');
        selSubtipo.innerHTML = opcoesDe([], 'Escolha o estágio/tipo...');
      }
      atualizarBotaoAplicar();
    });

    selSubtipo?.addEventListener('change', () => {
      const subtipo = MODELOS_PRESCRICAO[selDoenca.value]?.[selSubtipo.value];
      if (subtipo && !Array.isArray(subtipo)) {
        selVariante.innerHTML = opcoesDe(Object.keys(subtipo), 'Escolha a combinação...');
        linhaVariante.classList.remove('oculto');
      } else {
        linhaVariante.classList.add('oculto');
      }
      atualizarBotaoAplicar();
    });

    selVariante?.addEventListener('change', atualizarBotaoAplicar);

    btnAplicarModelo?.addEventListener('click', () => {
      const modelo = resolverModeloAtual();
      if (!modelo) return;
      prescricao.push(...modelo.map(m => ({ ...m })));
      renderizarPrescricao();
      toast('Modelo adicionado à prescrição.');
    });

    montarSecaoDesenho(reg);

    document.getElementById('btn-salvar-registro').addEventListener('click', () => {
      const dados = {
        data: valor('f-data') || new Date().toISOString().slice(0, 10),
        paciente: valor('f-paciente').trim(),
        qpd: valor('f-qpd').trim(),
        hda: valor('f-hda').trim(),
        alergia: valor('f-alergia').trim(),
        medicamentos: valor('f-medicamentos').trim(),
        hpp: valor('f-hpp').trim(),
        histFamiliar: valor('f-hist-familiar').trim(),
        exameAcv: valor('f-exame-acv').trim(),
        exameAr: valor('f-exame-ar').trim(),
        exameAbd: valor('f-exame-abd').trim(),
        exameExt: valor('f-exame-ext').trim(),
        hd: valor('f-hd').trim(),
        conduta: valor('f-conduta').trim(),
        prescricao: prescricao
          .map(m => ({ nome: m.nome.trim(), concentracao: m.concentracao.trim(), posologia: m.posologia.trim() }))
          .filter(m => m.nome || m.concentracao || m.posologia),
        doPlaud: document.getElementById('f-plaud').checked,
        desenho: canvasApi && !canvasApi.vazio() ? canvasApi.exportar() : null
      };

      const vazio = CAMPOS_TEXTO.every(c => !dados[c]) && !dados.desenho && !dados.prescricao.length;
      if (vazio) {
        toast('Preencha pelo menos um campo antes de salvar.');
        return;
      }

      salvarEvolucao(dados, reg?.id);
    });

    if (reg) {
      document.getElementById('btn-excluir-registro').addEventListener('click', () => excluirEvolucao(reg.id));
    }
  }

  function abrirNovaEvolucao() {
    abrirModal('Nova evolução', corpoFormulario(null));
    montarFormulario(null);
  }

  function abrirEdicaoEvolucao(id) {
    const reg = db.evolucoes.find(r => r.id === id);
    if (!reg) return;
    canvasApi = null;
    abrirModal('Editar evolução', corpoFormulario(reg));
    montarFormulario(reg);
  }

  function abrirDetalheEvolucao(id) {
    const reg = db.evolucoes.find(r => r.id === id);
    if (!reg) return;
    canvasApi = null;
    abrirModal(reg.paciente || 'Evolução', corpoVisualizacao(reg));
    montarVisualizacao(reg);
  }

  function salvarEvolucao(dados, idExistente) {
    const agora = new Date().toISOString();
    const id = idExistente || gerarId();
    const atual = idExistente ? db.evolucoes.find(r => r.id === idExistente) : null;
    const copiaAnterior = atual ? { ...atual } : null;

    if (atual) {
      Object.assign(atual, dados, { atualizadoEm: agora });
    } else {
      db.evolucoes.push({ id, ...dados, removido: false, atualizadoEm: agora });
    }

    if (!salvarDB()) {
      if (atual && copiaAnterior) Object.assign(atual, copiaAnterior);
      else db.evolucoes.pop();
      toast('Não deu pra salvar — ficou grande demais pro armazenamento do navegador. Tente remover a anotação à mão ou encurtar o texto.');
      return;
    }

    renderizar();
    tentarSincronizar();
    abrirDetalheEvolucao(id);   // mostra o texto corrido, pronto pra copiar
  }

  function excluirEvolucao(id) {
    if (!confirm('Excluir esta evolução?')) return;
    const idx = db.evolucoes.findIndex(r => r.id === id);
    if (idx === -1) return;
    const [reg] = db.evolucoes.splice(idx, 1);
    reg.removido = true;
    reg.atualizadoEm = new Date().toISOString();
    db.removidos = db.removidos || [];
    db.removidos.push({ colecao: 'evolucoes', atualizadoEm: reg.atualizadoEm, registro: reg });
    salvarDB();
    fecharModal();
    renderizar();
    tentarSincronizar();
  }

  // ── Formulário de nota de estudo ──────────────────────────────

  function corpoFormularioEstudo(reg) {
    const hoje = new Date().toISOString().slice(0, 10);
    return `
      <div class="dupla">
        <div class="campo"><label>Data</label><input type="date" id="e-data" value="${reg?.data || hoje}"></div>
        ${campoTexto('e-titulo', 'Título (opcional)', reg?.titulo)}
      </div>
      <div class="campo">
        <label>Texto</label>
        <textarea id="e-texto" style="min-height:160px" placeholder="Digite, cole texto, ou cole uma imagem aqui (Cmd+V / Ctrl+V)...">${escaparHtml(reg?.texto || '')}</textarea>
      </div>

      <div id="grade-imagens" class="grade-imagens"></div>
      <div class="desenho-barra" style="margin-bottom:16px">
        <button type="button" class="chip" id="btn-add-foto">🖼 Adicionar foto</button>
        <span class="ajuda" style="margin:0">ou cole uma imagem (Cmd+V) no campo de texto acima</span>
      </div>
      <input type="file" id="e-input-foto" accept="image/*" multiple class="oculto">

      <button type="button" class="botao-largo" id="btn-alternar-desenho">✎ ${reg?.desenho ? 'Editar' : 'Adicionar'} escrita à mão</button>
      <div class="oculto" id="secao-desenho">
        <canvas id="canvas-desenho" class="area-desenho"></canvas>
        <div class="desenho-barra">
          <label style="display:flex;align-items:center;gap:6px;text-transform:none;font-size:12.5px;color:var(--apagado)">
            <input type="checkbox" id="f-somente-caneta" style="width:auto" checked> Só aceitar caneta (Apple Pencil)
          </label>
          <button type="button" class="desenho-cor ativa" id="btn-desenho-preto" style="background:#111827"></button>
          <button type="button" class="desenho-cor" id="btn-desenho-azul" style="background:#1d4ed8"></button>
          <button type="button" class="desenho-cor" id="btn-desenho-vermelho" style="background:#b91c1c"></button>
          <button type="button" class="chip" id="btn-desfazer">↩ Desfazer</button>
          <button type="button" class="chip" id="btn-limpar">🗑 Limpar</button>
        </div>
      </div>

      <button class="botao-primario" id="btn-salvar-nota" style="margin-top:18px">Salvar</button>
      ${reg ? '<button class="botao-perigo" id="btn-excluir-nota">Excluir nota</button>' : ''}
    `;
  }

  function montarFormularioEstudo(reg) {
    canvasApi = null;

    let imagens = reg?.imagens ? [...reg.imagens] : [];
    const gradeEl = document.getElementById('grade-imagens');

    function renderizarImagens() {
      gradeEl.innerHTML = imagens.map((img, i) => `
        <div class="miniatura-imagem" data-indice="${i}">
          <img src="${img}" alt="">
          <button type="button" class="botao-remover-imagem" aria-label="Remover imagem">✕</button>
        </div>`).join('');
      gradeEl.querySelectorAll('.miniatura-imagem').forEach(el => {
        el.querySelector('.botao-remover-imagem').addEventListener('click', () => {
          imagens.splice(Number(el.dataset.indice), 1);
          renderizarImagens();
        });
      });
    }
    renderizarImagens();

    function adicionarArquivosImagem(arquivos) {
      for (const arquivo of arquivos) {
        if (!arquivo.type?.startsWith('image/')) continue;
        const leitor = new FileReader();
        leitor.onload = async () => {
          imagens.push(await comprimirImagem(leitor.result));
          renderizarImagens();
        };
        leitor.readAsDataURL(arquivo);
      }
    }

    document.getElementById('btn-add-foto').addEventListener('click', () => document.getElementById('e-input-foto').click());
    document.getElementById('e-input-foto').addEventListener('change', e => {
      adicionarArquivosImagem(e.target.files);
      e.target.value = '';
    });

    document.getElementById('e-texto').addEventListener('paste', e => {
      const itens = e.clipboardData?.items || [];
      const arquivos = [...itens].filter(i => i.type?.startsWith('image/')).map(i => i.getAsFile());
      if (arquivos.length) {
        e.preventDefault();
        adicionarArquivosImagem(arquivos);
      }
    });

    montarSecaoDesenho(reg);

    document.getElementById('btn-salvar-nota').addEventListener('click', () => {
      const dados = {
        data: valor('e-data') || new Date().toISOString().slice(0, 10),
        titulo: valor('e-titulo').trim(),
        texto: valor('e-texto').trim(),
        imagens,
        desenho: canvasApi && !canvasApi.vazio() ? canvasApi.exportar() : null
      };

      const vazio = !dados.titulo && !dados.texto && !dados.imagens.length && !dados.desenho;
      if (vazio) {
        toast('Escreva algo, cole uma foto ou desenhe antes de salvar.');
        return;
      }

      salvarNotaEstudo(dados, reg?.id);
    });

    if (reg) {
      document.getElementById('btn-excluir-nota').addEventListener('click', () => excluirNotaEstudo(reg.id));
    }
  }

  function abrirNovaNotaEstudo() {
    abrirModal('Nova nota de estudo', corpoFormularioEstudo(null));
    montarFormularioEstudo(null);
  }

  function abrirEdicaoNotaEstudo(id) {
    const reg = db.notasEstudo.find(r => r.id === id);
    if (!reg) return;
    canvasApi = null;
    abrirModal('Nota de estudo', corpoFormularioEstudo(reg));
    montarFormularioEstudo(reg);
  }

  function salvarNotaEstudo(dados, idExistente) {
    const agora = new Date().toISOString();
    const atual = idExistente ? db.notasEstudo.find(r => r.id === idExistente) : null;
    const copiaAnterior = atual ? { ...atual } : null;

    if (atual) {
      Object.assign(atual, dados, { atualizadoEm: agora });
    } else {
      db.notasEstudo.push({ id: gerarId(), ...dados, removido: false, atualizadoEm: agora });
    }

    if (!salvarDB()) {
      if (atual && copiaAnterior) Object.assign(atual, copiaAnterior);
      else db.notasEstudo.pop();
      toast('Não deu pra salvar — ficou grande demais pro armazenamento do navegador. Tente usar uma foto menor ou remover alguma imagem.');
      return;
    }

    fecharModal();
    renderizar();
    tentarSincronizar();
  }

  function excluirNotaEstudo(id) {
    if (!confirm('Excluir esta nota?')) return;
    const idx = db.notasEstudo.findIndex(r => r.id === id);
    if (idx === -1) return;
    const [reg] = db.notasEstudo.splice(idx, 1);
    reg.removido = true;
    reg.atualizadoEm = new Date().toISOString();
    db.removidos = db.removidos || [];
    db.removidos.push({ colecao: 'notasEstudo', atualizadoEm: reg.atualizadoEm, registro: reg });
    salvarDB();
    fecharModal();
    renderizar();
    tentarSincronizar();
  }

  function notasEstudoOrdenadas() {
    return [...db.notasEstudo].sort((a, b) =>
      b.data.localeCompare(a.data) || (b.atualizadoEm || '').localeCompare(a.atualizadoEm || ''));
  }

  function cartaoNotaEstudo(r) {
    const selos = [];
    if (r.imagens?.length) selos.push(`<span class="selo selo-mao">🖼 ${r.imagens.length}</span>`);
    if (r.desenho) selos.push('<span class="selo selo-mao">✎ à mão</span>');
    const capa = r.imagens?.[0] || r.desenho || null;

    return `
    <button class="registro" data-abrir-estudo="${r.id}">
      <span class="registro-pino" style="background:var(--roxo)"></span>
      <span class="registro-meio">
        <span class="registro-titulo">${escaparHtml(r.titulo) || 'Sem título'}</span>
        ${r.texto ? `<p class="registro-texto">${escaparHtml(r.texto)}</p>` : ''}
        <span class="registro-rodape">${selos.join('')}</span>
      </span>
      ${capa ? `<img class="registro-thumb" src="${capa}" alt="">` : ''}
    </button>`;
  }

  function renderEstudo() {
    const lista = document.getElementById('lista-estudo');
    const regs = notasEstudoOrdenadas();
    if (!regs.length) {
      lista.innerHTML = '<p class="vazio">Nenhuma nota ainda.<br>Toque no botão + para começar.</p>';
      return;
    }
    let html = ''; let dataAnterior = null;
    for (const r of regs) {
      if (r.data !== dataAnterior) { html += `<p class="data-cabecalho">${rotuloData(r.data)}</p>`; dataAnterior = r.data; }
      html += cartaoNotaEstudo(r);
    }
    lista.innerHTML = html;
    lista.querySelectorAll('[data-abrir-estudo]').forEach(el => {
      el.addEventListener('click', () => abrirEdicaoNotaEstudo(el.dataset.abrirEstudo));
    });
  }

  // ── Documentos (atestado, afastamento, liberação, risco cirúrgico) ──
  // Afastamento cardíaco, liberação e risco cirúrgico são rascunhos — revise o texto
  // antes de usar de verdade. O atestado segue exatamente o modelo que você ditou.

  // Cada exame cardiológico é uma solicitação própria (uma folha cada), com CID e
  // justificativa individuais — diferente dos exames de sangue, que saem juntos.
  function modeloSolicitacaoExame(nomeExame) {
    return {
      titulo: `Solicitação — ${nomeExame}`,
      campos: [
        { id: 'paciente', label: 'Paciente', tipo: 'texto' },
        { id: 'data', label: 'Data', tipo: 'data' },
        { id: 'cid', label: 'CID', tipo: 'texto' },
        { id: 'justificativa', label: 'Justificativa clínica', tipo: 'textarea' }
      ],
      gerar: v => [
        `Solicitação de exame: ${nomeExame}`,
        '',
        `Paciente: ${v.paciente || '(nome do paciente)'}`,
        `Data: ${formatarDataLonga(v.data)}`,
        `CID: ${v.cid || '___'}`,
        '',
        `Justificativa clínica: ${v.justificativa || '___'}`
      ].join('\n')
    };
  }

  const TIPOS_DOCUMENTO = {
    atestado: {
      titulo: 'Atestado médico',
      campos: [
        { id: 'paciente', label: 'Paciente', tipo: 'texto' },
        { id: 'data', label: 'Data', tipo: 'data' },
        { id: 'dias', label: 'Dias de afastamento', tipo: 'numero', padrao: '1' },
        { id: 'cid', label: 'CID', tipo: 'texto' }
      ],
      gerar: v => `Atesto, para os devidos fins, que o(a) paciente ${v.paciente || '(nome do paciente)'} esteve em consulta médica em ${formatarDataLonga(v.data)} e necessita de ${v.dias || '___'} dia(s) de afastamento de suas atividades habituais.\n\nCID: ${v.cid || '(CID)'}`
    },
    afastamentoCardiaco: {
      titulo: 'Afastamento definitivo (doença cardíaca grave)',
      campos: [
        { id: 'paciente', label: 'Paciente', tipo: 'texto' },
        { id: 'data', label: 'Data', tipo: 'data' },
        { id: 'doenca', label: 'Doença de base', tipo: 'select', opcoes: ['Insuficiência cardíaca', 'Doença arterial coronariana', 'Infarto agudo do miocárdio', 'Outra condição cardiológica grave'] },
        { id: 'cid', label: 'CID', tipo: 'texto' }
      ],
      gerar: v => `Atesto, para os devidos fins, que o(a) paciente ${v.paciente || '(nome do paciente)'}, portador(a) de ${v.doenca} (CID: ${v.cid || '___'}), encontra-se em acompanhamento médico cardiológico e, devido à gravidade e à natureza de sua condição, necessita de afastamento definitivo de suas atividades laborais habituais, por risco à sua saúde e segurança no exercício da função.\n\nData: ${formatarDataLonga(v.data)}\nCID: ${v.cid || '(CID)'}`
    },
    liberacaoAtividadeFisica: {
      titulo: 'Liberação para atividade física',
      campos: [
        { id: 'paciente', label: 'Paciente', tipo: 'texto' },
        { id: 'data', label: 'Data', tipo: 'data' },
        { id: 'atividade', label: 'Tipo de atividade', tipo: 'texto', padrao: 'atividade física de forma geral' }
      ],
      gerar: v => `Atesto, para os devidos fins, que o(a) paciente ${v.paciente || '(nome do paciente)'} foi avaliado(a) clinicamente em ${formatarDataLonga(v.data)} e encontra-se apto(a), do ponto de vista cardiológico, a praticar ${v.atividade || 'atividade física'}, sem contraindicações no momento.`
    },
    riscoCirurgico: {
      titulo: 'Risco cirúrgico',
      especial: 'riscoCirurgico'
    },
    exameEcoTranstoracico: modeloSolicitacaoExame('Ecocardiograma transtorácico'),
    exameEletrocardiograma: modeloSolicitacaoExame('Eletrocardiograma de 12 derivações'),
    exameMapa24h: modeloSolicitacaoExame('MAPA 24 horas'),
    exameHolter24h: modeloSolicitacaoExame('Holter 24 horas'),
    exameTesteErgometrico: modeloSolicitacaoExame('Teste ergométrico'),
    exameCateterismo: modeloSolicitacaoExame('Cateterismo cardíaco'),
    exameCintilografia: modeloSolicitacaoExame('Cintilografia de perfusão miocárdica (repouso e estresse)'),
    exameAngiotc: modeloSolicitacaoExame('AngioTC de coronárias'),
    exameRessonanciaCoracao: modeloSolicitacaoExame('Ressonância magnética do coração (repouso e estresse)'),
    solicitacaoExamesLaboratoriais: {
      titulo: 'Solicitação — Exames laboratoriais',
      especial: 'solicitacaoExames'
    },
    lme: {
      titulo: 'LME — Laudo de Medicamentos de Alto Custo',
      arquivoPdf: 'lme-pronto.pdf',
      campos: [
        { id: 'cnes', label: '1 — Número do CNES', tipo: 'texto', padrao: '2283' },
        { id: 'estabelecimento', label: '2 — Estabelecimento de saúde solicitante', tipo: 'texto', padrao: 'FBHC' },
        { id: 'paciente', label: '3 — Nome completo do paciente', tipo: 'texto' },
        { id: 'mae', label: '4 — Nome da mãe do paciente', tipo: 'texto' },
        { id: 'peso', label: '5 — Peso do paciente (kg)', tipo: 'texto' },
        { id: 'altura', label: '6 — Altura do paciente (cm)', tipo: 'texto' },
        { id: 'medicamento', label: '7 — Medicamento(s)', tipo: 'texto' },
        { id: 'quantidade', label: '8 — Quantidade solicitada (por mês)', tipo: 'texto' },
        { id: 'cid', label: '9 — CID-10', tipo: 'texto' },
        { id: 'diagnostico', label: '10 — Diagnóstico', tipo: 'texto' },
        { id: 'anamnese', label: '11 — Anamnese', tipo: 'textarea' },
        { id: 'tratamentoPrevio', label: '12 — Tratamento prévio ou em curso?', tipo: 'select', opcoes: ['Não', 'Sim'] },
        { id: 'relatoTratamento', label: '12 — Relatar (se sim)', tipo: 'textarea' },
        { id: 'incapaz', label: '13 — Paciente incapaz?', tipo: 'select', opcoes: ['Não', 'Sim'] },
        { id: 'responsavel', label: '13 — Nome do responsável (se incapaz)', tipo: 'texto' },
        { id: 'medico', label: '14 — Nome do médico solicitante', tipo: 'texto', padrao: 'Bruno Augusto Andrade Vitor' },
        { id: 'crm', label: '14 — CRM do médico solicitante', tipo: 'texto', padrao: '5113' },
        { id: 'cnsMedico', label: '15 — CNS do médico solicitante', tipo: 'texto', padrao: '700008017372609' },
        { id: 'data', label: '16 — Data da solicitação', tipo: 'data' },
        { id: 'racaCor', label: '19 — Raça/Cor/Etnia do paciente', tipo: 'select', opcoes: ['Branca', 'Preta', 'Parda', 'Amarela', 'Indígena'] },
        { id: 'telefone', label: '20 — Telefone do paciente', tipo: 'texto' },
        { id: 'documento', label: '21 — CPF ou CNS do paciente', tipo: 'texto' },
        { id: 'email', label: '22 — E-mail do paciente', tipo: 'texto' }
      ],
      gerar: v => [
        'LAUDO DE SOLICITAÇÃO, AVALIAÇÃO E AUTORIZAÇÃO DE MEDICAMENTO(S) (LME)',
        '',
        `1 — CNES: ${v.cnes}`,
        `2 — Estabelecimento de saúde solicitante: ${v.estabelecimento}`,
        `3 — Nome completo do paciente: ${v.paciente || '(nome do paciente)'}`,
        `4 — Nome da mãe do paciente: ${v.mae || '___'}`,
        `5 — Peso do paciente: ${v.peso || '___'} kg`,
        `6 — Altura do paciente: ${v.altura || '___'} cm`,
        `7 — Medicamento(s): ${v.medicamento || '(medicamento)'}`,
        `8 — Quantidade solicitada (por mês, 1º ao 6º mês): ${v.quantidade || '___'}`,
        `9 — CID-10: ${v.cid || '(CID)'}`,
        `10 — Diagnóstico: ${v.diagnostico || '___'}`,
        `11 — Anamnese: ${v.anamnese || '___'}`,
        `12 — Paciente realizou tratamento prévio ou está em tratamento da doença? ${v.tratamentoPrevio}${v.tratamentoPrevio === 'Sim' && v.relatoTratamento ? ' — ' + v.relatoTratamento : ''}`,
        `13 — Paciente considerado incapaz? ${v.incapaz}${v.incapaz === 'Sim' && v.responsavel ? ' — Responsável: ' + v.responsavel : ''}`,
        `14 — Nome do médico solicitante: ${v.medico}${v.crm ? ' — CRM ' + v.crm : ''}`,
        `15 — Número do Cartão Nacional de Saúde (CNS) do médico solicitante: ${v.cnsMedico}`,
        `16 — Data da solicitação: ${formatarDataLonga(v.data)}`,
        `19 — Raça/Cor/Etnia informada pelo paciente: ${v.racaCor}`,
        `20 — Telefone do paciente: ${v.telefone || '___'}`,
        `21 — CPF ou CNS do paciente: ${v.documento || '___'}`,
        `22 — Correio eletrônico do paciente: ${v.email || '___'}`,
        '',
        '(Campos 17 e 23 — assinatura e carimbo do médico, e assinatura do responsável pelo preenchimento — são físicos, preencher à mão ou a caneta digital no impresso.)'
      ].join('\n')
    }
  };

  function campoDocumento(c, valorInicial) {
    if (c.tipo === 'textarea') return campoTextarea('doc-' + c.id, c.label, valorInicial, 2);
    if (c.tipo === 'select') {
      return `<div class="campo"><label>${c.label}</label><select id="doc-${c.id}">
        ${c.opcoes.map(o => `<option value="${escaparHtml(o)}">${escaparHtml(o)}</option>`).join('')}
      </select></div>`;
    }
    const inputType = c.tipo === 'data' ? 'date' : (c.tipo === 'numero' ? 'number' : 'text');
    return `<div class="campo"><label>${c.label}</label><input type="${inputType}" id="doc-${c.id}" value="${escaparHtml(valorInicial)}"></div>`;
  }

  function corpoFormularioDocumento(tipo) {
    const hoje = new Date().toISOString().slice(0, 10);
    const camposHtml = tipo.campos.map(c => campoDocumento(c, c.tipo === 'data' ? hoje : (c.padrao || ''))).join('');
    const linkArquivoHtml = tipo.arquivoPdf ? `
      <a class="botao-primario" style="display:block;text-align:center;text-decoration:none;margin-bottom:16px"
         href="${tipo.arquivoPdf}" target="_blank" rel="noopener">📄 Abrir PDF oficial (CNES/estabelecimento/médico já preenchidos)</a>
      <p class="ajuda">Esse PDF é o formulário oficial de verdade, com campos preenchíveis — abre no leitor de PDF do
      aparelho, você só completa os dados do paciente e pode imprimir direto. O texto abaixo é um resumo, caso
      prefira colar em outro lugar.</p>` : '';
    return `
      ${linkArquivoHtml}
      ${camposHtml}
      <h2 class="titulo-secao">Texto pronto</h2>
      <div class="texto-corrido" id="doc-resultado"></div>
      <button class="botao-primario" id="btn-copiar-documento">📋 Copiar texto</button>
    `;
  }

  function montarFormularioDocumento(tipo) {
    function coletar() {
      const v = {};
      for (const c of tipo.campos) v[c.id] = document.getElementById('doc-' + c.id).value;
      return v;
    }
    function atualizar() {
      document.getElementById('doc-resultado').textContent = tipo.gerar(coletar());
    }
    tipo.campos.forEach(c => {
      const el = document.getElementById('doc-' + c.id);
      el.addEventListener('input', atualizar);
      el.addEventListener('change', atualizar);
    });
    atualizar();

    document.getElementById('btn-copiar-documento').addEventListener('click', async () => {
      const ok = await copiarTexto(tipo.gerar(coletar()));
      toast(ok ? 'Texto copiado!' : 'Não copiou automaticamente — toque e segure no texto pra selecionar e copiar.');
    });
  }

  // ── Risco cirúrgico (formulário dedicado: exame físico, exames, RCRI/EMAPO/ACP, conduta) ──

  const RCRI_CRITERIOS = [
    'Cirurgia de alto risco (intraperitoneal, intratorácica ou vascular suprainguinal)',
    'Cardiopatia isquêmica (IAM prévio, teste ergométrico positivo, angina, uso de nitrato ou onda Q no ECG)',
    'Insuficiência cardíaca congestiva (história de ICC, edema pulmonar, dispneia paroxística noturna, 3ª bulha ou estase em RX de tórax)',
    'Doença cerebrovascular (AVC ou AIT prévios)',
    'Diabetes mellitus em uso de insulina',
    'Creatinina sérica pré-operatória > 2,0 mg/dL'
  ];

  function rotuloRCRI(pontos) {
    if (pontos === 0) return 'Classe I — risco baixo (≈0,4% de complicação cardíaca maior)';
    if (pontos === 1) return 'Classe II — risco baixo (≈0,9%)';
    if (pontos === 2) return 'Classe III — risco intermediário (≈6,6%)';
    return 'Classe IV — risco alto (≈11%)';
  }

  function corpoRiscoCirurgico() {
    const hoje = new Date().toISOString().slice(0, 10);
    return `
      ${campoDocumento({ id: 'paciente', label: 'Paciente', tipo: 'texto' }, '')}
      ${campoDocumento({ id: 'data', label: 'Data', tipo: 'data' }, hoje)}
      ${campoDocumento({ id: 'cirurgia', label: 'Cirurgia/procedimento proposto', tipo: 'texto' }, '')}
      ${campoDocumento({ id: 'exameFisico', label: 'Exame físico', tipo: 'textarea' },
        'Estado geral: consciente, orientado(a), afebril, normocorado(a), anictérico(a) e acianótico(a).\nCardiovascular: Bulhas rítmicas, normofonéticas, sem sopros.\nRespiratório: MV presentes bilateralmente, ausência de RA.')}
      ${campoDocumento({ id: 'examesComplementares', label: 'Exames complementares (labs, ECO, Holter...)', tipo: 'textarea' }, '')}

      <div class="campo">
        <label>Sistema de classificação de risco</label>
        <select id="doc-sistema">
          <option value="RCRI">RCRI (Índice de Lee) — calculado automaticamente</option>
          <option value="EMAPO">EMAPO — você informa o resultado</option>
          <option value="ACP">ACP — você informa o resultado</option>
        </select>
      </div>

      <div id="bloco-rcri">
        ${RCRI_CRITERIOS.map((criterio, i) => `
          <label style="display:flex;align-items:flex-start;gap:8px;margin-bottom:10px;text-transform:none;font-size:13.5px;font-weight:400">
            <input type="checkbox" class="rcri-item" data-indice="${i}" style="width:auto;margin-top:3px;flex:none">
            <span>${criterio}</span>
          </label>`).join('')}
        <p class="ajuda" id="rcri-resultado"></p>
      </div>

      <div class="oculto" id="bloco-classificacao-manual">
        ${campoDocumento({ id: 'classificacao', label: 'Classificação de risco obtida', tipo: 'texto' }, '')}
      </div>

      ${campoDocumento({ id: 'conduta', label: 'Conduta perioperatória', tipo: 'textarea' },
        'Risco inerente ao procedimento.\nAvaliar necessidade de suspensão/ponte de anticoagulante conforme uso prévio.\nSeriar ECG e troponina no pós-operatório.\nSolicitar troponina basal.\nManter demais medicações de uso prévio.')}

      <h2 class="titulo-secao">Texto pronto</h2>
      <div class="texto-corrido" id="doc-resultado"></div>
      <button class="botao-primario" id="btn-copiar-documento">📋 Copiar texto</button>
    `;
  }

  function gerarTextoRiscoCirurgico(v) {
    const linhas = [
      'Avaliação de risco cirúrgico',
      '',
      `Paciente: ${v.paciente || '(nome do paciente)'}`,
      `Data: ${formatarDataLonga(v.data)}`,
      `Cirurgia/procedimento proposto: ${v.cirurgia || '(procedimento)'}`,
      '',
      'Exame físico:',
      v.exameFisico
    ];
    if (v.examesComplementares) linhas.push('', 'Exames complementares:', v.examesComplementares);
    linhas.push('');
    if (v.sistema === 'RCRI') {
      linhas.push(`Classificação de risco (RCRI — Índice de Lee): ${v.criteriosRcri} critério(s) presente(s) — ${rotuloRCRI(v.criteriosRcri)}`);
    } else {
      linhas.push(`Classificação de risco (${v.sistema}): ${v.classificacao || '___'}`);
    }
    linhas.push('', 'Conduta perioperatória:', v.conduta, '',
      'Liberado(a) para o procedimento proposto, do ponto de vista cardiológico, ressalvada avaliação anestésica e das demais especialidades envolvidas.');
    return linhas.join('\n');
  }

  function montarRiscoCirurgico() {
    const camposSimples = ['paciente', 'data', 'cirurgia', 'exameFisico', 'examesComplementares', 'sistema', 'classificacao', 'conduta'];
    const selSistema = document.getElementById('doc-sistema');
    const blocoRcri = document.getElementById('bloco-rcri');
    const blocoManual = document.getElementById('bloco-classificacao-manual');

    function coletar() {
      const v = {};
      camposSimples.forEach(id => { v[id] = document.getElementById('doc-' + id).value; });
      v.criteriosRcri = document.querySelectorAll('.rcri-item:checked').length;
      return v;
    }

    function atualizar() {
      document.getElementById('doc-resultado').textContent = gerarTextoRiscoCirurgico(coletar());
      document.getElementById('rcri-resultado').textContent =
        `${document.querySelectorAll('.rcri-item:checked').length} ponto(s) — ${rotuloRCRI(document.querySelectorAll('.rcri-item:checked').length)}`;
    }

    selSistema.addEventListener('change', () => {
      const ehRcri = selSistema.value === 'RCRI';
      blocoRcri.classList.toggle('oculto', !ehRcri);
      blocoManual.classList.toggle('oculto', ehRcri);
      atualizar();
    });

    camposSimples.forEach(id => {
      if (id === 'sistema') return;
      const el = document.getElementById('doc-' + id);
      el.addEventListener('input', atualizar);
      el.addEventListener('change', atualizar);
    });
    document.querySelectorAll('.rcri-item').forEach(cb => cb.addEventListener('change', atualizar));

    atualizar();

    document.getElementById('btn-copiar-documento').addEventListener('click', async () => {
      const ok = await copiarTexto(gerarTextoRiscoCirurgico(coletar()));
      toast(ok ? 'Texto copiado!' : 'Não copiou automaticamente — toque e segure no texto pra selecionar e copiar.');
    });
  }

  // ── Solicitação de exames laboratoriais (checklist único, todos na mesma folha) ──

  const EXAMES_LABORATORIAIS = [
    'Hemograma completo',
    'Função renal (ureia, creatinina)',
    'Eletrólitos (sódio, potássio)',
    'Colesterol total e frações',
    'Glicemia',
    'Hemoglobina glicada',
    'Função tireoidiana (TSH, T4 livre)',
    'Cinética do ferro',
    'PCR'
  ];

  function listaChecksExame(exames, classe) {
    return exames.map(nome => `
      <label style="display:flex;align-items:flex-start;gap:8px;margin-bottom:8px;text-transform:none;font-size:13.5px;font-weight:400">
        <input type="checkbox" class="${classe}" value="${escaparHtml(nome)}" style="width:auto;margin-top:3px;flex:none">
        <span>${escaparHtml(nome)}</span>
      </label>`).join('');
  }

  function corpoSolicitacaoExames() {
    const hoje = new Date().toISOString().slice(0, 10);
    return `
      ${campoDocumento({ id: 'paciente', label: 'Paciente', tipo: 'texto' }, '')}
      ${campoDocumento({ id: 'data', label: 'Data', tipo: 'data' }, hoje)}
      ${campoDocumento({ id: 'cid', label: 'CID', tipo: 'texto' }, '')}
      ${campoDocumento({ id: 'justificativa', label: 'Justificativa clínica', tipo: 'textarea' }, '')}

      <h2 class="titulo-secao">Exames laboratoriais</h2>
      ${listaChecksExame(EXAMES_LABORATORIAIS, 'exame-lab')}

      <h2 class="titulo-secao">Texto pronto</h2>
      <div class="texto-corrido" id="doc-resultado"></div>
      <button class="botao-primario" id="btn-copiar-documento">📋 Copiar texto</button>
    `;
  }

  function gerarTextoSolicitacaoExames(v) {
    const linhas = ['Solicitação de exames laboratoriais', '', `Paciente: ${v.paciente || '(nome do paciente)'}`, `Data: ${formatarDataLonga(v.data)}`];
    if (v.cid) linhas.push(`CID: ${v.cid}`);
    if (v.justificativa) linhas.push(`Justificativa clínica: ${v.justificativa}`);
    linhas.push('');
    if (v.laboratoriais.length) {
      linhas.push('Exames laboratoriais solicitados:', ...v.laboratoriais.map(e => `- ${e}`));
    }
    return linhas.join('\n').trim();
  }

  function montarSolicitacaoExames() {
    const camposSimples = ['paciente', 'data', 'cid', 'justificativa'];

    function coletar() {
      const v = {};
      camposSimples.forEach(id => { v[id] = document.getElementById('doc-' + id).value; });
      v.laboratoriais = [...document.querySelectorAll('.exame-lab:checked')].map(c => c.value);
      return v;
    }

    function atualizar() {
      document.getElementById('doc-resultado').textContent = gerarTextoSolicitacaoExames(coletar());
    }

    camposSimples.forEach(id => {
      const el = document.getElementById('doc-' + id);
      el.addEventListener('input', atualizar);
      el.addEventListener('change', atualizar);
    });
    document.querySelectorAll('.exame-lab').forEach(cb => cb.addEventListener('change', atualizar));
    atualizar();

    document.getElementById('btn-copiar-documento').addEventListener('click', async () => {
      const ok = await copiarTexto(gerarTextoSolicitacaoExames(coletar()));
      toast(ok ? 'Texto copiado!' : 'Não copiou automaticamente — toque e segure no texto pra selecionar e copiar.');
    });
  }

  function abrirDocumento(chave) {
    const tipo = TIPOS_DOCUMENTO[chave];
    if (!tipo) return;
    if (tipo.especial === 'riscoCirurgico') {
      abrirModal(tipo.titulo, corpoRiscoCirurgico());
      montarRiscoCirurgico();
      return;
    }
    if (tipo.especial === 'solicitacaoExames') {
      abrirModal(tipo.titulo, corpoSolicitacaoExames());
      montarSolicitacaoExames();
      return;
    }
    abrirModal(tipo.titulo, corpoFormularioDocumento(tipo));
    montarFormularioDocumento(tipo);
  }

  function renderDocumentos() {
    const lista = document.getElementById('lista-documentos');
    lista.innerHTML = Object.entries(TIPOS_DOCUMENTO).map(([chave, tipo]) => `
      <button class="registro" data-abrir-documento="${chave}">
        <span class="registro-pino" style="background:var(--ambar)"></span>
        <span class="registro-meio"><span class="registro-titulo">${escaparHtml(tipo.titulo)}</span></span>
      </button>`).join('');
    lista.querySelectorAll('[data-abrir-documento]').forEach(el => {
      el.addEventListener('click', () => abrirDocumento(el.dataset.abrirDocumento));
    });
  }

  // ── Linha do tempo ───────────────────────────────────────────

  let filtroPaciente = '';

  function evolucoesOrdenadas() {
    const filtro = normalizar(filtroPaciente);
    return [...db.evolucoes]
      .filter(r => !filtro || normalizar(r.paciente).includes(filtro))
      .sort((a, b) =>
        b.data.localeCompare(a.data) || (b.atualizadoEm || '').localeCompare(a.atualizadoEm || ''));
  }

  function cartaoEvolucao(r) {
    const selos = [];
    if (r.doPlaud) selos.push('<span class="selo selo-plaud">📋 Plaud</span>');
    if (r.desenho) selos.push('<span class="selo selo-mao">✎ à mão</span>');
    if (r.prescricao?.length) selos.push(`<span class="selo selo-plaud">💊 ${r.prescricao.length}</span>`);
    const resumo = r.qpd || r.hd || '';

    return `
    <button class="registro" data-abrir="${r.id}">
      <span class="registro-pino" style="background:var(--marca)"></span>
      <span class="registro-meio">
        <span class="registro-titulo">${escaparHtml(r.paciente) || 'Paciente não identificado'}</span>
        ${resumo ? `<p class="registro-texto">${escaparHtml(resumo)}</p>` : ''}
        <span class="registro-rodape">${selos.join('')}</span>
      </span>
      ${r.desenho ? `<img class="registro-thumb" src="${r.desenho}" alt="">` : ''}
    </button>`;
  }

  function renderSaude() {
    const lista = document.getElementById('lista-saude');
    const regs = evolucoesOrdenadas();
    if (!regs.length) {
      lista.innerHTML = filtroPaciente
        ? `<p class="vazio">Nenhuma evolução encontrada para "${escaparHtml(filtroPaciente)}".</p>`
        : '<p class="vazio">Nenhuma evolução ainda.<br>Toque no botão + para começar.</p>';
      return;
    }
    let html = ''; let dataAnterior = null;
    for (const r of regs) {
      if (r.data !== dataAnterior) { html += `<p class="data-cabecalho">${rotuloData(r.data)}</p>`; dataAnterior = r.data; }
      html += cartaoEvolucao(r);
    }
    lista.innerHTML = html;
    lista.querySelectorAll('[data-abrir]').forEach(el => {
      el.addEventListener('click', () => abrirDetalheEvolucao(el.dataset.abrir));
    });
  }

  function renderResumo() {
    const limite = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
    document.getElementById('resumo-total').textContent = db.evolucoes.filter(r => r.data >= limite).length;
  }

  // ── Abas ─────────────────────────────────────────────────────

  let abaAtual = 'saude';

  function trocarAba(nome) {
    abaAtual = nome;
    document.querySelectorAll('.aba').forEach(s => s.classList.toggle('oculto', s.dataset.aba !== nome));
    document.querySelectorAll('.aba-btn').forEach(b => b.classList.toggle('ativo', b.dataset.ir === nome));
    const titulos = { saude: 'Evolução de saúde', estudo: 'Estudo', documentos: 'Documentos', ajustes: 'Ajustes' };
    document.getElementById('topo-titulo').textContent = titulos[nome] || '';
    document.getElementById('btn-novo').classList.toggle('oculto', nome === 'ajustes' || nome === 'documentos');
    document.getElementById('btn-novo').setAttribute('aria-label', nome === 'estudo' ? 'Nova nota de estudo' : 'Nova evolução');
    if (nome === 'ajustes') renderBlocoSync();
  }

  // ── Sincronização ────────────────────────────────────────────

  function renderBlocoSync() {
    const alvo = document.getElementById('bloco-sync');
    if (!Nuvem.configurada()) {
      alvo.innerHTML = `<div class="aviso-sync"><strong>Sincronização desligada</strong>
        <p>Para ver as evoluções em todos os aparelhos, configure o Supabase em <code>config.js</code>
        (veja as instruções no próprio arquivo) e rode <code>banco.sql</code> no SQL Editor do Supabase.</p></div>`;
      return;
    }
    if (!Nuvem.logado()) {
      alvo.innerHTML = `
        <div class="campo"><label>E-mail</label><input type="email" id="s-email" autocomplete="email"></div>
        <div class="campo"><label>Senha</label><input type="password" id="s-senha" autocomplete="current-password"></div>
        <button class="botao-primario" id="s-entrar">Entrar</button>
        <button class="botao-secundario" id="s-cadastrar">Criar conta</button>`;
      document.getElementById('s-entrar').onclick = async () => {
        try { await Nuvem.entrar(valor('s-email'), valor('s-senha')); toast('Entrou! Sincronizando...'); renderBlocoSync(); await tentarSincronizar(true); }
        catch (e) { toast(e.message); }
      };
      document.getElementById('s-cadastrar').onclick = async () => {
        try {
          const r = await Nuvem.cadastrar(valor('s-email'), valor('s-senha'));
          toast(r.precisaConfirmar ? 'Confirme seu e-mail para entrar.' : 'Conta criada!');
          if (!r.precisaConfirmar) { renderBlocoSync(); await tentarSincronizar(true); }
        } catch (e) { toast(e.message); }
      };
      return;
    }
    alvo.innerHTML = `
      <div class="mini-cartao" style="margin-bottom:10px">
        <span class="rotulo">Conectado como</span><strong>${escaparHtml(Nuvem.email)}</strong>
      </div>
      <button class="botao-secundario" id="s-sincronizar">Sincronizar agora</button>
      <button class="botao-perigo" id="s-sair">Sair</button>`;
    document.getElementById('s-sincronizar').onclick = () => tentarSincronizar(true);
    document.getElementById('s-sair').onclick = () => { Nuvem.sair(); renderBlocoSync(); toast('Você saiu.'); };
  }

  async function tentarSincronizar(manual) {
    if (!Nuvem.configurada() || !Nuvem.logado()) return;
    try {
      const mudou = await Nuvem.sincronizar(db, salvarDB);
      if (mudou) renderizar();
      if (manual) toast('Sincronizado!');
    } catch (e) {
      if (manual) toast(e.message);
    }
  }

  // ── Backup local ─────────────────────────────────────────────

  function baixarBackup() {
    const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `evolucao-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast('Backup baixado.');
  }

  function restaurarBackup(arquivo) {
    const leitor = new FileReader();
    leitor.onload = () => {
      try {
        const novo = JSON.parse(leitor.result);
        if (!Array.isArray(novo.evolucoes)) throw new Error('formato inválido');
        db = { evolucoes: novo.evolucoes, notasEstudo: novo.notasEstudo || [], removidos: novo.removidos || [] };
        salvarDB();
        renderizar();
        toast('Backup restaurado.');
      } catch {
        toast('Arquivo inválido.');
      }
    };
    leitor.readAsText(arquivo);
  }

  // ── Renderização geral ───────────────────────────────────────

  function renderizar() {
    renderResumo();
    renderSaude();
    renderEstudo();
    if (!document.querySelector('[data-aba="ajustes"]').classList.contains('oculto')) renderBlocoSync();
  }

  // ── Conexões de eventos fixos ────────────────────────────────

  document.querySelectorAll('.aba-btn').forEach(b => b.addEventListener('click', () => trocarAba(b.dataset.ir)));
  document.getElementById('btn-novo').addEventListener('click', () => {
    if (abaAtual === 'estudo') abrirNovaNotaEstudo();
    else abrirNovaEvolucao();
  });
  document.getElementById('btn-ajustes').addEventListener('click', () => trocarAba('ajustes'));
  document.getElementById('btn-fechar-modal').addEventListener('click', fecharModal);
  document.getElementById('fundo-modal').addEventListener('click', e => { if (e.target.id === 'fundo-modal') fecharModal(); });
  document.getElementById('busca-paciente').addEventListener('input', e => {
    filtroPaciente = e.target.value;
    renderSaude();
  });
  document.getElementById('btn-backup').addEventListener('click', baixarBackup);
  document.getElementById('btn-restaurar').addEventListener('click', () => document.getElementById('input-arquivo').click());
  document.getElementById('input-arquivo').addEventListener('change', e => {
    const arquivo = e.target.files[0];
    if (arquivo) restaurarBackup(arquivo);
    e.target.value = '';
  });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }

  // ── Início ───────────────────────────────────────────────────

  document.getElementById('saudacao').textContent = saudacaoPorHora();
  renderDocumentos();
  renderizar();
  tentarSincronizar();

})();
