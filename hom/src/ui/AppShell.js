{
  const KEY = AP.KEY, MAXAGE = 600, SK = 'arenapro_gestao_cache'; const sync = AP.sync;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  /* RECURSOS seguem o aparelho (DeviceProfile); o LAYOUT segue a largura, por CSS. */
  const PHONE = !!(window.APDevice && window.APDevice.isPhone && window.APDevice.isPhone());
  const SCAN = !!(window.APDevice && window.APDevice.canScan && window.APDevice.canScan());
  $$('.scan-only').forEach(e => { e.hidden = !SCAN });
  $$('.no-scan').forEach(e => { e.hidden = SCAN });
  $$('.phone-only').forEach(e => { e.hidden = !PHONE });
  $$('.no-phone').forEach(e => { e.hidden = PHONE });
  const emptyIc = (ic, t, sub) => `<div class="empty has-ic">${APIcons.svg(ic)}<b>${t}</b>${sub ? `<span>${sub}</span>` : ''}</div>`;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const pd = s => { const [y, m, d] = String(s).split('-'); return new Date(+y, m - 1, +(d || 1)) };
  const br = s => { if (!s) return ''; const d = typeof s === 'string' ? pd(s) : s; return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}` };
  const hm = d => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const brl = v => (+v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const DS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'], DL = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'], MS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const mesNome = r => { const [y, m] = r.split('-'); return MS[m - 1] + '/' + y };
  function fnv(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0 } return h >>> 0 }
  function seedStatus(id, date) { const h = fnv(id + '|' + date) % 100; return h < 82 ? 'P' : h < 92 ? 'F' : 'J' }
  const at = (d, t) => { const [h, m] = t.split(':'); const x = new Date(d); x.setHours(+h, +m, 0, 0); return x };
  const TODAY = () => ymd(new Date()), MES = () => TODAY().slice(0, 7);
  const uid = () => Math.random().toString(36).slice(2, 7) + Date.now().toString(36).slice(-4);
  const CATS = ['Sub-7', 'Sub-9', 'Sub-11', 'Sub-13', 'Sub-15', 'Sub-17'];
  const CAMPOS = ['Campo 1 • Grama sintética', 'Campo 2 • Grama natural', 'Quadra coberta'];
  const ESPEC = ['Técnico de linha', 'Preparador de goleiros', 'Preparador físico', 'Auxiliar técnico'];
  const DCATS = ['Aluguel de campo', 'Salários', 'Material esportivo', 'Uniformes', 'Arbitragem e inscrições', 'Manutenção', 'Outros'];
  const FORMAS = ['Pix', 'Dinheiro', 'Cartão de crédito', 'Cartão de débito', 'Transferência'];
  const ETIPOS = ['Aula extra', 'Avaliação', 'Reunião', 'Amistoso', 'Evento'];
  const ECOR = { 'Aula extra': '#22d3ee', 'Avaliação': '#fbbf24', 'Reunião': '#a78bfa', 'Amistoso': '#f472b6', 'Evento': '#60a5fa', treino: '#10b981', jogo: '#f87171' };
  const FASES = ['Fase de grupos', 'Oitavas', 'Quartas', 'Semifinal', 'Final'];
  const MOTIVOS = ['Mudança de cidade', 'Motivo financeiro', 'Horário incompatível', 'Saúde', 'Outro'];
  const CORES = ['var(--av-1)', 'var(--av-2)', 'var(--av-3)', 'var(--av-4)', 'var(--av-5)', 'var(--av-6)'];
  const ini = n => String(n).trim().split(/\s+/).filter(Boolean).map((p, i, a) => i === 0 || i === a.length - 1 ? p[0] : '').join('').slice(0, 2).toUpperCase();
  const cor = id => CORES[fnv(id) % CORES.length];

  /* ---------- DADOS DE EXEMPLO ---------- */
  const seed = AP.seed;
  const EMPTY = () => ({ profs: [], turmas: [], alunos: [], cob: [], desp: [], eventos: [], camps: [], avisos: [], reg: {}, cancel: {}, just: {}, comp: {}, cheg: {} });
  let st = EMPTY(); try { Object.assign(st, JSON.parse(localStorage.getItem(SK) || '{}')) } catch (e) { }
  let conn = 'connecting', dbFresh = false;
  const save = () => { try { localStorage.setItem(SK, JSON.stringify(st)) } catch (e) { } sync.push(st) };
  let selC = null; try { selC = JSON.parse(localStorage.getItem('arenapro_sel') || 'null') } catch (e) { }
  const saveSel = () => { try { localStorage.setItem('arenapro_sel', JSON.stringify(selC)) } catch (e) { } };
  const ui = { aStatus: 'ativo', aBusca: '', aTurma: '', finTab: 'resumo', finMes: MES(), cobSt: '', cobBusca: '', despMes: MES() };

  /* ---------- CONSULTAS ---------- */
  const turma = id => st.turmas.find(t => t.id === id), prof = id => st.profs.find(p => p.id === id), aluno = id => st.alunos.find(a => a.id === id);
  const ativos = () => st.alunos.filter(a => a.status === 'ativo');
  const daTurma = t => ativos().filter(a => a.turma === t);
  const tNome = id => turma(id)?.nome || 'Sem turma';
  const sk = (t, d) => t + '|' + d;
  const status = (a, t, d) => AP.presenca(st, a, t, d);
  function sessoes(t, dias) { const T = turma(t); if (!T) return []; const out = [], now = new Date(); for (let i = 0; i < dias; i++) { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i); const k = ymd(d); if (T.dias.includes(d.getDay()) && !st.cancel[sk(t, k)] && (i > 0 || at(d, T.ini) <= now || st.reg[sk(t, k)])) out.push(k) } return out }
  function freq(a) { let p = 0, f = 0; const h = []; for (const d of sessoes(a.turma, 60)) { const r = status(a, a.turma, d); if (!r) continue; h.push({ d, s: r.s }); if (r.s === 'P') p++; else if (r.s === 'F') f++ } return { pct: p + f ? Math.round(p * 100 / (p + f)) : 100, h, n: p + f } }
  const cst = c => c.status === 'paga' ? 'paga' : c.status === 'cancelada' ? 'cancelada' : c.venc < TODAY() ? 'atrasada' : 'aberta';
  const CST = { paga: ['Paga', 'sP'], aberta: ['Em aberto', 'sC'], atrasada: ['Atrasada', 'sF'], cancelada: ['Cancelada', 'sA'] };
  const devendo = a => st.cob.some(c => c.aluno === a.id && cst(c) === 'atrasada');
  function meses() { const out = []; const d = new Date(2026, 6, 1), fim = pd(MES() + '-01'); fim.setMonth(fim.getMonth() + 1); while (d <= fim) { out.push(ymd(d).slice(0, 7)); d.setMonth(d.getMonth() + 1) } return out.reverse() }
  const opts = (arr, cur) => arr.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}" ${String(v) === String(cur) ? 'selected' : ''}>${esc(l)}</option>` }).join('');
  const seg = (name, list, cur) => `<div class="seg" data-seg="${name}" role="group">${list.map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${v === cur}">${l}</button>`).join('')}</div>`;
  const fl = (label, input, req) => `<label class="fl"><span class="lbl">${label}${req ? ' <span class="req">*</span>' : ''}</span>${input}</label>`;
  const vh = (t, p, act = '') => `<div class="vh"><div><h2>${t}</h2>${p ? `<p>${p}</p>` : ''}</div>${act}</div>`;
  const ICON = { plus: APIcons.svg('plus') };

  /* ---------- UI GERAL ---------- */
  function toast(m, undo) { const t = $('#toast'); $('#tmsg').textContent = m; const u = $('#tundo'); u.hidden = !undo; u.onclick = () => { undo(); t.classList.remove('on') }; t.classList.add('on'); clearTimeout(toast.k); toast.k = setTimeout(() => t.classList.remove('on'), undo ? 6000 : 2600) }
  let sheetFrom = null;
  function openSheet(html) {
    const pan = $('#shpan'), sh = $('#sh'); if (!sh.classList.contains('on')) sheetFrom = document.activeElement;
    pan.innerHTML = `<button type="button" class="sheet-x" data-close aria-label="Fechar">${APIcons.svg('x')}</button>` + html;
    const t = pan.querySelector('h3'); sh.setAttribute('aria-label', t ? t.textContent : 'Detalhes');
    sh.classList.add('on'); pan.scrollTop = 0;
    const first = pan.querySelector('form input:not([type=hidden]),form select,form textarea') || pan.querySelector('.btn.pri') || pan.querySelector('.sheet-x');
    setTimeout(() => first && first.focus({ preventScroll: true }), 30);
  }
  function closeSheet() { const sh = $('#sh'); if (!sh.classList.contains('on')) return; sh.classList.remove('on'); const f = sheetFrom; sheetFrom = null; if (f && document.contains(f) && f.focus) f.focus({ preventScroll: true }) }
  document.addEventListener('keydown', e => {
    if (e.key !== 'Tab' || !$('#sh').classList.contains('on')) return;
    const f = [...$('#shpan').querySelectorAll('a[href],button:not([disabled]),input:not([type=hidden]):not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])')].filter(x => x.offsetParent !== null);
    if (!f.length) return; const a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus() } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus() }
  });
  function confirmar(titulo, msg, label, fn) { openSheet(`<h3>${esc(titulo)}</h3><p class="sub">${msg}</p><div class="btns"><button class="btn" data-close>Voltar</button><button class="btn solid-danger" id="okc">${esc(label)}</button></div>`); $('#okc').onclick = () => { closeSheet(); fn() } }
  function mudar(msg, fn) { const snap = JSON.stringify(st); fn(); save(); rerender(); toast(msg, () => { st = JSON.parse(snap); save(); rerender(); toast('Alteração desfeita') }) }
  function rerender() { route(true) }

  /* ---------- INÍCIO ---------- */
  function vInicio() {
    const now = new Date(), hj = TODAY(), ts = st.turmas.filter(t => t.dias.includes(now.getDay()) && !st.cancel[sk(t.id, hj)]);
    let pres = 0, esp = 0; ts.forEach(t => { const l = daTurma(t.id); esp += l.length; pres += l.filter(a => status(a, t.id, hj)?.s === 'P').length });
    const cm = st.cob.filter(c => c.ref === MES() && c.status !== 'cancelada'), rec = cm.filter(c => c.status === 'paga').reduce((x, c) => x + c.valor, 0), total = cm.reduce((x, c) => x + c.valor, 0);
    const atr = st.cob.filter(c => cst(c) === 'atrasada');
    const prox = agendaItens(7).filter(x => x.k !== 'treino').slice(0, 4);
    const al = ativos().map(a => ({ a, f: freq(a) })).filter(x => (x.f.n >= 4 && x.f.pct < 75) || devendo(x.a));
    if (!st.alunos.length && !st.turmas.length && conn !== 'connecting' && conn !== 'slow') return `${vh('Bem-vindo ao ArenaPro', 'O banco da escolinha está vazio')}
  <div class="card"><p style="margin:0 0 var(--s-3)">Comece com os dados de exemplo (3 turmas, 18 alunos, professores, agenda, campeonatos e financeiro) para testar os dois apps, ou cadastre tudo do zero.</p>
  <div class="btns"><button class="btn pri" data-act="seed">Carregar dados de exemplo</button><a class="btn" href="#turmas">Começar do zero</a></div></div>`;
    const pend = Object.entries(st.comp).filter(([k, v]) => v && v.status === 'analise' && st.cob.find(c => c.id === k)), fav = Object.entries(st.just).filter(([k]) => k.split('|')[1] >= hj).map(([k, v]) => ({ a: aluno(k.split('|')[0]), d: k.split('|')[1], v })).filter(x => x.a).sort((x, y) => x.d.localeCompare(y.d));
    return `${vh(`${DL[now.getDay()]}, ${now.getDate()} de ${MS[now.getMonth()]}`, 'Resumo da escolinha hoje')}
  <div class="stack">${pend.length || fav.length ? `<div class="card hl"><div class="h3"><h3>Recebido do app dos alunos</h3></div>
   ${pend.map(([k, v]) => { const c = st.cob.find(x => x.id === k), a = aluno(c.aluno); return `<button class="row" data-cob="${esc(k)}"><span class="av" style="background:${cor(c.aluno)}">${ini(a?.nome || '?')}</span><span class="tx"><b>${esc(a?.nome || c.aluno)} enviou comprovante</b><small>${esc(c.desc)} • ${brl(c.valor)} • ${br(v.at.slice(0, 10))}</small></span><span class="pill sC">Conferir</span></button>` }).join('')}
   ${fav.map(x => `<button class="row" data-aluno="${esc(x.a.id)}"><span class="av" style="background:${cor(x.a.id)}">${ini(x.a.nome)}</span><span class="tx"><b>${esc(x.a.nome)} avisou falta</b><small>${DS[pd(x.d).getDay()]} ${br(x.d)} • ${esc(tNome(x.a.turma))} • ${esc(x.v.motivo)}${x.v.obs ? ' — ' + esc(x.v.obs) : ''}</small></span><span class="pill sJ">Falta</span></button>`).join('')}</div>` : ''}
  <div class="kpi">
   <div class="card"><span class="lbl">Alunos ativos</span><b>${ativos().length}</b><span class="mu xs">${st.turmas.length} turmas · ${st.profs.length} professores</span></div>
   <div class="card"><span class="lbl">Presentes hoje</span><b>${pres}<small> / ${esp}</small></b></div>
   <div class="card"><span class="lbl">Recebido em ${MS[now.getMonth()]}</span><b>${brl(rec)}</b><div class="meter"><i style="width:${total ? rec / total * 100 : 0}%"></i></div></div>
   <div class="card"><span class="lbl">Em atraso</span><b class="${atr.length ? 'sF' : ''}">${brl(atr.reduce((x, c) => x + c.valor, 0))}</b><span class="mu xs">${atr.length} cobranças</span></div>
  </div>
  <div class="g3"><div class="card"><div class="h3"><h3>Treinos de hoje</h3><a class="link" href="#agenda" style="font-size:var(--fs-sm);font-weight:600;color:var(--text-2);text-decoration:none">Agenda</a></div>${ts.length ? ts.map(t => {
      const l = daTurma(t.id), p = l.filter(a => status(a, t.id, hj)?.s === 'P').length, sit = now < at(now, t.ini) ? 'Começa às ' + t.ini : now < at(now, t.fim) ? 'Em andamento' : 'Encerrado';
      return `<div class="row ses"><div class="hr">${t.ini}<small>${t.fim}</small></div><div class="tx"><b>${esc(t.nome)}</b><small>${sit} · ${p}/${l.length} presentes</small><div class="meter"><i style="width:${l.length ? p / l.length * 100 : 0}%"></i></div></div><button class="btn pri btn-sm" data-call="${t.id}">Chamada</button></div>`
    }).join('') : emptyIc('clock', 'Sem treinos hoje', 'Veja os próximos na agenda.')}</div>
  <div class="card"><div class="h3"><h3>Próximos 7 dias</h3></div>${prox.length ? prox.map(x => evHTML(x)).join('') : emptyIc('calendar', 'Nada além dos treinos', 'Eventos e jogos dos próximos 7 dias aparecem aqui.')}</div>
  <div class="card"><div class="h3"><h3>Precisa de atenção</h3>${al.length > 5 ? `<a href="#alunos" style="font-size:var(--fs-sm);font-weight:600;color:var(--text-2);text-decoration:none">+${al.length - 5}</a>` : ''}</div>${al.length ? al.slice(0, 5).map(({ a, f }) => `<button class="row" data-aluno="${a.id}"><span class="av" style="background:${cor(a.id)}">${ini(a.nome)}</span><span class="tx"><b>${esc(a.nome)}</b><small>${devendo(a) ? 'Mensalidade atrasada' : 'Frequência baixa'} · ${esc(tNome(a.turma))}</small></span>${devendo(a) ? '<span class="pill sF">Atrasada</span>' : `<span class="pill sJ">${f.pct}%</span>`}</button>`).join('') : emptyIc('check', 'Tudo em ordem', 'Sem mensalidade atrasada nem frequência baixa.')}</div></div></div>`;
  }

  /* ---------- ALUNOS ---------- */
  function vAlunos() {
    return `${vh('Alunos', `${ativos().length} ativos • ${st.alunos.length - ativos().length} cancelados`, `<button class="btn pri" data-act="novoAluno">${ICON.plus}Novo aluno</button>`)}
  <div class="tools"><input class="inp" type="search" id="abusca" placeholder="Buscar aluno" value="${esc(ui.aBusca)}" aria-label="Buscar aluno">
  <select class="inp" id="aturma" aria-label="Turma"><option value="">Todas as turmas</option>${opts(st.turmas.map(t => [t.id, t.nome]), ui.aTurma)}</select>
  ${seg('aStatus', [['ativo', 'Ativos'], ['cancelado', 'Cancelados'], ['todos', 'Todos']], ui.aStatus)}</div>
  <div class="card" id="alist"></div>`;
  }
  function listaAlunos() {
    const q = ui.aBusca.trim().toLowerCase();
    const l = st.alunos.filter(a => (ui.aStatus === 'todos' || a.status === ui.aStatus) && (!ui.aTurma || a.turma === ui.aTurma) && (!q || (a.nome + ' ' + a.id + ' ' + a.resp).toLowerCase().includes(q))).sort((x, y) => x.nome.localeCompare(y.nome));
    $('#alist').innerHTML = l.length ? `<div class="thead t-alu" aria-hidden="true"><span></span><span>Aluno</span><span>Matrícula</span><span>Turma</span><span>Responsável</span><span class="r">Situação</span></div>` + l.map(a => { const f = freq(a); return `<button class="row trow t-alu" data-aluno="${a.id}"><span class="av" style="background:${cor(a.id)}">${ini(a.nome)}</span><span class="tx"><b>${esc(a.nome)}</b><small class="m-only">${a.id} · ${esc(tNome(a.turma))}</small></span><span class="d-only mono">${a.id}</span><span class="d-only">${esc(tNome(a.turma))}</span><span class="d-only">${esc(a.resp || '—')}</span>${a.status === 'cancelado' ? '<span class="pill sA">Cancelado</span>' : devendo(a) ? '<span class="pill sF">Atrasada</span>' : `<span class="rt ${f.pct < 75 && f.n >= 4 ? 'sJ' : 'sP'}">${f.n ? f.pct + '%' : '—'}<small class="mu">presença</small></span>`}</button>` }).join('') : emptyIc('search', 'Nenhum aluno encontrado', 'Mude a busca, a turma ou o filtro de situação.');
  }
  function idade(n) { if (!n) return ''; const d = pd(n), h = new Date(); let i = h.getFullYear() - d.getFullYear(); if (h < new Date(h.getFullYear(), d.getMonth(), d.getDate())) i--; return i + ' anos' }
  function abrirAluno(id) {
    const a = aluno(id); if (!a) return; const T = turma(a.turma), f = freq(a), c = { P: 0, F: 0, J: 0 }; f.h.forEach(x => c[x.s]++);
    const ab = st.cob.filter(x => x.aluno === id && ['aberta', 'atrasada'].includes(cst(x)));
    openSheet(`<div class="sheet-head"><span class="av lg" style="background:${cor(a.id)}">${ini(a.nome)}</span><div><h3>${esc(a.nome)}</h3><div class="cluster" style="margin-top:var(--s-1)"><span class="mu sm">${a.id}</span>${a.status === 'cancelado' ? '<span class="pill sA">Cancelado</span>' : '<span class="pill sP">Ativo</span>'}</div></div></div>
  <dl class="dl"><dt>Nascimento</dt><dd>${br(a.nasc)}${a.nasc ? ' • ' + idade(a.nasc) : ''}</dd><dt>Responsável</dt><dd>${esc(a.resp)}</dd><dt>Telefone</dt><dd>${esc(a.tel) || '—'}</dd><dt>E-mail</dt><dd>${esc(a.email) || '—'}</dd>
  ${T ? `<dt>Horário</dt><dd>${T.dias.map(x => DS[x]).join('/')} ${T.ini}–${T.fim}</dd><dt>Professor</dt><dd>${esc(prof(T.prof)?.nome || '—')}</dd>` : ''}
  <dt>Carteirinha</dt><dd>${esc(a.pos || '—')} • camisa ${esc(a.camisa || '—')} • sangue ${esc(a.sangue || '—')}</dd><dt>Matrícula</dt><dd>desde ${br(a.desde)}</dd>${a.status === 'cancelado' ? `<dt>Cancelamento</dt><dd>${br(a.cancelEm)} • ${esc(a.motivo)}</dd>` : ''}
  <dt>Frequência</dt><dd><b class="${f.pct < 75 && f.n >= 4 ? 'sJ' : 'sP'}">${f.n ? f.pct + '%' : 'sem registros'}</b>${f.n ? ` • ${c.P} presenças, ${c.F} faltas, ${c.J} justificadas` : ''}</dd>
  <dt>Financeiro</dt><dd>${ab.length ? `<b class="sF">${brl(ab.reduce((x, y) => x + y.valor, 0))}</b> em aberto (${ab.length})` : '<span class="sP">Em dia</span>'}</dd>
  ${a.foto ? `<div style="margin:var(--s-2) 0"><img src="${a.foto}" alt="Foto do aluno" style="width:72px;height:72px;object-fit:cover;border-radius:12px;border:1px solid var(--line)"></div>` : ''}
  <dt>Atestado Médico</dt><dd><span class="pill ${APEval.medicalStatus(a.atestadoVal).status==='ok'?'sP':APEval.medicalStatus(a.atestadoVal).status==='alerta'?'sJ':'sF'}">${APEval.medicalStatus(a.atestadoVal).label}</span>${a.atestadoVal?' · até '+br(a.atestadoVal):''}</dd>
  ${a.convenio ? `<dt>Convênio</dt><dd>${esc(a.convenio)}</dd>` : ''}
  ${a.respCpf ? `<dt>CPF Responsável</dt><dd>${esc(a.respCpf)}</dd>` : ''}
  ${a.mae || a.pai ? `<dt>Filiação</dt><dd>${esc([a.mae, a.pai].filter(Boolean).join(' / '))}</dd>` : ''}
  ${a.endereco ? `<dt>Endereço</dt><dd>${esc(a.endereco)}</dd>` : ''}
  ${a.condicaoMedica || (a.anamnese && Object.values(a.anamnese).some(Boolean)) ? `<dt>Alertas / Anamnese</dt><dd>${a.condicaoMedica ? `<span class="pill sF">${esc(a.condicaoMedica)}</span> ` : ''}${a.anamnese ? Object.entries(a.anamnese).filter(([,v])=>v).map(([k])=>`<span class="pill sJ">${esc(k)}</span>`).join(' ') : ''}</dd>` : ''}
  ${a.plano ? `<dt>Plano / Contrato</dt><dd><span class="pill sC">${esc(a.plano)}</span></dd>` : ''}
  ${a.obs ? `<dt>Observações</dt><dd>${esc(a.obs)}</dd>` : ''}</dl>
  ${a.eval ? `<div class="card" style="margin:var(--s-3) 0;text-align:center"><div class="lbl">Evolução Técnica · Média <b>${APEval.average(a.eval)}/10</b></div>${APEval.radarSvg(a.eval, 190)}</div>` : ''}
  ${f.h.length ? `<div class="lbl">Últimos treinos (mais recente à direita)</div><div class="dots">${f.h.slice(0, 24).reverse().map(x => `<i class="${x.s}" title="${br(x.d)}"></i>`).join('')}</div>` : ''}
  <div class="btns"><button class="btn pri" data-act="pdfAluno" data-id="${a.id}">Gerar PDF (Contrato + Anamnese)</button><button class="btn" data-act="waAluno" data-id="${a.id}">WhatsApp</button></div>
  <div class="btns" style="margin-top:var(--s-2)"><button class="btn" data-act="evalAluno" data-id="${a.id}">Avaliar / Atestado</button><button class="btn" data-act="editAluno" data-id="${a.id}">Editar</button>${a.status === 'ativo' ? `<button class="btn" data-act="imprimirCarteirinha" data-id="${a.id}">${APIcons.svg('printer', 'sm')}Imprimir carteirinha</button>` : ''}</div>
  <div class="btns" style="margin-top:var(--s-2)">${a.status === 'ativo' ? `<button class="btn" data-act="cancelAluno" data-id="${a.id}">Cancelar matrícula</button>` : `<button class="btn pri" data-act="reativarAluno" data-id="${a.id}">Reativar</button>`}<button class="btn" data-act="avisoAluno" data-id="${a.id}">Enviar aviso</button><button class="btn dan" data-act="delAluno" data-id="${a.id}">Excluir</button></div>`);
  }
  function formAluno(id) {
    closeSheet();
    const a = id ? aluno(id) : { nome: '', nasc: '', turma: st.turmas[0]?.id || '', pos: '', camisa: '', sangue: '', foto: '', mae: '', pai: '', endereco: '', resp: '', respCpf: '', tel: '', email: '', convenio: '', condicaoMedica: '', anamnese: {}, plano: 'Anual — R$ 180,00/mês (12 meses)', declaracaoAceita: false, obs: '' };
    const an = a.anamnese || {};
    const host = $('#v-alunos');
    if (!host) return;
    host.innerHTML = `${vh(id ? 'Editar matrícula' : 'Nova matrícula', id ? a.id : 'Preencha os dados em tela cheia', `<button type="button" class="btn" id="btn-voltar-alunos">Voltar</button>`)}
  <div class="card">
  <div class="cluster" style="margin:0 0 var(--s-3);gap:8px">
    <button type="button" class="btn pri" id="tab-m1" style="flex:1">1. Dados Pessoais</button>
    <button type="button" class="btn" id="tab-m2" style="flex:1">2. Anamnese &amp; PDF</button>
  </div>
  <form id="f-aluno" data-id="${id || ''}">
  <div id="step-m1">
    <div style="display:flex;align-items:center;gap:14px;padding:12px;margin-bottom:var(--s-3);border:1px solid var(--line);border-radius:var(--r-md,12px);background:var(--bg-2,rgba(0,0,0,.03))">
      <div id="foto-prev" style="width:56px;height:56px;border-radius:12px;overflow:hidden;border:1px solid var(--line);display:grid;place-items:center;background:var(--surface);flex-shrink:0">${a.foto ? `<img src="${a.foto}" alt="Foto" style="width:100%;height:100%;object-fit:cover">` : `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`}</div>
      <div style="flex:1;min-width:0">
        <div class="sm" style="font-weight:600">Foto do aluno</div>
        <div class="xs mu">Opcional · aparece no prontuário e carteirinha</div>
      </div>
      <button type="button" class="btn" id="foto-btn">${a.foto ? 'Trocar' : 'Escolher'}</button>
      <input type="file" id="foto-inp" accept="image/*" hidden>
      <input type="hidden" name="foto" id="foto-val" value="${esc(a.foto || '')}">
    </div>
    ${fl('Nome completo', `<input class="inp" name="nome" required maxlength="80" value="${esc(a.nome)}">`, 1)}
    <div class="f2">${fl('Nascimento', `<input class="inp" type="date" name="nasc" value="${esc(a.nasc)}">`)}${fl('Turma', `<select class="inp" name="turma" required>${opts(st.turmas.map(t => [t.id, `${t.nome} (${daTurma(t.id).length}/${t.vagas})`]), a.turma)}</select>`, 1)}</div>
    <div class="f2">${fl('Posição', `<select class="inp" name="pos">${opts(['', 'Goleiro', 'Zagueiro', 'Lateral', 'Volante', 'Meia', 'Meia-atacante', 'Ponta', 'Atacante'].map(x => [x, x || '—']), a.pos || '')}</select>`)}${fl('Nº da camisa', `<input class="inp" name="camisa" inputmode="numeric" maxlength="3" value="${esc(a.camisa || '')}">`)}</div>
    <div class="f2">${fl('Tipo sanguíneo', `<select class="inp" name="sangue">${opts(['', 'O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map(x => [x, x || 'Não informado']), a.sangue || '')}</select>`)}${fl('Convênio médico', `<input class="inp" name="convenio" maxlength="60" value="${esc(a.convenio || '')}" placeholder="Ex.: Unimed">`)}</div>
    ${fl('Nome da mãe', `<input class="inp" name="mae" maxlength="80" value="${esc(a.mae || '')}">`)}
    ${fl('Nome do pai', `<input class="inp" name="pai" maxlength="80" value="${esc(a.pai || '')}">`)}
    ${fl('Responsável legal', `<input class="inp" name="resp" required maxlength="80" value="${esc(a.resp)}">`, 1)}
    ${fl('CPF do responsável', `<input class="inp" name="respCpf" maxlength="18" value="${esc(a.respCpf || '')}" placeholder="000.000.000-00">`)}
    ${fl('Telefone / WhatsApp', `<input class="inp" name="tel" type="tel" inputmode="tel" maxlength="20" value="${esc(a.tel)}" placeholder="(11) 90000-0000">`)}
    ${fl('E-mail', `<input class="inp" name="email" type="email" maxlength="80" value="${esc(a.email)}">`)}
    ${fl('Endereço completo', `<input class="inp" name="endereco" maxlength="160" value="${esc(a.endereco || '')}" placeholder="Rua, número, bairro, cidade - UF">`)}
    ${fl('Modalidade do contrato', `<select class="inp" name="plano">${opts([
      ['Anual — R$ 180,00/mês (12 meses)', 'Anual — R$ 180,00/mês (12 meses)'],
      ['Semestral — R$ 200,00/mês (6 meses)', 'Semestral — R$ 200,00/mês (6 meses)'],
      ['Mensal — R$ 220,00/mês (avulso)', 'Mensal — R$ 220,00/mês (avulso)'],
    ], a.plano || 'Anual — R$ 180,00/mês (12 meses)')}</select>`)}
    <div class="btns" style="margin-top:var(--s-3)"><button type="button" class="btn" id="btn-cancel-m1">Cancelar</button><button type="button" class="btn pri" id="btn-ir-m2">Próximo: Anamnese</button></div>
  </div>
  <div id="step-m2" hidden>
    <div class="card" style="margin:0 0 var(--s-2);padding:var(--s-3)">
      <div class="lbl" style="margin-bottom:var(--s-2)">Ficha de Anamnese Esportiva</div>
      <label class="sw"><span><b class="sm">Histórico cardíaco / sopro</b></span><input type="checkbox" name="an_cardiaco" role="switch" ${an.cardiaco ? 'checked' : ''}></label>
      <label class="sw"><span><b class="sm">Asma / bronquite / respiratório</b></span><input type="checkbox" name="an_respiratorio" role="switch" ${an.respiratorio ? 'checked' : ''}></label>
      <label class="sw"><span><b class="sm">Alergia (medicamento / alimento)</b></span><input type="checkbox" name="an_alergia" role="switch" ${an.alergia ? 'checked' : ''}></label>
      <label class="sw"><span><b class="sm">Uso contínuo de medicação</b></span><input type="checkbox" name="an_medicacao" role="switch" ${an.medicacao ? 'checked' : ''}></label>
      <label class="sw"><span><b class="sm">Fratura / luxação / cirurgia</b></span><input type="checkbox" name="an_lesao" role="switch" ${an.lesao ? 'checked' : ''}></label>
      <label class="sw"><span><b class="sm">Restrição médica para esporte</b></span><input type="checkbox" name="an_restricao" role="switch" ${an.restricao ? 'checked' : ''}></label>
      ${fl('Detalhe da condição médica / cuidados (gera Alerta Médico)', `<input class="inp" name="condicaoMedica" maxlength="160" value="${esc(a.condicaoMedica || '')}" placeholder="Ex.: Asma leve, alergia a dipirona...">`)}
    </div>
    ${fl('Observações clínicas / emergência', `<textarea class="inp" name="obs" maxlength="300">${esc(a.obs)}</textarea>`)}
    <label class="sw"><span><b class="sm">Declaração de Anamnese e Contrato</b><br><span class="mu sm">Pronto para imprimir ou assinar no GOV.BR</span></span><input type="checkbox" name="declaracaoAceita" role="switch" ${a.declaracaoAceita ? 'checked' : ''}></label>
    ${id ? '' : `<label class="sw"><span><b class="sm">Gerar mensalidade deste mês</b><br><span class="mu sm">Valor do plano escolhido, vence dia 10</span></span><input type="checkbox" name="gerar" role="switch" checked></label>`}
    <input type="hidden" name="exportarPdf" id="exp-pdf-flag" value="">
    <div class="err" id="ferr"></div>
    <div class="btns" style="margin-top:var(--s-3)"><button type="button" class="btn" id="btn-voltar-m1">Voltar</button><button type="submit" class="btn">Salvar</button><button type="button" class="btn pri" id="btn-salvar-pdf">Salvar e Exportar PDF</button></div>
  </div></form></div>`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const ir = n => {
      $('#step-m1').hidden = n !== 1;
      $('#step-m2').hidden = n !== 2;
      $('#tab-m1').classList.toggle('pri', n === 1);
      $('#tab-m2').classList.toggle('pri', n === 2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    $('#btn-voltar-alunos')?.addEventListener('click', () => rerender());
    $('#btn-cancel-m1')?.addEventListener('click', () => rerender());
    $('#tab-m1')?.addEventListener('click', () => ir(1));
    $('#tab-m2')?.addEventListener('click', () => ir(2));
    $('#btn-ir-m2')?.addEventListener('click', () => ir(2));
    $('#btn-voltar-m1')?.addEventListener('click', () => ir(1));
    $('#btn-salvar-pdf')?.addEventListener('click', () => { $('#exp-pdf-flag').value = '1'; $('#f-aluno')?.requestSubmit(); });
    $('#foto-btn')?.addEventListener('click', () => $('#foto-inp')?.click());
    $('#foto-inp')?.addEventListener('change', e => {
      const f = e.target.files?.[0]; if (!f) return;
      const r = new FileReader(); r.onload = () => {
        const url = String(r.result || '');
        $('#foto-val').value = url;
        const prev = $('#foto-prev');
        if (prev) prev.innerHTML = `<img src="${url}" alt="Foto" style="width:100%;height:100%;object-fit:cover">`;
        const btn = $('#foto-btn');
        if (btn) btn.textContent = 'Trocar';
      }; r.readAsDataURL(f);
    });
  }
  function salvarAluno(f) {
    const d = Object.fromEntries(new FormData(f)), id = f.dataset.id, T = turma(d.turma);
    if (!d.nome.trim() || !d.resp.trim()) return $('#ferr').textContent = 'Preencha nome e responsável na Etapa 1.';
    if (T && daTurma(T.id).filter(x => x.id !== id).length >= T.vagas) return $('#ferr').textContent = `A turma ${T.nome} está lotada (${T.vagas} vagas). Aumente as vagas ou escolha outra turma.`;
    const anamnese = { cardiaco: !!d.an_cardiaco, respiratorio: !!d.an_respiratorio, alergia: !!d.an_alergia, medicacao: !!d.an_medicacao, lesao: !!d.an_lesao, restricao: !!d.an_restricao };
    const valorPlano = d.plano?.startsWith('Anual') ? 180 : d.plano?.startsWith('Semestral') ? 200 : d.plano?.startsWith('Mensal') ? 220 : (T?.valor || 180);
    const campos = { nome: d.nome.trim(), nasc: d.nasc, turma: d.turma, pos: d.pos, camisa: d.camisa.trim(), sangue: d.sangue, foto: d.foto || '', mae: (d.mae || '').trim(), pai: (d.pai || '').trim(), endereco: (d.endereco || '').trim(), convenio: (d.convenio || '').trim(), condicaoMedica: (d.condicaoMedica || '').trim(), anamnese, plano: d.plano || 'Anual — R$ 180,00/mês (12 meses)', resp: d.resp.trim(), respCpf: (d.respCpf || '').trim(), tel: d.tel.trim(), email: d.email.trim(), declaracaoAceita: !!d.declaracaoAceita, obs: d.obs.trim() };
    let targetId = id;
    if (id) { Object.assign(aluno(id), campos); save(); closeSheet(); rerender(); toast('Aluno atualizado'); }
    else {
      const n = Math.max(1000, ...st.alunos.map(a => +a.id.slice(3) || 0)) + 1; targetId = 'AP-' + n;
      st.alunos.push({ id: targetId, ...campos, status: 'ativo', desde: TODAY() });
      if (d.gerar && T) st.cob.push({ id: uid(), aluno: targetId, ref: MES(), desc: `Mensalidade ${mesNome(MES())} (${campos.plano.split(' ')[0]})`, valor: valorPlano, venc: MES() + '-10' < TODAY() ? TODAY() : MES() + '-10', status: 'aberta', pagoEm: '', forma: '' });
      save(); closeSheet(); rerender(); toast(`${campos.nome} cadastrado • ${targetId}`);
    }
    if (d.exportarPdf === '1' && targetId) ACT.pdfAluno({ id: targetId });
  }
  function cancelarAluno(id) {
    const a = aluno(id);
    openSheet(`<h3>Cancelar matrícula</h3><p class="mu" style="margin:0">${esc(a.nome)} sai das listas de chamada. O histórico fica guardado e dá para reativar depois.</p>
  <form id="f-cancel" data-id="${id}">${fl('Motivo', `<select class="inp" name="motivo">${opts(MOTIVOS)}</select>`)}${fl('Data do cancelamento', `<input class="inp" type="date" name="data" value="${TODAY()}">`)}
  <label class="sw"><span><b class="sm">Cancelar cobranças em aberto</b><br><span class="mu sm">Mensalidades ainda não pagas deixam de ser cobradas</span></span><input type="checkbox" name="cob" role="switch" checked></label>
  <div class="btns"><button type="button" class="btn" data-close>Voltar</button><button class="btn pri">Confirmar cancelamento</button></div></form>`)
  }

  /* ---------- TURMAS ---------- */
  function vTurmas() {
    const dias = [1, 2, 3, 4, 5, 6];
    return `${vh('Turmas e horários', `${st.turmas.length} turmas • ${ativos().length} alunos`, `<button class="btn pri" data-act="novaTurma">${ICON.plus}Nova turma</button>`)}
  <div class="stack"><div class="card"><div class="h3"><h3>Grade da semana</h3></div><div class="grade">${dias.map(d => `<div class="cel"><div class="dh">${DS[d]}</div>${st.turmas.filter(t => t.dias.includes(d)).sort((a, b) => a.ini.localeCompare(b.ini)).map(t => `<div class="gch"><b>${t.ini}</b>${esc(t.nome)}</div>`).join('') || '<span class="none">—</span>'}</div>`).join('')}</div></div>
  <div class="gx">${st.turmas.map(t => {
      const n = daTurma(t.id).length; return `<div class="card tcard"><div class="tt"><div><h4>${esc(t.nome)}</h4><div class="meta">${t.dias.map(x => DS[x]).join('/')} · ${t.ini}–${t.fim}</div><div class="meta">${esc(prof(t.prof)?.nome || 'Sem professor')}</div></div><span class="pill sC">${esc(t.cat)}</span></div>
   <div><div class="occ"><span class="mu">${n} de ${t.vagas} vagas</span><b class="num">${brl(t.valor)}/mês</b></div><div class="meter" style="margin-top:var(--s-2)"><i style="width:${Math.min(100, n / t.vagas * 100)}%;${n >= t.vagas ? 'background:var(--red-400)' : ''}"></i></div></div>
   <div class="ac"><button class="btn" data-act="verTurma" data-id="${t.id}">Alunos</button><button class="btn" data-act="editTurma" data-id="${t.id}">Editar</button><button class="btn dan" data-act="delTurma" data-id="${t.id}" aria-label="Excluir turma">${APIcons.svg('trash')}</button></div></div>`
    }).join('') || emptyIc('calendar', 'Nenhuma turma', 'Crie a primeira turma para montar a grade.')}</div></div>`;
  }
  let diasSel = [];
  function formTurma(id) {
    const t = id ? turma(id) : { nome: '', cat: 'Sub-11', dias: [], ini: '09:00', fim: '10:00', campo: CAMPOS[0], prof: st.profs[0]?.id || '', vagas: 18, valor: 180 }; diasSel = [...t.dias];
    openSheet(`<h3>${id ? 'Editar turma' : 'Nova turma'}</h3><form id="f-turma" data-id="${id || ''}">
  <div class="f2">${fl('Nome da turma', `<input class="inp" name="nome" required maxlength="40" value="${esc(t.nome)}" placeholder="Sub-11 Manhã">`, 1)}${fl('Categoria', `<select class="inp" name="cat">${opts(CATS, t.cat)}</select>`)}</div>
  <div class="fl"><span class="lbl">Dias da semana <span class="req">*</span></span><div class="chips" id="dchips">${[1, 2, 3, 4, 5, 6, 0].map(d => `<button type="button" data-d="${d}" aria-pressed="${t.dias.includes(d)}">${DS[d]}</button>`).join('')}</div></div>
  <div class="f2">${fl('Início', `<input class="inp" type="time" name="ini" required value="${t.ini}">`, 1)}${fl('Fim', `<input class="inp" type="time" name="fim" required value="${t.fim}">`, 1)}</div>
  ${fl('Local', `<select class="inp" name="campo">${opts(CAMPOS, t.campo)}</select>`)}
  ${fl('Professor', `<select class="inp" name="prof"><option value="">Sem professor</option>${opts(st.profs.map(p => [p.id, p.nome]), t.prof)}</select>`)}
  <div class="f2">${fl('Vagas', `<input class="inp" type="number" name="vagas" min="1" max="60" required value="${t.vagas}">`, 1)}${fl('Mensalidade (R$)', `<input class="inp" type="number" name="valor" min="0" step="0.01" required value="${t.valor}">`, 1)}</div>
  <div class="err" id="ferr"></div><div class="btns"><button type="button" class="btn" data-close>Cancelar</button><button class="btn pri">Salvar</button></div></form>`);
  }
  function salvarTurma(f) {
    const d = Object.fromEntries(new FormData(f)), id = f.dataset.id, e = $('#ferr');
    if (!d.nome.trim()) return e.textContent = 'Dê um nome à turma.'; if (!diasSel.length) return e.textContent = 'Escolha pelo menos um dia.'; if (d.fim <= d.ini) return e.textContent = 'O horário de fim precisa ser depois do início.';
    const choque = st.turmas.find(t => t.id !== id && t.campo === d.campo && t.dias.some(x => diasSel.includes(x)) && d.ini < t.fim && t.ini < d.fim);
    if (choque) return e.textContent = `Conflito: ${choque.nome} usa ${d.campo} em ${choque.dias.filter(x => diasSel.includes(x)).map(x => DS[x]).join('/')} das ${choque.ini} às ${choque.fim}.`;
    const pc = d.prof && st.turmas.find(t => t.id !== id && t.prof === d.prof && t.dias.some(x => diasSel.includes(x)) && d.ini < t.fim && t.ini < d.fim);
    if (pc) return e.textContent = `${prof(d.prof).nome} já dá aula para ${pc.nome} nesse horário.`;
    const ocup = id ? daTurma(id).length : 0; if (+d.vagas < ocup) return e.textContent = `A turma tem ${ocup} alunos; as vagas não podem ser menos que isso.`;
    const c = { nome: d.nome.trim(), cat: d.cat, dias: [...diasSel].sort(), ini: d.ini, fim: d.fim, campo: d.campo, prof: d.prof, vagas: +d.vagas, valor: +d.valor };
    if (id) Object.assign(turma(id), c); else st.turmas.push({ id: 't' + uid(), ...c });
    save(); closeSheet(); rerender(); toast(id ? 'Turma atualizada' : 'Turma criada');
  }

  /* ---------- PROFESSORES ---------- */
  function vProfs() {
    return `${vh('Professores', `${st.profs.length} no quadro`, `<button class="btn pri" data-act="novoProf">${ICON.plus}Novo professor</button>`)}
  <div class="gx">${st.profs.map(p => {
      const ts = st.turmas.filter(t => t.prof === p.id); return `<div class="card tcard"><div class="sheet-head"><span class="av" style="background:${cor(p.id)}">${ini(p.nome)}</span><div><h4>${esc(p.nome)}</h4><div class="meta">${esc(p.espec)}</div></div></div>
  <div class="meta">${ts.length ? ts.map(t => esc(t.nome)).join(', ') + ` · ${ts.reduce((x, t) => x + daTurma(t.id).length, 0)} alunos` : 'Sem turma atribuída'}</div>
  <div class="meta">${esc(p.tel) || 'Sem telefone'}</div>
  <div class="ac"><button class="btn" data-act="editProf" data-id="${p.id}">Editar</button><button class="btn dan" data-act="delProf" data-id="${p.id}">Excluir</button></div></div>`
    }).join('') || emptyIc('user', 'Nenhum professor cadastrado', 'Cadastre quem dá aula para atribuir às turmas.')}</div>`;
  }
  function formProf(id) {
    const p = id ? prof(id) : { nome: '', tel: '', email: '', cref: '', espec: ESPEC[0] };
    openSheet(`<h3>${id ? 'Editar professor' : 'Novo professor'}</h3><form id="f-prof" data-id="${id || ''}">
  ${fl('Nome completo', `<input class="inp" name="nome" required maxlength="80" value="${esc(p.nome)}">`, 1)}
  ${fl('Função', `<select class="inp" name="espec">${opts(ESPEC, p.espec)}</select>`)}
  <div class="f2">${fl('Telefone', `<input class="inp" name="tel" type="tel" maxlength="20" value="${esc(p.tel)}">`)}${fl('CREF', `<input class="inp" name="cref" maxlength="20" value="${esc(p.cref)}">`)}</div>
  ${fl('E-mail', `<input class="inp" name="email" type="email" maxlength="80" value="${esc(p.email)}">`)}
  <div class="err" id="ferr"></div><div class="btns"><button type="button" class="btn" data-close>Cancelar</button><button class="btn pri">Salvar</button></div></form>`)
  }

  /* ---------- AGENDA ---------- */
  function agendaItens(n) {
    const out = []; for (let i = 0; i < n; i++) {
      const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i); const k = ymd(d);
      st.turmas.filter(t => t.dias.includes(d.getDay())).forEach(t => out.push({ k: 'treino', d: k, ini: t.ini, fim: t.fim, t: t.id, titulo: 'Treino ' + t.nome, sub: `${t.campo} • ${prof(t.prof)?.nome || 'sem professor'}`, cx: st.cancel[sk(t.id, k)] }));
      st.eventos.filter(e => e.data === k).forEach(e => out.push({ k: 'evento', d: k, ini: e.ini, fim: e.fim, id: e.id, titulo: e.titulo, sub: `${e.tipo} • ${e.turma ? tNome(e.turma) : 'Todas as turmas'} • ${e.local}`, cor: ECOR[e.tipo] }));
      st.camps.forEach(c => c.jogos.filter(j => j.data === k).forEach(j => out.push({ k: 'jogo', d: k, ini: j.hora, id: c.id, titulo: `${c.nome}: ArenaPro x ${j.adv}`, sub: `${j.fase} • ${j.mando === 'Casa' ? 'em casa' : 'fora'} • ${tNome(c.turma)}` })))
    }
    return out.sort((a, b) => (a.d + a.ini).localeCompare(b.d + b.ini));
  }
  function evHTML(x, noDay) {
    const c = x.k === 'treino' ? ECOR.treino : x.k === 'jogo' ? ECOR.jogo : x.cor; const dd = pd(x.d);
    return `<button class="ev ${x.cx ? 'cx' : ''}" data-ag="${x.k}" data-id="${x.id || x.t}" data-d="${x.d}"><span class="bar" style="background:${c}"></span><span class="tm">${x.ini}</span><span class="tx"><b>${esc(x.titulo)}</b><small>${noDay || x.d === TODAY() ? '' : DS[dd.getDay()] + ' ' + br(dd).slice(0, 5) + ' • '}${x.cx ? 'Cancelado: ' + esc(x.cx) : esc(x.sub)}</small></span></button>`
  }
  function vAgenda() {
    const it = agendaItens(21), g = {}; it.forEach(x => (g[x.d] = g[x.d] || []).push(x));
    return `${vh('Agenda', `Próximas 3 semanas • ${st.eventos.filter(e => e.data >= TODAY()).length} eventos marcados`, `<button class="btn pri" data-act="novoEvento">${ICON.plus}Novo evento</button>`)}
  <div class="leg" style="margin:-4px 0 var(--s-4)"><span><i style="background:${ECOR.treino}"></i>Treino</span><span><i style="background:${ECOR.jogo}"></i>Jogo</span><span><i style="background:${ECOR['Aula extra']}"></i>Aula extra</span><span><i style="background:${ECOR['Avaliação']}"></i>Avaliação</span><span><i style="background:${ECOR.Reunião}"></i>Reunião</span></div>
  <div class="ag-grid">${Object.entries(g).map(([d, l]) => { const dd = pd(d); return `<section class="dayg"><div class="dayh">${d === TODAY() ? 'Hoje • ' : ''}${DL[dd.getDay()]}, ${dd.getDate()} de ${MS[dd.getMonth()]}</div>${l.map(x => evHTML(x, 1)).join('')}</section>` }).join('') || emptyIc('calendar', 'Agenda vazia', 'Sem treinos nem eventos nas próximas 3 semanas.')}</div>`;
  }
  function formEvento(id) {
    const e = id ? st.eventos.find(x => x.id === id) : { titulo: '', tipo: 'Aula extra', turma: '', data: TODAY(), ini: '09:00', fim: '10:00', local: CAMPOS[0] };
    openSheet(`<h3>${id ? 'Editar evento' : 'Novo evento'}</h3><form id="f-evento" data-id="${id || ''}">
  ${fl('Título', `<input class="inp" name="titulo" required maxlength="60" value="${esc(e.titulo)}" placeholder="Treino de reposição">`, 1)}
  <div class="f2">${fl('Tipo', `<select class="inp" name="tipo">${opts(ETIPOS, e.tipo)}</select>`)}${fl('Turma', `<select class="inp" name="turma"><option value="">Todas as turmas</option>${opts(st.turmas.map(t => [t.id, t.nome]), e.turma)}</select>`)}</div>
  ${fl('Data', `<input class="inp" type="date" name="data" required value="${e.data}">`, 1)}
  <div class="f2">${fl('Início', `<input class="inp" type="time" name="ini" required value="${e.ini}">`, 1)}${fl('Fim', `<input class="inp" type="time" name="fim" required value="${e.fim}">`, 1)}</div>
  ${fl('Local', `<input class="inp" name="local" maxlength="60" list="locais" value="${esc(e.local)}"><datalist id="locais">${CAMPOS.map(c => `<option value="${esc(c)}">`).join('')}</datalist>`)}
  <label class="sw"><span><b class="sm">Avisar os alunos</b><br><span class="mu sm">Envia um aviso para a turma escolhida</span></span><input type="checkbox" name="avisar" role="switch" ${id ? '' : 'checked'}></label>
  <div class="err" id="ferr"></div><div class="btns">${id ? `<button type="button" class="btn dan" data-act="delEvento" data-id="${id}">Excluir</button>` : ''}<button type="button" class="btn" data-close>Cancelar</button><button class="btn pri">Salvar</button></div></form>`)
  }
  function abrirTreino(t, d) {
    const T = turma(t), c = st.cancel[sk(t, d)];
    openSheet(`<h3>Treino ${esc(T.nome)}</h3><p class="mu" style="margin:0">${DL[pd(d).getDay()]}, ${br(d)} • ${T.ini}–${T.fim} • ${esc(T.campo)}</p>
  ${c ? `<p class="err">Cancelado: ${esc(c)}</p><div class="btns"><button class="btn" data-close>Fechar</button><button class="btn pri" data-act="reativarTreino" data-id="${t}" data-d="${d}">Reativar treino</button></div>`
        : `<form id="f-cxtreino" data-t="${t}" data-d="${d}">${fl('Motivo do cancelamento', `<select class="inp" name="motivo">${opts(['Chuva forte', 'Feriado', 'Campo em manutenção', 'Evento da escolinha', 'Outro'])}</select>`)}
  <label class="sw"><span><b class="sm">Avisar a turma</b></span><input type="checkbox" name="avisar" role="switch" checked></label>
  <div class="btns"><button type="button" class="btn" data-call="${t}" data-d="${d}">Abrir chamada</button><button class="btn dan">Cancelar treino</button></div></form>`}`)
  }

  /* ---------- CAMPEONATOS ---------- */
  function campSit(c) { const h = TODAY(); return h < c.ini ? ['Em breve', 'sC'] : h > c.fim ? ['Encerrado', 'sA'] : ['Em andamento', 'sP'] }
  function camp(c) { const j = c.jogos.filter(x => x.gp !== '' && x.gc !== ''); return { v: j.filter(x => +x.gp > +x.gc).length, e: j.filter(x => +x.gp === +x.gc).length, d: j.filter(x => +x.gp < +x.gc).length, gp: j.reduce((s, x) => s + +x.gp, 0), gc: j.reduce((s, x) => s + +x.gc, 0) } }
  function vCamps() {
    return `${vh('Campeonatos', `${st.camps.length} competições`, `<button class="btn pri" data-act="novoCamp">${ICON.plus}Novo campeonato</button>`)}
  <div class="gx">${st.camps.map(c => {
      const [s, k] = campSit(c), r = camp(c), pr = c.jogos.filter(j => j.gp === '' && j.data >= TODAY()).sort((a, b) => a.data.localeCompare(b.data))[0];
      return `<div class="card tcard"><div class="tt"><div><h4>${esc(c.nome)}</h4><div class="meta">${esc(tNome(c.turma))} • ${esc(c.local)}<br>${br(c.ini)} a ${br(c.fim)}</div></div><span class="pill ${k}">${s}</span></div>
  <div class="rec"><span class="w"><b>${r.v}</b> vitórias</span><span class="d"><b>${r.e}</b> empates</span><span class="l"><b>${r.d}</b> derrotas</span><span class="mu">Gols ${r.gp}–${r.gc}</span></div>
  ${pr ? `<div class="meta">Próximo: ${br(pr.data).slice(0, 5)} ${pr.hora} x ${esc(pr.adv)} (${esc(pr.fase)})</div>` : ''}
  <div class="ac"><button class="btn pri" data-act="verCamp" data-id="${c.id}">Jogos e placares</button><button class="btn" data-act="editCamp" data-id="${c.id}">Editar</button></div></div>`
    }).join('') || emptyIc('trophy', 'Nenhum campeonato', 'Cadastre uma competição para lançar jogos e placares.')}</div>`;
  }
  function abrirCamp(id) {
    const c = st.camps.find(x => x.id === id); const j = [...c.jogos].sort((a, b) => a.data.localeCompare(b.data));
    openSheet(`<h3>${esc(c.nome)}</h3><p class="mu sm" style="margin:0">${esc(tNome(c.turma))} • ${esc(c.local)}</p>
  <div style="margin-top:var(--s-3)">${j.map(x => `<button class="score" data-act="editJogo" data-id="${c.id}" data-j="${x.id}"><span class="tx"><b>ArenaPro x ${esc(x.adv)}</b><small>${br(x.data)} ${x.hora} • ${esc(x.fase)} • ${x.mando}</small></span><span class="pl ${x.gp === '' ? 'mu' : +x.gp > +x.gc ? 'sP' : +x.gp < +x.gc ? 'sF' : ''}">${x.gp === '' ? '—' : x.gp + ' x ' + x.gc}</span></button>`).join('') || '<p class="empty">Nenhum jogo cadastrado.</p>'}</div>
  <div class="btns"><button class="btn" data-close>Fechar</button><button class="btn pri" data-act="novoJogo" data-id="${c.id}">${ICON.plus}Adicionar jogo</button></div>`)
  }
  function formCamp(id) {
    const c = id ? st.camps.find(x => x.id === id) : { nome: '', turma: st.turmas[0]?.id, local: '', ini: TODAY(), fim: TODAY() };
    openSheet(`<h3>${id ? 'Editar campeonato' : 'Novo campeonato'}</h3><form id="f-camp" data-id="${id || ''}">
  ${fl('Nome', `<input class="inp" name="nome" required maxlength="60" value="${esc(c.nome)}">`, 1)}
  ${fl('Turma que disputa', `<select class="inp" name="turma">${opts(st.turmas.map(t => [t.id, t.nome]), c.turma)}</select>`)}
  ${fl('Local / sede', `<input class="inp" name="local" maxlength="60" value="${esc(c.local)}">`)}
  <div class="f2">${fl('Início', `<input class="inp" type="date" name="ini" required value="${c.ini}">`, 1)}${fl('Fim', `<input class="inp" type="date" name="fim" required value="${c.fim}">`, 1)}</div>
  ${id ? '' : fl('Taxa de inscrição (R$, opcional)', `<input class="inp" type="number" name="taxa" min="0" step="0.01" placeholder="Lança como despesa">`)}
  <div class="err" id="ferr"></div><div class="btns">${id ? `<button type="button" class="btn dan" data-act="delCamp" data-id="${id}">Excluir</button>` : ''}<button type="button" class="btn" data-close>Cancelar</button><button class="btn pri">Salvar</button></div></form>`)
  }
  function formJogo(cid, jid) {
    const c = st.camps.find(x => x.id === cid), j = jid ? c.jogos.find(x => x.id === jid) : { data: TODAY(), hora: '09:00', adv: '', mando: 'Casa', fase: FASES[0], gp: '', gc: '' };
    openSheet(`<h3>${jid ? 'Jogo' : 'Novo jogo'} • ${esc(c.nome)}</h3><form id="f-jogo" data-c="${cid}" data-id="${jid || ''}">
  ${fl('Adversário', `<input class="inp" name="adv" required maxlength="50" value="${esc(j.adv)}">`, 1)}
  <div class="f2">${fl('Data', `<input class="inp" type="date" name="data" required value="${j.data}">`, 1)}${fl('Hora', `<input class="inp" type="time" name="hora" required value="${j.hora}">`, 1)}</div>
  <div class="f2">${fl('Fase', `<select class="inp" name="fase">${opts(FASES, j.fase)}</select>`)}<div class="fl"><span class="lbl">Mando</span>${seg('mando', [['Casa', 'Casa'], ['Fora', 'Fora']], j.mando)}<input type="hidden" name="mando" value="${j.mando}"></div></div>
  <div class="f2">${fl('Gols ArenaPro', `<input class="inp" type="number" name="gp" min="0" max="99" value="${j.gp}" placeholder="—">`)}${fl('Gols adversário', `<input class="inp" type="number" name="gc" min="0" max="99" value="${j.gc}" placeholder="—">`)}</div>
  <p class="mu sm">Deixe o placar em branco até o jogo acontecer.</p>
  <div class="btns">${jid ? `<button type="button" class="btn dan" data-act="delJogo" data-id="${cid}" data-j="${jid}">Excluir</button>` : ''}<button type="button" class="btn" data-act="verCamp" data-id="${cid}">Voltar</button><button class="btn pri">Salvar</button></div></form>`)
  }

  /* ---------- AVISOS ---------- */
  let comp = null;
  function vAvisos() {
    return `${vh('Avisos', `${st.avisos.length} enviados`, `<button class="btn pri" data-act="novoAviso">${ICON.plus}Novo aviso</button>`)}
  <div class="card">${[...st.avisos].sort((a, b) => b.em.localeCompare(a.em)).map(v => `<div class="row" style="align-items:flex-start"><span class="av" style="background:${v.dest === 'todos' ? '#22d3ee' : '#34d399'}">${APIcons.svg('megaphone')}</span><span class="tx"><b>${esc(v.titulo)}</b><small class="clamp-2" style="white-space:normal">${esc(v.msg)}</small><small>${br(v.em.slice(0, 10))} · ${destTxt(v)}</small></span></div>`).join('') || emptyIc('megaphone', 'Nenhum aviso enviado', 'Os avisos chegam ao mural do app do aluno.')}</div>`;
  }
  function destTxt(v) { if (v.dest === 'todos') return `Todos (${v.alvo.length})`; if (v.dest === 'turmas') return `${v.turmas.map(tNome).join(', ')} (${v.alvo.length})`; return v.alvo.length === 1 ? esc(aluno(v.alvo[0])?.nome || '1 aluno') : `${v.alvo.length} alunos` }
  function formAviso(pre) {
    comp = Object.assign({ dest: 'turmas', turmas: [], alunos: [], ft: '', fq: '', titulo: '', msg: '' }, pre || {});
    openSheet(`<h3>Novo aviso</h3><form id="f-aviso">
  ${fl('Título', `<input class="inp" name="titulo" required maxlength="60" value="${esc(comp.titulo)}">`, 1)}
  ${fl('Mensagem', `<textarea class="inp" name="msg" required maxlength="500">${esc(comp.msg)}</textarea>`, 1)}
  <div class="fl"><span class="lbl">Enviar para</span>${seg('dest', [['turmas', 'Turmas'], ['alunos', 'Alunos'], ['todos', 'Todos']], comp.dest)}</div>
  <div id="destbox"></div>
  <p class="mu sm">Os alunos recebem no mural do app. Notificação no celular entra quando o app tiver servidor (Firebase).</p>
  <div class="err" id="ferr"></div><div class="btns"><button type="button" class="btn" data-close>Cancelar</button><button class="btn pri" id="benv">Enviar</button></div></form>`);
    destBox();
  }
  function alvo() { return comp.dest === 'todos' ? ativos().map(a => a.id) : comp.dest === 'turmas' ? ativos().filter(a => comp.turmas.includes(a.turma)).map(a => a.id) : comp.alunos }
  function destBox() {
    const b = $('#destbox'); if (!b) return;
    if (comp.dest === 'turmas') b.innerHTML = `<div class="chips" style="margin-top:var(--s-3)">${st.turmas.map(t => `<button type="button" data-tc="${t.id}" aria-pressed="${comp.turmas.includes(t.id)}">${esc(t.nome)} (${daTurma(t.id).length})</button>`).join('')}</div>`;
    else if (comp.dest === 'alunos') {
      const q = comp.fq.toLowerCase(), l = ativos().filter(a => (!comp.ft || a.turma === comp.ft) && (!q || a.nome.toLowerCase().includes(q)));
      b.innerHTML = `<div class="f2" style="margin-top:var(--s-3)"><input class="inp" type="search" id="cq" placeholder="Buscar aluno" value="${esc(comp.fq)}" aria-label="Buscar aluno"><select class="inp" id="cft" aria-label="Turma"><option value="">Todas as turmas</option>${opts(st.turmas.map(t => [t.id, t.nome]), comp.ft)}</select></div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:var(--s-2)"><span class="lbl">${comp.alunos.length} selecionados</span><button type="button" class="btn btn-sm" id="ctodos">Marcar todos da lista</button></div>
    <div id="clist" style="max-height:260px;overflow:auto;margin-top:var(--s-2)">${l.map(a => `<label class="chk"><input type="checkbox" data-ca="${a.id}" ${comp.alunos.includes(a.id) ? 'checked' : ''}><span>${esc(a.nome)} <span class="mu sm">• ${esc(tNome(a.turma))}</span></span></label>`).join('') || '<p class="empty">Nenhum aluno.</p>'}</div>`
    }
    else b.innerHTML = '';
    const n = alvo().length; $('#benv').textContent = n ? `Enviar para ${n} aluno${n > 1 ? 's' : ''}` : 'Enviar';
  }
  function enviarAviso(f) {
    const d = Object.fromEntries(new FormData(f)), a = alvo();
    if (!d.titulo.trim() || !d.msg.trim()) return $('#ferr').textContent = 'Preencha título e mensagem.'; if (!a.length) return $('#ferr').textContent = 'Escolha quem vai receber.';
    st.avisos.push({ id: uid(), titulo: d.titulo.trim(), msg: d.msg.trim(), dest: comp.dest, turmas: [...comp.turmas], alvo: a, em: TODAY() + 'T' + hm(new Date()) }); save(); closeSheet(); rerender(); toast(`Aviso enviado para ${a.length} aluno${a.length > 1 ? 's' : ''}`)
  }
  function avisoAuto(titulo, msg, turmaId) { const a = turmaId ? daTurma(turmaId).map(x => x.id) : ativos().map(x => x.id); if (a.length) st.avisos.push({ id: uid(), titulo, msg, dest: turmaId ? 'turmas' : 'todos', turmas: turmaId ? [turmaId] : [], alvo: a, em: TODAY() + 'T' + hm(new Date()) }) }

  /* ---------- FINANCEIRO ---------- */
  function vFin() {
    const tabs = seg('finTab', [['resumo', 'Resumo'], ['mens', 'Mensalidades'], ['desp', 'Despesas']], ui.finTab);
    let body = '';
    if (ui.finTab === 'resumo') {
      const m = ui.finMes, cm = st.cob.filter(c => c.ref === m && c.status !== 'cancelada');
      const recMes = st.cob.filter(c => c.status === 'paga' && c.pagoEm.startsWith(m)).reduce((x, c) => x + c.valor, 0);
      const aRec = cm.filter(c => cst(c) === 'aberta').reduce((x, c) => x + c.valor, 0), atr = st.cob.filter(c => cst(c) === 'atrasada'), atrV = atr.reduce((x, c) => x + c.valor, 0);
      const dm = st.desp.filter(x => x.data.startsWith(m)).reduce((s, x) => s + +x.valor, 0), saldo = recMes - dm;
      const ms = meses().filter(r => r <= MES()).slice(0, 6).reverse(), serie = ms.map(r => ({ r, in: st.cob.filter(c => c.status === 'paga' && c.pagoEm.startsWith(r)).reduce((x, c) => x + c.valor, 0), out: st.desp.filter(x => x.data.startsWith(r)).reduce((s, x) => s + +x.valor, 0) })), mx = Math.max(1, ...serie.flatMap(s => [s.in, s.out]));
      const dev = {}; atr.forEach(c => { dev[c.aluno] = (dev[c.aluno] || 0) + c.valor });
      const porCat = {}; st.desp.filter(x => x.data.startsWith(m)).forEach(x => porCat[x.cat] = (porCat[x.cat] || 0) + +x.valor);
      const pend = Object.entries(st.comp).filter(([k, v]) => v && v.status === 'analise' && st.cob.find(c => c.id === k));
      body = `<div class="tools" style="grid-template-columns:minmax(0,220px)"><select class="inp" id="fmes" aria-label="Mês">${opts(meses().map(r => [r, mesNome(r)]), m)}</select></div>
    <div class="stack">${pend.length ? `<div class="card hl"><div class="h3"><h3>Comprovantes para conferir</h3><span class="pill sC">${pend.length}</span></div>${pend.map(([k, v]) => { const c = st.cob.find(x => x.id === k), a = aluno(c.aluno); return `<button class="row" data-cob="${esc(k)}"><span class="av" style="background:${cor(c.aluno)}">${ini(a?.nome || '?')}</span><span class="tx"><b>${esc(a?.nome || c.aluno)}</b><small>${esc(c.desc)} • enviado ${br(v.at.slice(0, 10))} • ${esc(v.arq || 'arquivo')}</small></span><span class="rt">${brl(c.valor)}<small class="sC">Conferir</small></span></button>` }).join('')}</div>` : ''}<div class="kpi">
     <div class="card"><span class="lbl">Recebido no mês</span><b class="sP">${brl(recMes)}</b></div>
     <div class="card"><span class="lbl">A receber (no prazo)</span><b class="sC">${brl(aRec)}</b></div>
     <div class="card"><span class="lbl">Em atraso (total)</span><b class="sF">${brl(atrV)}</b><span class="mu sm">${Object.keys(dev).length} alunos</span></div>
     <div class="card"><span class="lbl">Saldo do mês</span><b class="${saldo < 0 ? 'sF' : ''}">${brl(saldo)}</b><span class="mu sm">despesas ${brl(dm)}</span></div></div>
    <div class="g2"><div class="card"><div class="h3"><h3>Entradas x saídas</h3><span class="lbl">últimos 6 meses</span></div><div class="bars">${serie.map(s => `<div class="bm"><b style="text-transform:capitalize">${MS[+s.r.slice(5) - 1].slice(0, 3)}</b><div class="bb"><i style="width:${s.in / mx * 100}%;background:var(--accent)"></i><span>${brl(s.in)}</span><i style="width:${s.out / mx * 100}%;background:var(--border-strong)"></i><span>${brl(s.out)}</span></div></div>`).join('')}</div><div class="leg"><span><i style="background:var(--accent)"></i>Recebido</span><span><i style="background:var(--border-strong)"></i>Despesas</span></div></div>
    <div class="stack"><div class="card"><div class="h3"><h3>Inadimplentes</h3></div>${Object.entries(dev).sort((a, b) => b[1] - a[1]).map(([id, v]) => { const a = aluno(id); return a ? `<div class="row"><span class="av" style="background:${cor(id)}">${ini(a.nome)}</span><span class="tx"><b>${esc(a.nome)}</b><small class="sF" style="font-weight:700">${brl(v)}</small></span><button class="btn btn-sm" data-act="cobrar" data-id="${id}">Cobrar</button></div>` : '' }).join('') || emptyIc('check', 'Ninguém em atraso', 'Todas as mensalidades vencidas estão pagas.')}</div>
    <div class="card"><div class="h3"><h3>Despesas por categoria</h3></div>${Object.entries(porCat).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<div class="catrow"><span>${esc(k)}</span><b class="num">${brl(v)}</b></div><div class="meter"><i style="width:${dm ? v / dm * 100 : 0}%"></i></div>`).join('') || emptyIc('wallet', 'Sem despesas no mês')}</div></div></div></div>`;
    } else if (ui.finTab === 'mens') {
      body = `<div class="tools"><input class="inp" type="search" id="cbusca" placeholder="Buscar aluno" value="${esc(ui.cobBusca)}" aria-label="Buscar aluno"><select class="inp" id="cmes" aria-label="Mês"><option value="">Todos os meses</option>${opts(meses().map(r => [r, mesNome(r)]), ui.finMes)}</select><select class="inp" id="cst" aria-label="Situação">${opts([['', 'Todas as situações'], ['aberta', 'Em aberto'], ['atrasada', 'Atrasadas'], ['paga', 'Pagas'], ['cancelada', 'Canceladas']], ui.cobSt)}</select></div>
    <div class="btns" style="margin:0 0 var(--s-3)"><button class="btn" data-act="gerarMes" title="Gerar mensalidades de ${mesNome(MES())}">Gerar do mês</button><button class="btn pri" data-act="novaCob">${ICON.plus}Avulsa</button></div>
    <div class="card" id="cobl"></div>`;
    } else {
      const m = ui.despMes, l = st.desp.filter(x => !m || x.data.startsWith(m)).sort((a, b) => b.data.localeCompare(a.data));
      body = `<div class="tools" style="grid-template-columns:minmax(0,220px) auto;justify-content:space-between"><select class="inp" id="dmes" aria-label="Mês"><option value="">Todos os meses</option>${opts(meses().map(r => [r, mesNome(r)]), m)}</select><button class="btn pri" data-act="novaDesp">${ICON.plus}Nova despesa</button></div>
    <div class="card"><div class="h3"><h3>${l.length} lançamentos</h3><b class="sF">${brl(l.reduce((s, x) => s + +x.valor, 0))}</b></div>${l.length ? `<div class="thead t-dsp" aria-hidden="true"><span>Descrição</span><span>Categoria</span><span>Data</span><span class="r">Valor</span></div>` + l.map(x => `<button class="row trow t-dsp" data-act="editDesp" data-id="${x.id}"><span class="tx"><b>${esc(x.desc)}</b><small class="m-only">${br(x.data)} • ${esc(x.cat)}</small></span><span class="d-only">${esc(x.cat)}</span><span class="d-only num">${br(x.data)}</span><span class="rt sF">${brl(x.valor)}</span></button>`).join('') : emptyIc('wallet', 'Nenhuma despesa', 'Lance as despesas para ver o saldo do mês.')}</div>`;
    }
    return `${vh('Financeiro', 'Mensalidades, recebimentos e despesas')}<div style="margin-bottom:var(--s-4)">${tabs}</div>${body}`;
  }
  function listaCob() {
    const q = ui.cobBusca.trim().toLowerCase(), l = st.cob.filter(c => (!ui.finMes || c.ref === ui.finMes) && (!ui.cobSt || cst(c) === ui.cobSt) && (!q || (aluno(c.aluno)?.nome || '').toLowerCase().includes(q))).sort((a, b) => ({ atrasada: 0, aberta: 1, paga: 2, cancelada: 3 }[cst(a)] - { atrasada: 0, aberta: 1, paga: 2, cancelada: 3 }[cst(b)]) || (aluno(a.aluno)?.nome || '').localeCompare(aluno(b.aluno)?.nome || ''));
    const tot = l.filter(c => c.status !== 'cancelada').reduce((s, c) => s + c.valor, 0), pg = l.filter(c => c.status === 'paga').reduce((s, c) => s + c.valor, 0);
    $('#cobl').innerHTML = `<div class="h3"><h3>${l.length} cobranças</h3><span class="lbl">${brl(pg)} pagos de ${brl(tot)}</span></div>` + (l.length ? `<div class="thead t-cob" aria-hidden="true"><span></span><span>Aluno</span><span>Descrição</span><span>Vencimento</span><span>Pagamento</span><span class="r">Valor</span><span>Situação</span></div>` + l.map(c => { const a = aluno(c.aluno), [t, k] = CST[cst(c)], cmp = st.comp[c.id]?.status === 'analise' && c.status !== 'paga', kk = cmp ? 'sC' : k, tt = cmp ? 'Comprovante' : t; return `<button class="row trow t-cob" data-cob="${c.id}"><span class="av" style="background:${cor(c.aluno)}">${ini(a?.nome || '?')}</span><span class="tx"><b>${esc(a?.nome || 'Aluno excluído')}</b><small class="m-only">${esc(c.desc)} • vence ${br(c.venc)}${c.status === 'paga' ? ` • pago ${br(c.pagoEm)} (${esc(c.forma)})` : ''}</small></span><span class="d-only">${esc(c.desc)}</span><span class="d-only num">${br(c.venc)}</span><span class="d-only">${c.status === 'paga' ? `${br(c.pagoEm)} · ${esc(c.forma)}` : '—'}</span><span class="d-only num r" style="text-align:right;font-weight:600">${brl(c.valor)}</span><span class="d-only"><span class="pill ${kk}">${tt}</span></span><span class="rt m-only">${brl(c.valor)}<small class="${kk}">${tt}</small></span></button>` }).join('') : emptyIc('wallet', 'Nenhuma cobrança com esses filtros', 'Mude o mês ou a situação, ou gere as mensalidades do mês.'));
  }
  function abrirCob(id) {
    const c = st.cob.find(x => x.id === id), a = aluno(c.aluno), s = cst(c), [t, k] = CST[s];
    openSheet(`<h3>${esc(c.desc)}</h3><p class="mu" style="margin:0">${esc(a?.nome || 'Aluno excluído')} • ${c.aluno}</p>
  <dl class="dl"><dt>Valor</dt><dd><b>${brl(c.valor)}</b></dd><dt>Vencimento</dt><dd>${br(c.venc)}</dd><dt>Situação</dt><dd><span class="pill ${k}">${t}</span></dd>${c.status === 'paga' ? `<dt>Pago em</dt><dd>${br(c.pagoEm)} • ${esc(c.forma)}</dd>` : ''}</dl>
  ${st.comp[id]?.status === 'analise' && c.status !== 'paga' ? `<div class="card" style="border-color:rgba(34,211,238,.45);margin-bottom:var(--s-3)"><b class="sC">Comprovante enviado pelo app do aluno</b><p class="mu sm" style="margin:var(--s-1) 0 0">${br(st.comp[id].at.slice(0, 10))} ${st.comp[id].at.slice(11, 16)} • arquivo ${esc(st.comp[id].arq || '')}</p><p class="mu sm" style="margin:var(--s-1) 0 0">Confira no extrato antes de confirmar. O arquivo em si chega quando o app tiver armazenamento de arquivos.</p>
   <div class="btns"><button class="btn dan" data-act="recusarComp" data-id="${id}">Recusar</button><button class="btn pri" data-act="okComp" data-id="${id}">Confirmar pagamento</button></div></div>` : ''}
  ${st.comp[id]?.status === 'recusado' && c.status !== 'paga' ? `<p class="err">Comprovante recusado: ${esc(st.comp[id].motivo)}</p>` : ''}
  ${['aberta', 'atrasada'].includes(s) ? `<form id="f-baixa" data-id="${id}"><div class="f2">${fl('Data do pagamento', `<input class="inp" type="date" name="data" value="${TODAY()}" max="${TODAY()}">`)}${fl('Forma', `<select class="inp" name="forma">${opts(FORMAS)}</select>`)}</div>${fl('Valor recebido (R$)', `<input class="inp" type="number" step="0.01" min="0" name="valor" value="${c.valor}">`)}
   <div class="btns"><button type="button" class="btn dan" data-act="cancelCob" data-id="${id}">Cancelar cobrança</button><button class="btn pri">Dar baixa</button></div></form>`
        : `<div class="btns">${c.status === 'paga' ? `<button class="btn" data-act="estornar" data-id="${id}">Estornar pagamento</button>` : `<button class="btn" data-act="reabrirCob" data-id="${id}">Reabrir cobrança</button>`}<button class="btn dan" data-act="delCob" data-id="${id}">Excluir</button></div>`}
  <div class="btns" style="margin-top:var(--s-2)"><button class="btn" data-close>Fechar</button></div>`)
  }
  function formCob() {
    openSheet(`<h3>Cobrança avulsa</h3><p class="mu sm" style="margin:0">Uniforme, festival, inscrição em campeonato…</p><form id="f-cob">
  ${fl('Aluno', `<input class="inp" name="aluno" list="alist2" required placeholder="Digite o nome ou código" autocomplete="off"><datalist id="alist2">${ativos().map(a => `<option value="${a.id} • ${esc(a.nome)}">`).join('')}</datalist>`, 1)}
  ${fl('Descrição', `<input class="inp" name="desc" required maxlength="60" placeholder="Uniforme 2027">`, 1)}
  <div class="f2">${fl('Valor (R$)', `<input class="inp" type="number" name="valor" step="0.01" min="0.01" required>`, 1)}${fl('Vencimento', `<input class="inp" type="date" name="venc" required value="${TODAY()}">`, 1)}</div>
  <div class="err" id="ferr"></div><div class="btns"><button type="button" class="btn" data-close>Cancelar</button><button class="btn pri">Lançar</button></div></form>`)
  }
  function formDesp(id) {
    const x = id ? st.desp.find(d => d.id === id) : { desc: '', cat: DCATS[0], valor: '', data: TODAY() };
    openSheet(`<h3>${id ? 'Editar despesa' : 'Nova despesa'}</h3><form id="f-desp" data-id="${id || ''}">
  ${fl('Descrição', `<input class="inp" name="desc" required maxlength="60" value="${esc(x.desc)}">`, 1)}
  ${fl('Categoria', `<select class="inp" name="cat">${opts(DCATS, x.cat)}</select>`)}
  <div class="f2">${fl('Valor (R$)', `<input class="inp" type="number" name="valor" step="0.01" min="0.01" required value="${x.valor}">`, 1)}${fl('Data', `<input class="inp" type="date" name="data" required value="${x.data}">`, 1)}</div>
  <div class="btns">${id ? `<button type="button" class="btn dan" data-act="delDesp" data-id="${id}">Excluir</button>` : ''}<button type="button" class="btn" data-close>Cancelar</button><button class="btn pri">Salvar</button></div></form>`)
  }

  /* ---------- MAIS / CONFIGURAÇÕES / HISTÓRICO ---------- */
  const GPREFS_KEY = 'arenapro_gestao_prefs';
  function getGPrefs() { try { return Object.assign({ somQr: true, vibracaoQr: true, alertaInadimplencia: true, confirmarExclusao: true }, JSON.parse(localStorage.getItem(GPREFS_KEY) || '{}')) } catch (e) { return { somQr: true, vibracaoQr: true, alertaInadimplencia: true, confirmarExclusao: true } } }
  function setGPref(k, v) { const p = getGPrefs(); p[k] = v; try { localStorage.setItem(GPREFS_KEY, JSON.stringify(p)) } catch (e) { } }
  function vConfig() {
    const p = getGPrefs(), club = APTheme.getClub(), mode = APTheme.getMode(), isFb = sync.mode() === 'firebase';
    const sw = (k, title, sub) => `<div class="cfg-row"><div class="cfg-row-txt"><b>${title}</b><small>${sub}</small></div><label class="cfg-toggle"><input aria-label="${title}" type="checkbox" data-gpref="${k}" ${p[k] ? 'checked' : ''}><span class="cfg-slider"></span></label></div>`;
    return `${vh('Configurações', 'Aparência, regras da escolinha, Pix e backup')}
  <div class="cfg-stack">
    <div class="cfg-card">
      <div class="cfg-head"><span class="cfg-ic">${APIcons.svg('palette', 'sm')}</span>Aparência e Identidade do Clube</div>
      <p class="cfg-sub">Defina as cores oficiais da escolinha e o modo claro/escuro do painel.</p>
      <div class="mode-seg" role="group" aria-label="Modo de cor">
        <button type="button" data-mode="light" aria-pressed="${mode === 'light'}">${APIcons.svg('sun', 'sm')}Campo Claro</button>
        <button type="button" data-mode="dark" aria-pressed="${mode === 'dark'}">${APIcons.svg('moon', 'sm')}Tático Escuro</button>
      </div>
      <div class="club-grid" role="group" aria-label="Tema do clube">
        ${APTheme.CLUBS.map(c => `<button type="button" class="club-card" data-club="${c.id}" aria-pressed="${club === c.id}">
          <span class="club-swatch" style="background:${c.color}">${club === c.id ? APIcons.svg('check', 'sm') : ''}</span>
          <span><b>${c.name}</b><small>${c.desc}</small></span>
        </button>`).join('')}
      </div>
    </div>
    <div class="cfg-card">
      <div class="cfg-head"><span class="cfg-ic">${APIcons.svg('sliders', 'sm')}</span>Regras da Escolinha e Chamada</div>
      ${SCAN ? sw('somQr', 'Alerta sonoro na leitura de QR', 'Emite bip de confirmação ao registrar presença') : ''}
      ${PHONE ? sw('vibracaoQr', 'Vibração tátil na chamada', 'Retorno físico no celular ao ler a carteirinha') : ''}
      ${sw('alertaInadimplencia', 'Aviso financeiro na chamada', 'Alerta discreto se houver mensalidade atrasada')}
      ${sw('confirmarExclusao', 'Proteção contra exclusão', 'Solicita confirmação antes de remover cadastros')}
    </div>
    <div class="cfg-card">
      <div class="cfg-head"><span class="cfg-ic">${APIcons.svg('wallet','sm')}</span>Pix da Escolinha</div>
      <p class="cfg-sub">Chave utilizada para gerar Pix Copia e Cola real nas cobranças.</p>
      <form id="f-pixcfg" class="stack stack-sm">
        <label class="fl"><span class="lbl">Chave Pix (CPF, CNPJ, E-mail, Celular ou Aleatória)</span><input class="inp" name="key" value="${esc((JSON.parse(localStorage.getItem('arenapro_pix_cfg')||'{}')).key||'')}" placeholder="escolinha@arenapro.com"></label>
        <div class="f2"><label class="fl"><span class="lbl">Recebedor</span><input class="inp" name="name" maxlength="25" value="${esc((JSON.parse(localStorage.getItem('arenapro_pix_cfg')||'{}')).name||'ARENAPRO ESCOLINHA')}"></label><label class="fl"><span class="lbl">Cidade</span><input class="inp" name="city" maxlength="15" value="${esc((JSON.parse(localStorage.getItem('arenapro_pix_cfg')||'{}')).city||'SAO PAULO')}"></label></div>
        <div class="cfg-actions"><button type="submit" class="btn pri">Salvar</button></div>
      </form>
    </div>
    <div class="cfg-card">
      <div class="cfg-head"><span class="cfg-ic">${APIcons.svg('database', 'sm')}</span>Backup e Relatórios</div>
      <p class="cfg-sub">Exporte cópia completa ou relatórios em CSV / impressão PDF.</p>
      <div class="cfg-actions">
        <button type="button" class="btn pri" data-act="exportJson">${APIcons.svg('download', 'sm')}Exportar</button>
        <button type="button" class="btn" data-act="importJson">${APIcons.svg('upload', 'sm')}Importar</button>
      </div>
      <div class="cfg-actions">
        <button type="button" class="btn" data-act="exportAlunosCsv">${APIcons.svg('download', 'sm')}Alunos</button>
        <button type="button" class="btn" data-act="exportFinCsv">${APIcons.svg('download', 'sm')}Financeiro</button>
        <button type="button" class="btn" data-act="printReport">${APIcons.svg('info', 'sm')}Imprimir</button>
      </div>
      <div class="cfg-actions">
        <button type="button" class="btn" data-act="clearCache">${APIcons.svg('refresh', 'sm')}Recarregar dados</button>
        <button type="button" class="btn dan" data-act="reset">${APIcons.svg('trash', 'sm')}Restaurar</button>
      </div>
    </div>
    <div class="cfg-card">
      <div class="cfg-head"><span class="cfg-ic">${APIcons.svg('shield','sm')}</span>Segurança e Acesso</div>
      <p class="cfg-sub">Usuário: <b>${esc(window.APAuthGate?.currentUser()||'—')}</b>${PHONE ? ` · Biometria: <b>${window.APSecurity2FA?.isBiometricEnabled()?'Ativa':'Desativada'}</b>` : ''} · 2 Etapas: <b>${window.APSecurity2FA?.is2FAEnabled()?'Ativa':'Desativada'}</b></p>
      <label class="fl"><span class="lbl">Bloquear sozinho após inatividade</span><select class="inp" id="autolockSel"><option value="0" ${(window.APAuthGate?.getAutoLockMinutes?.()||0)===0?'selected':''}>Desativado</option><option value="2" ${(window.APAuthGate?.getAutoLockMinutes?.()||0)===2?'selected':''}>2 minutos</option><option value="5" ${(window.APAuthGate?.getAutoLockMinutes?.()||0)===5?'selected':''}>5 minutos</option><option value="15" ${(window.APAuthGate?.getAutoLockMinutes?.()||0)===15?'selected':''}>15 minutos</option></select></label>
      <div class="cfg-actions">
        ${PHONE ? `<button type="button" class="btn" data-act="toggleBio">${APIcons.svg('shield','sm')}${window.APSecurity2FA?.isBiometricEnabled()?'Desativar biometria':'Ativar biometria'}</button>` : ''}
        <button type="button" class="btn" data-act="setup2FA">${APIcons.svg('qr','sm')}${window.APSecurity2FA?.is2FAEnabled()?'Desativar 2 etapas':'Ativar 2 etapas'}</button>
        <button type="button" class="btn" data-act="lockPin">${APIcons.svg('shield','sm')}${PHONE ? 'Bloquear com PIN' : 'Bloquear sessão'}</button>
        <button type="button" class="btn dan" data-act="logoutVault">${APIcons.svg('logout','sm')}Sair</button>
      </div>
    </div>
    ${PHONE ? `<div class="cfg-card">
      <div class="cfg-head"><span class="cfg-ic">${APIcons.svg('smartphone', 'sm')}</span>Aplicativo no Celular</div>
      <p class="cfg-sub">${window.APPwa?.isStandalone?.() ? 'Aplicativo instalado em modo tela cheia.' : 'Instale na tela inicial ou force a atualização para a versão mais recente.'}</p>
      <div class="cfg-actions">
        <button type="button" class="btn pri" data-act="pwaInstall">${APIcons.svg('download', 'sm')}${window.APPwa?.isStandalone?.() ? 'Instalado' : 'Instalar'}</button>
        <button type="button" class="btn" data-act="pwaUpdate">${APIcons.svg('refresh', 'sm')}Atualizar o aplicativo</button>
      </div>
    </div>` : ''}
    <div class="cfg-card">
      <div class="cfg-head"><span class="cfg-ic">${APIcons.svg('info', 'sm')}</span>Sobre o Sistema</div>
      <div class="cfg-meta">
        <div><span>Versão</span><b>v3.6.0</b></div>
        <div><span>Alunos</span><b>${st.alunos.length}</b></div>
        <div><span>Turmas</span><b>${st.turmas.length}</b></div>
        <div><span>Professores</span><b>${st.profs.length}</b></div>
      </div>
    </div>
  </div>`;
  }
  function vMais() {
    const T = [['turmas', 'Turmas e horários', `${st.turmas.length} turmas`, APIcons.path('calendar')], ['professores', 'Professores', `${st.profs.length} no quadro`, APIcons.path('user')], ['agenda', 'Agenda', 'aulas e eventos', APIcons.path('clock')], ['campeonatos', 'Campeonatos', `${st.camps.length} competições`, APIcons.path('trophy')], ['avisos', 'Avisos', `${st.avisos.length} enviados`, APIcons.path('megaphone')], ['historico', 'Histórico de presença', 'últimas 3 semanas', APIcons.path('chart')], ['configuracoes', 'Configurações', 'temas, regras e backup', APIcons.path('settings')]];
    return `${vh('Mais', 'Todos os módulos da escolinha')}<div class="tiles">${T.map(([h, t, s, p]) => `<a class="tile" href="#${h}"><span class="ic"><svg class="i" viewBox="0 0 24 24">${p}</svg></span><b>${t}</b><small>${s}</small></a>`).join('')}</div>`
  }
  function vHist() {
    const all = []; st.turmas.forEach(t => sessoes(t.id, 21).forEach(d => all.push({ t: t.id, d }))); all.sort((x, y) => y.d.localeCompare(x.d));
    return `${vh('Histórico de presença', 'Últimas 3 semanas')}<div class="card">${all.map(({ t, d }) => {
      const T = turma(t), l = daTurma(t), rs = l.map(a => ({ a, r: status(a, t, d) })), p = rs.filter(x => x.r?.s === 'P').length, dd = pd(d);
      return `<div class="hist"><button class="hd" aria-expanded="false"><span class="tx"><b>${esc(T.nome)}</b><small>${DS[dd.getDay()]} ${br(dd)} • ${T.ini}</small><div class="meter"><i style="width:${l.length ? p / l.length * 100 : 0}%"></i></div></span><b style="white-space:nowrap">${p}/${l.length}</b></button>
    <div class="bd">${rs.map(({ a, r }) => `<span class="${r ? 's' + r.s : 'sA'}">${esc(a.nome.split(' ')[0])} • ${r ? { P: 'Presente', F: 'Falta', J: 'Justificada' }[r.s] : 'sem registro'}</span>`).join('')}</div></div>`
    }).join('') || '<p class="empty">Sem treinos no período.</p>'}</div>`;
  }

  /* ---------- CHAMADA ---------- */
  function defaultSel() { const now = new Date(), ts = st.turmas.filter(t => t.dias.includes(now.getDay())); const t = ts.find(t => at(now, t.fim) > now) || ts[ts.length - 1] || st.turmas[0]; return { t: t?.id, d: TODAY() } }
  function sel() { if (!selC || !turma(selC.t)) { selC = defaultSel(); saveSel() } return selC }
  /* Abas da chamada: qr da turma | ler carteirinha (só celular/tablet) | digitar código. A lista fica sempre visível. */
  const cTab = { v: 'turma' };
  function setTab(name, silent) {
    if (name === 'ler' && !SCAN) name = 'turma';
    if (cTab.v === 'ler' && name !== 'ler' && stream) pararCamera();
    cTab.v = name;
    [['turma', 'tab-turma', 'pn-turma'], ['ler', 'tab-ler', 'pn-ler'], ['codigo', 'bcod', 'pn-codigo']].forEach(([k, tb, pn]) => {
      const t = $('#' + tb), on = k === name; if (!t) return;
      t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; $('#' + pn).hidden = !on;
    });
    if (name === 'codigo' && !silent) $('#mcod').focus();
    if (name === 'turma') renderTurmaQr();
  }
  function vChamada() { const s = sel(); $('#cturma').innerHTML = st.turmas.map(T => `<option value="${T.id}" ${T.id === s.t ? 'selected' : ''}>${esc(T.nome)} • ${T.dias.map(x => DS[x]).join('/')} ${T.ini}</option>`).join(''); $('#cdata').value = s.d; setTab(cTab.v, true); renderRoll() }

  /* ---------- QR DA TURMA (o aluno lê no celular dele) ---------- */
  function qrSvg(texto) { const q = qrcode(0, 'M'); q.addData(texto); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }) }
  let tqLast = '';
  function renderTurmaQr() {
    if (!$('#tqr')) return;
    const { t, d } = sel(), T = turma(t); let motivo = '', q = null;
    if (!T) motivo = 'Cadastre uma turma primeiro.';
    else if (d !== TODAY()) motivo = `O QR da turma vale só no dia do treino, e esta chamada é de ${br(d)}. Escolha a data de hoje, ou marque pela lista ou digitando o código.`;
    else if (st.cancel[sk(t, d)]) motivo = 'Este treino foi cancelado. Não há QR para mostrar.';
    else if (typeof qrcode !== 'function' || !window.APCheckin) motivo = 'Não foi possível carregar o gerador de QR. Recarregue a página.';
    else { q = APCheckin.buildTurmaPayload({ turma: t, date: d, hora: T.ini, nowMs: Date.now() }); if (!q) motivo = 'Não foi possível gerar o QR desta turma. Confira o horário da turma no cadastro.' }
    $('#tqshow').hidden = !!motivo; $('#tqmsg').hidden = !motivo; $('#tqmsg').textContent = motivo;
    $('#tqfull').disabled = !!motivo;
    if (motivo) { tqLast = ''; $('#tqr').innerHTML = ''; $('#tqr2').innerHTML = ''; $('#tqr').removeAttribute('data-payload'); if (!$('#tfull').hidden) fecharTelaCheia(); return }
    if (q.payload !== tqLast) { tqLast = q.payload; const svg = qrSvg(q.payload); $('#tqr').innerHTML = svg; $('#tqr2').innerHTML = svg; $('#tqr').dataset.payload = q.payload }
    const dd = pd(d), info = `${T.nome} • ${DS[dd.getDay()]} ${br(dd)} • ${T.ini}`;
    $('#tqinfo').textContent = info; $('#tqfname').textContent = T.nome; $('#tqfsub').textContent = `${DS[dd.getDay()]} ${br(dd)} • ${T.ini}`;
    $('#tqbar').style.width = (q.renovaEm / APCheckin.TURMA_STEP_S * 100) + '%';
    $('#tqtime').textContent = $('#tqftime').textContent = `Renova em ${q.renovaEm}s`;
  }
  let tfFrom = null;
  function abrirTelaCheia() {
    if ($('#tqshow').hidden) return; tfFrom = document.activeElement; $('#tfull').hidden = false; $('#tfclose').focus();
    try { document.documentElement.requestFullscreen?.().catch(() => { }) } catch (e) { }
  }
  function fecharTelaCheia() {
    if ($('#tfull').hidden) return; $('#tfull').hidden = true;
    try { document.fullscreenElement && document.exitFullscreen() } catch (e) { }
    if (tfFrom && document.contains(tfFrom)) tfFrom.focus({ preventScroll: true }); tfFrom = null;
  }

  /* ---------- LISTA DA CHAMADA ---------- */
  const rollRows = () => { const { t, d } = sel(), reg = st.reg[sk(t, d)] || {}; return [...daTurma(t), ...Object.keys(reg).map(aluno).filter(a => a && a.turma !== t)] };
  const seenCheg = new Set(); let rollKey = '';
  function renderRoll(flashId) {
    const { t, d } = sel(), T = turma(t); if (!T) { $('#roll').innerHTML = '<li class="mu">Cadastre uma turma primeiro.</li>'; $('#chbar').hidden = true; return }
    const lista = daTurma(t), rows = rollRows(), arr = a => APCheckin.arrivalState(st, a.id, t, d);
    const p = rows.filter(a => status(a, t, d)?.s === 'P').length, dd = pd(d);
    $('#pcount').textContent = `${p}/${lista.length}`; $('#pmeter')?.setAttribute('aria-valuenow', lista.length ? Math.round(Math.min(100, p / lista.length * 100)) : 0); $('#pbar').style.width = (lista.length ? Math.min(100, p / lista.length * 100) : 0) + '%';
    $('#pinfo').textContent = `${DS[dd.getDay()]} ${br(dd)}${st.cancel[sk(t, d)] ? ' • treino cancelado' : T.dias.includes(dd.getDay()) ? '' : ' • fora do dia da turma'}`;
    const MN = { qr: 'QR ao vivo', foto: 'foto do QR', codigo: 'código digitado', manual: 'manual', aviso: 'aviso', cart: 'carteirinha', turma: 'QR da turma' };
    // "Chegou": o aluno leu o QR da turma, mas só o professor grava a presença oficial.
    const pend = APCheckin.pendingArrivals(rows.map(a => a.id), st, t, d), nCheg = rows.filter(a => arr(a).estado === 'chegou').length;
    const nc = pend.confirmar.length;
    $('#chbar').hidden = !nCheg;
    $('#chtxt').textContent = nCheg ? `${nCheg} ${nCheg === 1 ? 'aluno chegou' : 'alunos chegaram'} pelo QR da turma e ${nCheg === 1 ? 'aguarda' : 'aguardam'} a sua confirmação.` : '';
    $('#bconf').hidden = !nc; $('#bconf').textContent = `Confirmar ${nc} que ${nc === 1 ? 'chegou' : 'chegaram'}`;
    // avisa (leitor de tela e destaque na linha) só quem acabou de chegar, sem repetir no primeiro desenho da chamada
    const key = t + '|' + d, novos = [];
    rows.forEach(a => { const k = key + '|' + a.id; if (arr(a).estado === 'chegou') { if (!seenCheg.has(k) && rollKey === key) novos.push(a) ; seenCheg.add(k) } });
    rollKey = key;
    if (novos.length) $('#chlive').textContent = novos.map(a => `${a.nome} chegou às ${arr(a).h}`).join('. ');
    const foco = document.activeElement && document.activeElement.closest && document.activeElement.closest('#roll') ? { id: document.activeElement.closest('li')?.dataset.id, s: document.activeElement.dataset.s } : null;
    $('#roll').innerHTML = rows.map(a => {
      const r = status(a, t, d), rep = a.turma !== t, ar = arr(a), chegou = ar.estado === 'chegou', novo = novos.includes(a);
      let sit;
      if (r) { sit = r.s === 'P' ? 'Presente' + (r.h ? ' às ' + r.h : '') + ' • ' + MN[r.m || 'manual'] : r.m === 'aviso' ? `<span class="sJ">Avisou falta pelo app: ${esc(r.motivo)}${r.obs ? ' — ' + esc(r.obs) : ''}</span>` : { F: 'Falta', J: 'Justificada' }[r.s]; if (r.s !== 'P' && ar.chegouH) sit += ` • <span class="sC">chegou às ${ar.chegouH}</span>` }
      else sit = chegou ? `<span class="sC">Chegou às ${ar.h}</span> • aguardando` : 'Aguardando';
      return `<li data-id="${a.id}" class="${a.id === flashId || novo ? 'flash' : ''}${chegou ? ' chegou' : ''}"><span class="av" style="background:${cor(a.id)}">${ini(a.nome)}</span><div class="nm"><b><span class="n">${esc(a.nome)}</span>${rep ? ' <span class="pill sJ">Reposição</span>' : ''}${devendo(a) ? ' <span class="pill sF">Mensalidade</span>' : ''}</b><small>${a.id} • ${sit}</small></div>
    <div class="sg" role="group" aria-label="Situação de ${esc(a.nome)}">${['P', 'F', 'J'].map(k => `<button data-s="${k}" aria-pressed="${r?.s === k}"${k === 'P' && chegou && !r ? ' class="sug" aria-label="Confirmar presença de ' + esc(a.nome) + ' (chegou às ' + ar.h + ')"' : ''}>${{ P: 'Presente', F: 'Falta', J: 'Justificada' }[k]}</button>`).join('')}</div></li>`
    }).join('') || '<li class="mu">Nenhum aluno ativo nesta turma.</li>';
    if (foco && foco.id) $(`#roll li[data-id="${foco.id}"] button[data-s="${foco.s}"]`)?.focus({ preventScroll: true });
  }
  function setStatus(id, s, m, h, semSalvar) { const { t, d } = sel(), k = sk(t, d); st.reg[k] = st.reg[k] || {}; st.reg[k][id] = { s, m, h: h || hm(new Date()) }; if (!semSalvar) save() }
  let ac = null;
  function beep(ok) { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = ok ? 880 : 220; o.connect(g); g.connect(ac.destination); g.gain.setValueAtTime(.18, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + .25); o.start(); o.stop(ac.currentTime + .26) } catch (e) { } try { navigator.vibrate?.(ok ? 80 : [60, 60, 60]) } catch (e) { } }
  let resT;
  function result(kind, titulo, msg, alerta, quem) {
    const ic = kind === 'ok' ? '<path d="M20 6L9 17l-5-5"/>' : kind === 'wa' ? '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>' : '<path d="M18 6L6 18M6 6l12 12"/>';
    $('#resbx').className = 'bx ' + kind; const face = quem ? `<div class="rq" aria-hidden="true">${quem.foto ? `<img src="${esc(quem.foto)}" alt="">` : `<span style="background:${cor(quem.id)}">${esc(ini(quem.nome))}</span>`}</div>` : '';
    $('#resbx').innerHTML = `${face}<div class="ic"><svg class="i" viewBox="0 0 24 24">${ic}</svg></div><h3>${esc(titulo)}</h3><p>${esc(msg)}</p>${alerta ? `<div class="al">${esc(alerta)}</div>` : ''}`;
    $('#res').classList.add('on'); beep(kind !== 'er'); clearTimeout(resT); resT = setTimeout(() => $('#res').classList.remove('on'), kind === 'ok' ? (quem ? 2600 : 1800) : 3200);
  }
  function registrar(id, m) {
    const a = aluno(id), { t, d } = sel();
    if (!a) return result('er', 'Aluno não encontrado', `O código ${id} não está cadastrado.`);
    if (a.status !== 'ativo') return result('er', a.nome, 'Matrícula cancelada. Reative o aluno para registrar presença.', '', a);
    const r = status(a, t, d);
    if (r?.s === 'P' && st.reg[sk(t, d)]?.[id]) return result('wa', a.nome, `Já estava presente${r.h ? ' desde ' + r.h : ''}.`, '', a);
    setStatus(id, 'P', m); renderRoll(id);
    const rep = a.turma !== t;
    result(rep ? 'wa' : 'ok', a.nome, rep ? `Aluno da turma ${tNome(a.turma)}. Registrado como reposição em ${tNome(t)}.` : `Presença registrada às ${hm(new Date())} • ${tNome(t)}`, devendo(a) ? 'Mensalidade em atraso — avise o responsável' : '', a);
  }
  function lerPayload(txt, m) {
    const k = APCheckin.parse(txt).kind;
    if (k === 'fixa') { // carteirinha física (AP2): QR fixo, sem vencimento
      const v = APCheckin.verifyFixed(txt);
      return v.ok ? registrar(v.id, 'cart') : result('er', 'QR inválido', 'A assinatura da carteirinha não confere.');
    }
    if (k === 'carteirinha') { // carteirinha do app (AP1): rotativa, vale até 10 min
      const v = APCheckin.verifyCard(txt, Date.now(), MAXAGE, 120);
      if (v.ok) return registrar(v.id, m);
      return v.code === 'vencido' ? result('er', 'QR expirado', 'Peça para o aluno abrir a carteirinha de novo.') : result('er', 'QR inválido', 'A assinatura da carteirinha não confere.');
    }
    if (k === 'turma') return result('er', 'Este é o QR da turma', 'Ele é para o aluno ler no celular dele. Aqui, leia a carteirinha do aluno.');
    return result('er', 'QR não reconhecido', 'Este código não é de uma carteirinha ArenaPro.');
  }
  let stream = null, loop = null, lastTxt = '', lastAt = 0;
  async function abrirCamera() {
    if (!SCAN) return toast('O leitor de QR funciona só no celular e no tablet. Mostre o QR da turma, marque na lista ou digite o código.');
    if (document.hidden || stream) return;
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)() } catch (e) { }
    if (!navigator.mediaDevices?.getUserMedia) return toast('Câmera ao vivo indisponível aqui. Use “Digitar código”.');
    try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }) } catch (e) { return toast('Sem acesso à câmera ao vivo neste ambiente. Use “Digitar código”.') }
    if (cTab.v !== 'ler' || document.hidden || location.hash !== '#chamada') { stream.getTracks().forEach(t => t.stop()); stream = null; return } // saiu da aba/tela enquanto pedia a câmera
    const v = $('#video'); v.srcObject = stream; await v.play().catch(() => { });
    $('#viewer').classList.add('on'); $('#shero').style.display = 'none';
    const cv = $('#cv'), cx = cv.getContext('2d', { willReadFrequently: true });
    loop = setInterval(() => {
      if (!v.videoWidth || $('#res').classList.contains('on')) return; const w = Math.min(720, v.videoWidth), h = Math.round(v.videoHeight * w / v.videoWidth); cv.width = w; cv.height = h; cx.drawImage(v, 0, 0, w, h);
      const q = jsQR(cx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: 'dontInvert' });
      if (q && q.data && (q.data !== lastTxt || Date.now() - lastAt > 4000)) { lastTxt = q.data; lastAt = Date.now(); lerPayload(q.data, 'qr') }
    }, 220);
  }
  function pararCamera() { clearInterval(loop); stream?.getTracks().forEach(t => t.stop()); stream = null; $('#viewer').classList.remove('on'); $('#shero').style.display = '' }
  function lerImagem(file) {
    if (!SCAN) return;
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url); const cv = $('#cv'), cx = cv.getContext('2d', { willReadFrequently: true }); let q = null;
      for (const max of [1200, 800, 1600]) { const k = Math.min(1, max / Math.max(img.width, img.height)), w = Math.round(img.width * k), h = Math.round(img.height * k); cv.width = w; cv.height = h; cx.drawImage(img, 0, 0, w, h); q = jsQR(cx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: 'attemptBoth' }); if (q) break }
      q ? lerPayload(q.data, 'foto') : result('er', 'QR não encontrado', 'Tente outra foto, mais perto e sem reflexo.')
    };
    img.onerror = () => { URL.revokeObjectURL(url); result('er', 'Imagem inválida', 'Não foi possível abrir essa imagem.') };
    img.src = url;
  }

  /* ---------- CARTEIRINHA FÍSICA (AP2) ---------- */
  function cartaoHtml(a) {
    const T = turma(a.turma), pl = APCheckin.buildFixedPayload(a.id);
    return `<div class="cartao"><div class="cartao-top"><b>ARENAPRO</b><span>Escolinha de Futebol</span></div>
    <div class="cartao-id"><div class="cartao-foto">${a.foto ? `<img src="${esc(a.foto)}" alt="">` : `<span>${esc(ini(a.nome))}</span>`}</div>
      <div class="cartao-tx"><h4${String(a.nome).length>26?' class="longo"':''}>${esc(a.nome)}</h4><p>${esc(T?.nome || 'Sem turma')}</p><p>Matrícula <b>${esc(a.id)}</b></p></div></div>
    <div class="cartao-qr">${pl ? qrSvg(pl) : ''}<small>${esc(a.id)}</small></div></div>`;
  }
  // Impressão limpa: só o cartão, em página própria de 85,6 x 54 mm (regras @media print em _app.scss, ligadas por body.print-card)
  function imprimirCartao(a) {
    $('#cartao-print')?.remove();
    const el = document.createElement('div'); el.id = 'cartao-print'; el.className = 'cartao-print'; el.innerHTML = cartaoHtml(a); document.body.appendChild(el);
    document.body.classList.add('print-card');
    const fim = () => { document.body.classList.remove('print-card'); $('#cartao-print')?.remove(); window.removeEventListener('afterprint', fim) };
    window.addEventListener('afterprint', fim);
    window.print();
  }

  /* ---------- ROTEADOR ---------- */
  const VIEWS = {
    inicio: ['Início', vInicio, APIcons.path('home')],
    chamada: ['Chamada', null, APIcons.path(SCAN ? 'scan' : 'clipboardCheck')],
    alunos: ['Alunos', vAlunos, APIcons.path('users')],
    turmas: ['Turmas e horários', vTurmas, APIcons.path('calendar')],
    professores: ['Professores', vProfs, APIcons.path('user')],
    agenda: ['Agenda', vAgenda, APIcons.path('clock')],
    campeonatos: ['Campeonatos', vCamps, APIcons.path('trophy')],
    avisos: ['Avisos', vAvisos, APIcons.path('megaphone')],
    financeiro: ['Financeiro', vFin, APIcons.path('wallet')],
    historico: ['Histórico', vHist, APIcons.path('chart')],
    configuracoes: ['Configurações', vConfig, APIcons.path('settings')],
    mais: ['Mais', vMais, APIcons.path('grid')]
  };
  const BOT = ['inicio', 'chamada', 'alunos', 'financeiro', 'mais'];
  const GRUPOS = [['Dia a dia', ['inicio', 'chamada', 'agenda', 'historico']], ['Cadastros', ['alunos', 'turmas', 'professores']], ['Gestão', ['financeiro', 'campeonatos', 'avisos']], ['Sistema', ['configuracoes']]];
  const SHORT = { turmas: 'Turmas', historico: 'Histórico', configuracoes: 'Ajustes', professores: 'Professores', campeonatos: 'Campeonatos' };
  $('#sidenav').innerHTML = GRUPOS.map(([g, ks]) => `<div class="grp" role="presentation">${g}</div>` + ks.map(k => `<a href="#${k}" data-v="${k}" title="${VIEWS[k][0]}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true">${VIEWS[k][2]}</svg><span class="lb">${SHORT[k] || VIEWS[k][0]}</span></a>`).join('')).join('');
  $('#botnav').innerHTML = BOT.map(k => `<a href="#${k}" data-v="${k}"><span><svg class="i" viewBox="0 0 24 24" aria-hidden="true">${VIEWS[k][2]}</svg></span>${k === 'inicio' ? 'Início' : VIEWS[k][0]}</a>`).join('');
  let cur = '';
  function route(keep) {
    if (location.hash.startsWith('#/')) history.replaceState(history.state, '', '#' + location.hash.slice(2)); // o roteador do Angular reescreve #tela como #/tela
    let v = (location.hash || '#inicio').slice(1); if (!VIEWS[v]) v = 'inicio';
    if (v !== 'chamada' && stream) pararCamera();
    if (v !== 'chamada') fecharTelaCheia();
    $$('.view').forEach(s => s.classList.toggle('on', s.id === 'v-' + v));
    $$('#sidenav a').forEach(a => { a.classList.toggle('on', a.dataset.v === v); a.toggleAttribute('aria-current', a.dataset.v === v) });
    const bv = BOT.includes(v) ? v : 'mais'; $$('#botnav a').forEach(a => { a.classList.toggle('on', a.dataset.v === bv); a.toggleAttribute('aria-current', a.dataset.v === bv) });
    if (v === 'chamada') vChamada(); else { const el = $('#v-' + v), y = scrollY; el.innerHTML = VIEWS[v][1](); if (v === 'alunos') listaAlunos(); if (v === 'financeiro' && ui.finTab === 'mens') listaCob(); if (keep === true) scrollTo(0, y) }
    if (keep !== true && cur !== v) scrollTo(0, 0); cur = v;
  }

/* ---------- EVENTOS ---------- */
const ACT={
  imprimirCarteirinha:d=>{const a=aluno(d.id);if(!a)return;if(a.status!=='ativo')return toast('Só é possível imprimir a carteirinha de aluno com matrícula ativa');
    openSheet(`<h3>Carteirinha de ${esc(a.nome)}</h3><p class="mu sm" style="margin:0">Cartão de 85,6 x 54 mm, o tamanho de um cartão de banco. O QR é fixo e não vence: guarde a carteirinha com cuidado.</p><div class="cartao-prev">${cartaoHtml(a)}</div><p class="hint">Na janela de impressão, deixe a escala em 100% (tamanho real) e desligue cabeçalhos e rodapés.</p><div class="btns"><button class="btn" data-close>Fechar</button><button class="btn pri" id="bprintcart" data-id="${a.id}">${APIcons.svg('printer','sm')}Imprimir</button></div>`);
    $('#bprintcart').onclick=()=>imprimirCartao(a)},
  novoAluno:()=>formAluno(),editAluno:d=>formAluno(d.id),cancelAluno:d=>cancelarAluno(d.id),
  reativarAluno:d=>{closeSheet();mudar('Matrícula reativada',()=>{const a=aluno(d.id);a.status='ativo';delete a.cancelEm;delete a.motivo})},
  delAluno:d=>{const a=aluno(d.id);confirmar('Excluir aluno?',`${esc(a.nome)} e todas as cobranças dele serão apagados. Para só tirar da escolinha, use “Cancelar matrícula”.`,'Excluir',()=>mudar(`${a.nome} excluído`,()=>{st.alunos=st.alunos.filter(x=>x.id!==d.id);st.cob=st.cob.filter(c=>c.aluno!==d.id)}))},
  avisoAluno:d=>formAviso({dest:'alunos',alunos:[d.id]}),
  novaTurma:()=>formTurma(),editTurma:d=>formTurma(d.id),verTurma:d=>{ui.aTurma=d.id;ui.aStatus='ativo';location.hash='alunos'},
  delTurma:d=>{const t=turma(d.id),n=daTurma(d.id).length;if(n)return toast(`${t.nome} tem ${n} alunos ativos. Mude os alunos de turma antes de excluir.`);confirmar('Excluir turma?',`${esc(t.nome)} sai da grade e da agenda.`,'Excluir',()=>mudar('Turma excluída',()=>{st.turmas=st.turmas.filter(x=>x.id!==d.id)}))},
  novoProf:()=>formProf(),editProf:d=>formProf(d.id),
  delProf:d=>{const p=prof(d.id),ts=st.turmas.filter(t=>t.prof===d.id);confirmar('Excluir professor?',ts.length?`${esc(p.nome)} dá aula para ${ts.map(t=>esc(t.nome)).join(', ')}. Essas turmas ficarão sem professor.`:`${esc(p.nome)} será removido do quadro.`,'Excluir',()=>mudar('Professor excluído',()=>{st.profs=st.profs.filter(x=>x.id!==d.id);ts.forEach(t=>t.prof='')}))},
  novoEvento:()=>formEvento(),delEvento:d=>{closeSheet();mudar('Evento excluído',()=>{st.eventos=st.eventos.filter(e=>e.id!==d.id)})},
  reativarTreino:d=>{closeSheet();mudar('Treino reativado',()=>{delete st.cancel[sk(d.id,d.d)]})},
  novoCamp:()=>formCamp(),editCamp:d=>formCamp(d.id),verCamp:d=>abrirCamp(d.id),novoJogo:d=>formJogo(d.id),editJogo:d=>formJogo(d.id,d.j),
  delCamp:d=>{const c=st.camps.find(x=>x.id===d.id);confirmar('Excluir campeonato?',`${esc(c.nome)} e seus ${c.jogos.length} jogos serão apagados.`,'Excluir',()=>mudar('Campeonato excluído',()=>{st.camps=st.camps.filter(x=>x.id!==d.id)}))},
  delJogo:d=>{const c=st.camps.find(x=>x.id===d.id);c.jogos=c.jogos.filter(j=>j.id!==d.j);save();abrirCamp(d.id);rerender()},
  novoAviso:()=>formAviso(),cobrar:d=>{const a=aluno(d.id),v=st.cob.filter(c=>c.aluno===d.id&&cst(c)==='atrasada');formAviso({dest:'alunos',alunos:[d.id],titulo:'Mensalidade em atraso',msg:`Olá, ${a.resp}. Consta em aberto ${v.map(c=>c.desc.toLowerCase()).join(', ')} de ${a.nome.split(' ')[0]}, total ${brl(v.reduce((s,c)=>s+c.valor,0))}. Se já pagou, desconsidere.`})},
  gerarMes:()=>{const m=MES();const sem=ativos().filter(a=>!st.cob.some(c=>c.aluno===a.id&&c.ref===m&&c.desc.startsWith('Mensalidade')));if(!sem.length)return toast(`Todos os alunos ativos já têm a mensalidade de ${mesNome(m)}`);mudar(`${sem.length} mensalidades geradas`,()=>sem.forEach(a=>st.cob.push({id:uid(),aluno:a.id,ref:m,desc:'Mensalidade '+mesNome(m),valor:turma(a.turma)?.valor||0,venc:m+'-10',status:'aberta',pagoEm:'',forma:''})))},
  novaCob:()=>formCob(),
  cancelCob:d=>{closeSheet();mudar('Cobrança cancelada',()=>{st.cob.find(c=>c.id===d.id).status='cancelada'})},
  estornar:d=>{closeSheet();mudar('Pagamento estornado',()=>{const c=st.cob.find(c=>c.id===d.id);c.status='aberta';c.pagoEm='';c.forma=''})},
  reabrirCob:d=>{closeSheet();mudar('Cobrança reaberta',()=>{st.cob.find(c=>c.id===d.id).status='aberta'})},
  delCob:d=>{closeSheet();mudar('Cobrança excluída',()=>{st.cob=st.cob.filter(c=>c.id!==d.id)})},
  novaDesp:()=>formDesp(),editDesp:d=>formDesp(d.id),delDesp:d=>{closeSheet();mudar('Despesa excluída',()=>{st.desp=st.desp.filter(x=>x.id!==d.id)})},
  seed:()=>{const s0=seed();Object.assign(st,s0);save();rerender();toast('Dados de exemplo carregados'+(sync.mode()==='local'?'':' e enviados ao banco compartilhado'))},
  okComp:d=>{closeSheet();mudar('Pagamento confirmado • recibo liberado no app do aluno',()=>{const c=st.cob.find(x=>x.id===d.id);c.status='paga';c.pagoEm=TODAY();c.forma='Pix';st.comp[d.id]={...st.comp[d.id],status:'ok'}})},
  recusarComp:d=>openSheet(`<h3>Recusar comprovante</h3><form id="f-recusa" data-id="${esc(d.id)}">${fl('Motivo (o aluno vê esta mensagem)',`<select class="inp" name="motivo">${opts(['Pagamento não encontrado no extrato','Valor diferente da cobrança','Comprovante ilegível','Outro'])}</select>`)}<div class="btns"><button type="button" class="btn" data-close>Voltar</button><button class="btn solid-danger">Recusar</button></div></form>`),
  fbsave:()=>{try{const c=JSON.parse($('#fbcfg').value);if(!c.projectId)throw 0;sync.setFirebase(c);location.reload()}catch(e){toast('Configuração inválida: cole o JSON do Firebase com projectId')}},
  fboff:()=>{sync.setFirebase(null);location.reload()},
  reset:()=>confirmar('Restaurar dados de exemplo?',sync.mode()==='local'?'Tudo o que você cadastrou neste aparelho será substituído.':'Isto apaga os dados da escolinha para TODOS (gestão e alunos) e recoloca os dados de exemplo.','Restaurar',()=>{const s0=seed();Object.keys(EMPTY()).forEach(k=>st[k]=s0[k]);save();rerender();toast('Dados de exemplo restaurados')}),
  exportJson:()=>{const blob=new Blob([JSON.stringify(st,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='arenapro-backup-'+TODAY()+'.json';a.click();URL.revokeObjectURL(a.href);toast('Cópia de segurança exportada')},
  exportAlunosCsv:()=>{const rows=[['Matricula','Nome','Turma','Posicao','Camisa','Responsavel','Telefone','Status','AtestadoValidade','MediaTecnica']].concat(st.alunos.map(a=>[a.id,a.nome,tNome(a.turma),a.pos||'',a.camisa||'',a.resp||'',a.tel||'',a.status,a.atestadoVal||'',a.eval?APEval.average(a.eval):'']));const csv=rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');const b=new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'});const l=document.createElement('a');l.href=URL.createObjectURL(b);l.download='arenapro-alunos-'+TODAY()+'.csv';l.click();URL.revokeObjectURL(l.href);toast('Relatório de alunos (CSV) exportado')},
  exportFinCsv:()=>{const rows=[['ID','Aluno','Descricao','Valor','Vencimento','Status','PagoEm','Forma']].concat(st.cob.map(c=>[c.id,c.aluno,c.desc,c.valor,c.venc,cst(c),c.pagoEm||'',c.forma||'']));const csv=rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');const b=new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'});const l=document.createElement('a');l.href=URL.createObjectURL(b);l.download='arenapro-financeiro-'+TODAY()+'.csv';l.click();URL.revokeObjectURL(l.href);toast('Relatório financeiro (CSV) exportado')},
  printReport:()=>{window.print()},
  pdfAluno:d=>{const a=aluno(d.id);if(!a)return;const T=turma(a.turma),an=a.anamnese||{};const pill=v=>v?'<span class="badge-sim">SIM</span>':'<span class="badge-nao">NÃO</span>';const w=window.open('','_blank');if(!w)return toast('Permita pop-ups para gerar o PDF.');w.document.write(`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Matrícula ArenaPro — ${esc(a.nome)}</title><style>@page{size:A4;margin:12mm 14mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;color:#142019;font-size:11px;line-height:1.45;margin:0;background:#fff}.toolbar{display:flex;justify-content:space-between;align-items:center;padding:10px 14px;background:#0E1210;color:#fff;margin-bottom:16px;border-radius:8px}.toolbar button{padding:8px 16px;background:#6FCF97;color:#0E1210;border:none;border-radius:6px;cursor:pointer;font-weight:700;font-size:12px}.doc-head{display:flex;justify-content:space-between;align-items:center;gap:14px;padding:14px 16px;background:#163826;color:#fff;border-radius:10px;margin-bottom:14px}.doc-head h1{margin:0;font-size:16px;letter-spacing:.3px}.doc-head p{margin:3px 0 0;font-size:11px;color:#cde5d6}.doc-meta{text-align:right;font-size:11px;font-family:monospace;color:#e4f3ea}.doc-photo{width:54px;height:54px;border-radius:10px;object-fit:cover;border:2px solid #6FCF97;background:#fff}.sec{margin-bottom:12px;page-break-inside:avoid}.sec-title{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.6px;color:#163826;background:#eaf3ee;padding:6px 10px;border-left:4px solid #163826;border-radius:0 6px 6px 0;margin:0 0 8px}.grid{width:100%;border-collapse:separate;border-spacing:0;border:1px solid #d5e2da;border-radius:8px;overflow:hidden}.grid th,.grid td{padding:6px 9px;border-bottom:1px solid #e4ece7;border-right:1px solid #e4ece7;text-align:left;vertical-align:top}.grid tr:last-child th,.grid tr:last-child td{border-bottom:none}.grid td:last-child,.grid th:last-child{border-right:none}.grid th{background:#f6faf7;color:#3d5447;font-weight:600;width:22%;font-size:10px;text-transform:uppercase}.badge-sim{display:inline-block;padding:1px 7px;border-radius:4px;background:#fee2e2;color:#991b1b;font-weight:700;font-size:10px}.badge-nao{display:inline-block;padding:1px 7px;border-radius:4px;background:#f1f5f3;color:#4b6356;font-weight:600;font-size:10px}.alert-box{padding:8px 10px;background:#fef2f2;border:1px solid #fecaca;border-left:4px solid #dc2626;border-radius:6px;color:#991b1b;font-weight:600;margin-top:6px}.plan-bar{display:inline-block;padding:4px 10px;background:#eaf3ee;border:1px solid #b9d8c6;border-radius:6px;color:#163826;font-weight:700;margin-bottom:6px}.clause{margin:4px 0;text-align:justify;color:#27382e}.gov-box{margin-top:10px;padding:9px 12px;border:1px dashed #163826;border-radius:8px;background:#f6faf7;font-size:10.5px;color:#163826}.sig-row{margin-top:116px;display:flex;gap:36px;page-break-inside:avoid}.sig-col{flex:1;text-align:center}.sig-line{width:64%;margin:0 auto;border-top:1px solid #142019;padding-top:8px;font-size:10.5px;color:#27382e}.foot{margin-top:14px;text-align:center;font-size:9.5px;color:#6c8276;border-top:1px solid #e4ece7;padding-top:6px}@media print{.toolbar{display:none}}</style></head><body><div class="toolbar"><span>Pré-visualização A4 · Pronto para Salvar em PDF ou assinar no GOV.BR</span><button onclick="window.print()">Salvar como PDF / Imprimir</button></div><div class="doc-head"><div style="display:flex;align-items:center;gap:12px">${a.foto?`<img class="doc-photo" src="${a.foto}" alt="Foto">`:''}<div><h1>ARENAPRO · ESCOLINHA DE FUTEBOL</h1><p>Ficha de Matrícula, Anamnese Esportiva e Contrato de Prestação de Serviços</p></div></div><div class="doc-meta"><div>MATRÍCULA: <b>${esc(a.id)}</b></div><div>DATA: <b>${br(a.desde)}</b></div></div></div><div class="sec"><div class="sec-title">1. Dados Cadastrais do Aluno e Responsável</div><table class="grid"><tr><th>Aluno(a)</th><td><b>${esc(a.nome)}</b></td><th>Nascimento</th><td>${br(a.nasc)}${a.nasc?' · '+idade(a.nasc):''}</td></tr><tr><th>Turma / Dias</th><td>${T?esc(T.nome)+' ('+T.dias.map(x=>DS[x]).join('/')+' '+T.ini+'–'+T.fim+')':'—'}</td><th>Sangue / Convênio</th><td>${esc(a.sangue||'—')} · ${esc(a.convenio||'Não informado')}</td></tr><tr><th>Mãe</th><td>${esc(a.mae||'—')}</td><th>Pai</th><td>${esc(a.pai||'—')}</td></tr><tr><th>Responsável Legal</th><td><b>${esc(a.resp)}</b></td><th>CPF</th><td>${esc(a.respCpf||'—')}</td></tr><tr><th>WhatsApp</th><td>${esc(a.tel||'—')}</td><th>E-mail</th><td>${esc(a.email||'—')}</td></tr><tr><th>Endereço</th><td colspan="3">${esc(a.endereco||'—')}</td></tr></table></div><div class="sec"><div class="sec-title">2. Ficha de Anamnese Esportiva</div><table class="grid"><tr><th>Histórico cardíaco / sopro</th><td>${pill(an.cardiaco)}</td><th>Asma / bronquite / respiratório</th><td>${pill(an.respiratorio)}</td></tr><tr><th>Alergia (med./alimento)</th><td>${pill(an.alergia)}</td><th>Uso contínuo de medicação</th><td>${pill(an.medicacao)}</td></tr><tr><th>Fratura / luxação / cirurgia</th><td>${pill(an.lesao)}</td><th>Restrição médica p/ esporte</th><td>${pill(an.restricao)}</td></tr><tr><th>Observações clínicas</th><td colspan="3">${esc(a.obs||'Nenhuma observação adicional.')}</td></tr></table>${a.condicaoMedica?`<div class="alert-box">ALERTA MÉDICO / CUIDADOS EM CAMPO: ${esc(a.condicaoMedica)}</div>`:''}</div><div class="sec"><div class="sec-title">3. Contrato de Prestação de Serviços Esportivos</div><div class="plan-bar">Modalidade: ${esc(a.plano||'Anual — R$ 180,00/mês (12 meses)')}</div><p class="clause"><b>Cláusula 1 (Aptidão e Anamnese):</b> O responsável legal declara que todas as informações preenchidas na Ficha de Anamnese acima são verdadeiras e autoriza o(a) aluno(a) a participar dos treinos e atividades esportivas da ArenaPro.</p><p class="clause"><b>Cláusula 2 (Emergência Médica):</b> Em caso de mal-estar ou acidente durante as atividades, a coordenação está autorizada a prestar os primeiros socorros, acionar o responsável e o convênio/serviço de urgência.</p><p class="clause"><b>Cláusula 3 (Mensalidade e Frequência):</b> O pagamento segue a modalidade contratada acima, com vencimento mensal padrão no dia 10. Faltas devem ser comunicadas pelo aplicativo do aluno.</p><div class="gov-box"><b>Assinatura Digital GOV.BR:</b> Para assinar digitalmente com validade jurídica, salve este documento como PDF (Imprimir → Salvar como PDF) e envie em <b>assinador.iti.br</b> (conta GOV.BR Prata ou Ouro), ou imprima para assinatura física abaixo.</div><div class="sig-row"><div class="sig-col"><div class="sig-line"><b>${esc(a.resp)}</b><br>CPF: ${esc(a.respCpf||'_____________________')}<br>Responsável Legal</div></div><div class="sig-col"><div class="sig-line"><b>Coordenação ArenaPro</b><br>Data: ${br(TODAY())}<br>Escolinha de Futebol</div></div></div></div><div class="foot">Documento gerado eletronicamente pelo sistema ArenaPro Gestão · v3.6.0</div></body></html>`);w.document.close();w.focus();setTimeout(()=>w.print(),350)},
  waAluno:d=>{const a=aluno(d.id);if(!a)return;const tel=String(a.tel||'').replace(/\D/g,'');if(tel.length<10)return toast('Telefone do responsável inválido');const ab=st.cob.filter(c=>c.aluno===a.id&&['aberta','atrasada'].includes(cst(c)));const pixCfg=JSON.parse(localStorage.getItem('arenapro_pix_cfg')||'{}');const pixCode=(ab[0]&&pixCfg.key&&window.APPix)?APPix.generate({key:pixCfg.key,name:pixCfg.name,city:pixCfg.city,amount:ab[0].valor,txid:a.id.replace(/\W/g,'')}):'';const msg=ab.length?`Olá ${a.resp}! Lembrete da escolinha ArenaPro referente ao atleta ${a.nome}: ${ab[0].desc} (${brl(ab[0].valor)}, venc. ${br(ab[0].venc)}).${pixCode?'\n\nPix Copia e Cola:\n'+pixCode:''}`:`Olá ${a.resp}! Contato da escolinha ArenaPro sobre o atleta ${a.nome}.`;window.open('https://wa.me/55'+tel+'?text='+encodeURIComponent(msg),'_blank')},
  evalAluno:d=>{const a=aluno(d.id);if(!a)return;const ev=a.eval||{passe:7,drible:7,finalizacao:7,fisico:7,disciplina:8};openSheet(`<h3>Avaliação e Atestado — ${esc(a.nome)}</h3><form id="f-eval" data-id="${a.id}"><div class="f2">${APEval.SKILLS.map(s=>fl(s.label+' (0–10)',`<input class="inp" type="number" name="${s.key}" min="0" max="10" step="0.5" value="${ev[s.key]??7}" required>`)).join('')}</div>${fl('Validade do Atestado Médico',`<input class="inp" type="date" name="atestadoVal" value="${esc(a.atestadoVal||'')}">`)}<div class="btns"><button type="button" class="btn" data-close>Cancelar</button><button class="btn pri">Salvar avaliação</button></div></form>`)},
  importJson:()=>$('#fimp').click(),
  clearCache:()=>{try{localStorage.removeItem(SK);toast('Atualizando dados…');setTimeout(()=>location.reload(),600)}catch(err){}},
  pwaInstall:()=>{if(!PHONE)return;window.APPwa?.install().then(r=>toast(r.msg))},
  pwaUpdate:()=>{if(!PHONE)return;toast('Atualizando aplicativo…');setTimeout(()=>window.APPwa?.forceUpdate(),300)},
  lockPin:()=>window.APAuthGate?.lockNow(),
  logoutVault:()=>window.APAuthGate?.logout(),
  toggleBio:()=>{
    if(!PHONE)return;
    if(!window.APSecurity2FA)return toast('Módulo de biometria indisponível');
    if(window.APSecurity2FA.isBiometricEnabled()){window.APSecurity2FA.disableBiometric();toast('Biometria desativada');rerender();return}
    window.APSecurity2FA.registerBiometric(window.APAuthGate?.currentUser()).then(()=>{toast('Biometria ativada com sucesso');rerender()}).catch(err=>toast(err.message||'Biometria indisponível neste aparelho'));
  },
  setup2FA:()=>{
    if(!window.APSecurity2FA)return toast('Módulo de 2 etapas indisponível');
    if(window.APSecurity2FA.is2FAEnabled()){window.APSecurity2FA.disable2FA();toast('Verificação em 2 etapas desativada');rerender();return}
    const sec=window.APSecurity2FA.generateSecret();
    const uri=window.APSecurity2FA.otpauthUri(sec,window.APAuthGate?.currentUser()||'diretor@arenapro.com','ArenaPro Gestao');
    openSheet(`<h3>Verificação em 2 Etapas</h3><p class="mu sm">Copie a chave abaixo, adicione no Google Authenticator ou Authy e digite o código de 6 dígitos.</p>
      <div class="card" style="margin:12px 0;text-align:center"><span class="lbl">Chave de configuração</span><div style="font:700 15px/1.5 var(--mono);word-break:break-all;margin:6px 0">${sec}</div><div class="cfg-actions" style="justify-content:center;margin-top:8px"><button type="button" class="btn btn-sm" id="bcopy2fa">Copiar chave</button><a class="btn btn-sm" href="${esc(uri)}">Abrir autenticador</a></div></div>
      <form id="f-2fa" data-sec="${sec}"><label class="fl"><span class="lbl">Código de 6 dígitos</span><input class="inp" name="code" inputmode="numeric" maxlength="6" pattern="\\d{6}" placeholder="000000" required style="font:700 18px var(--mono);text-align:center;letter-spacing:.2em"></label>
      <div class="err" id="ferr2fa"></div><div class="btns"><button type="button" class="btn" data-close>Cancelar</button><button type="submit" class="btn pri">Confirmar ativação</button></div></form>`);
    $('#bcopy2fa').onclick=()=>{try{navigator.clipboard.writeText(sec).then(()=>toast('Chave copiada'))}catch(err){toast('Selecione e copie a chave acima')}};
    $('#f-2fa').onsubmit=async ev=>{ev.preventDefault();ev.stopPropagation();const c=ev.target.code.value.trim();const ok=await window.APSecurity2FA.verifyTotp(sec,c,2);if(!ok){$('#ferr2fa').textContent='Código inválido. Confira o relógio do aparelho.';return}window.APSecurity2FA.enable2FA(sec);closeSheet();rerender();toast('Verificação em 2 etapas ativada')};
  }
};
document.addEventListener('click',e=>{
  const sg=e.target.closest('[data-seg] button');
  if(sg){const g=sg.parentElement.dataset.seg,v=sg.dataset.v;
    if(g==='dest'){comp.dest=v;$$('[data-seg=dest] button').forEach(b=>b.setAttribute('aria-pressed',b===sg));destBox();return}
    if(g==='mando'){$$('[data-seg=mando] button').forEach(b=>b.setAttribute('aria-pressed',b===sg));sg.closest('form').mando.value=v;return}
    ui[g]=v;if(g==='finTab'&&v!=='resumo'&&v==='mens'&&!ui.finMes)ui.finMes=MES();rerender();return}
  const a=e.target.closest('[data-act]');if(a){e.preventDefault();ACT[a.dataset.act]?.(a.dataset);return}
  const al=e.target.closest('[data-aluno]');if(al)return abrirAluno(al.dataset.aluno);
  const cb=e.target.closest('[data-cob]');if(cb)return abrirCob(cb.dataset.cob);
  const ag=e.target.closest('[data-ag]');if(ag){const k=ag.dataset.ag;if(k==='treino')abrirTreino(ag.dataset.id,ag.dataset.d);else if(k==='evento')formEvento(ag.dataset.id);else abrirCamp(ag.dataset.id);return}
  const c=e.target.closest('[data-call]');if(c){closeSheet();selC={t:c.dataset.call,d:c.dataset.d||TODAY()};saveSel();if(location.hash==='#chamada')vChamada();else location.hash='chamada';return}
  const dc=e.target.closest('#dchips button');if(dc){const d=+dc.dataset.d;diasSel=diasSel.includes(d)?diasSel.filter(x=>x!==d):[...diasSel,d];dc.setAttribute('aria-pressed',diasSel.includes(d));return}
  const tc=e.target.closest('[data-tc]');if(tc){const t=tc.dataset.tc;comp.turmas=comp.turmas.includes(t)?comp.turmas.filter(x=>x!==t):[...comp.turmas,t];destBox();return}
  if(e.target.id==='ctodos'){$$('[data-ca]').forEach(c=>{if(!comp.alunos.includes(c.dataset.ca))comp.alunos.push(c.dataset.ca)});destBox();return}
  const h=e.target.closest('.hist .hd');if(h){const x=h.parentElement;x.classList.toggle('open');h.setAttribute('aria-expanded',x.classList.contains('open'));return}
  if(e.target.id==='sh'||e.target.closest('[data-close]'))closeSheet();
});
document.addEventListener('change',e=>{const t=e.target;
  if(t.id==='autolockSel'){window.APAuthGate?.setAutoLockMinutes?.(t.value);toast('Bloqueio automático atualizado');return}
  if(t.dataset.gpref){setGPref(t.dataset.gpref,t.checked);toast('Preferência salva');return}
  if(t.id==='fimp'){const f=t.files[0];t.value='';if(!f)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!Array.isArray(d.alunos))throw 0;Object.assign(st,d);save();rerender();toast('Backup importado com sucesso')}catch(err){toast('Arquivo JSON inválido')}};r.readAsText(f);return}
  if(t.dataset.ca){const id=t.dataset.ca;comp.alunos=t.checked?[...comp.alunos,id]:comp.alunos.filter(x=>x!==id);destBox();return}
  if(t.id==='cft'){comp.ft=t.value;destBox()}
  if(t.id==='aturma'){ui.aTurma=t.value;listaAlunos()}
  if(t.id==='fmes'){ui.finMes=t.value;rerender()}
  if(t.id==='cmes'){ui.finMes=t.value;listaCob()}
  if(t.id==='cst'){ui.cobSt=t.value;listaCob()}
  if(t.id==='dmes'){ui.despMes=t.value;rerender()}
});
document.addEventListener('input',e=>{const t=e.target;
  if(t.id==='abusca'){ui.aBusca=t.value;listaAlunos()}
  if(t.id==='cbusca'){ui.cobBusca=t.value;listaCob()}
  if(t.id==='cq'){comp.fq=t.value;const p=t.selectionStart;destBox();const n=$('#cq');n.focus();n.setSelectionRange(p,p)}
});
document.addEventListener('submit',e=>{const f=e.target;if(f.id==='fman')return;e.preventDefault();const d=Object.fromEntries(new FormData(f));
  switch(f.id){
  case 'f-aluno':return salvarAluno(f);
  case 'f-cancel':return (closeSheet(),mudar('Matrícula cancelada',()=>{const a=aluno(f.dataset.id);a.status='cancelado';a.cancelEm=d.data;a.motivo=d.motivo;if(d.cob)st.cob.forEach(c=>{if(c.aluno===a.id&&c.status==='aberta')c.status='cancelada'})}));
  case 'f-turma':return salvarTurma(f);
  case 'f-prof':{if(!d.nome.trim())return $('#ferr').textContent='Informe o nome.';const c={nome:d.nome.trim(),espec:d.espec,tel:d.tel.trim(),cref:d.cref.trim(),email:d.email.trim()};if(f.dataset.id)Object.assign(prof(f.dataset.id),c);else st.profs.push({id:'p'+uid(),...c});save();closeSheet();rerender();return toast(f.dataset.id?'Professor atualizado':'Professor cadastrado')}
  case 'f-evento':{if(d.fim<=d.ini)return $('#ferr').textContent='O fim precisa ser depois do início.';const c={titulo:d.titulo.trim(),tipo:d.tipo,turma:d.turma,data:d.data,ini:d.ini,fim:d.fim,local:d.local.trim()};if(f.dataset.id)Object.assign(st.eventos.find(x=>x.id===f.dataset.id),c);else st.eventos.push({id:uid(),...c});
    if(d.avisar)avisoAuto(c.titulo,`${c.tipo} em ${br(c.data)}, das ${c.ini} às ${c.fim}, ${c.local}.`,c.turma);save();closeSheet();rerender();return toast(d.avisar?'Evento salvo e aviso enviado':'Evento salvo')}
  case 'f-cxtreino':{const t=f.dataset.t,dt=f.dataset.d;closeSheet();return mudar('Treino cancelado',()=>{st.cancel[sk(t,dt)]=d.motivo;if(d.avisar)avisoAuto('Treino cancelado',`O treino de ${br(dt)} (${tNome(t)}) foi cancelado: ${d.motivo}.`,t)})}
  case 'f-camp':{if(d.fim<d.ini)return $('#ferr').textContent='A data final precisa ser depois do início.';const c={nome:d.nome.trim(),turma:d.turma,local:d.local.trim(),ini:d.ini,fim:d.fim};if(f.dataset.id)Object.assign(st.camps.find(x=>x.id===f.dataset.id),c);else{st.camps.push({id:'c'+uid(),...c,jogos:[]});if(+d.taxa>0)st.desp.push({id:uid(),desc:'Inscrição '+c.nome,cat:'Arbitragem e inscrições',valor:+d.taxa,data:TODAY()})}save();closeSheet();rerender();return toast('Campeonato salvo')}
  case 'f-jogo':{const c=st.camps.find(x=>x.id===f.dataset.c),j={data:d.data,hora:d.hora,adv:d.adv.trim(),mando:d.mando,fase:d.fase,gp:d.gp===''?'':+d.gp,gc:d.gc===''?'':+d.gc};if((j.gp==='')!==(j.gc===''))return toast('Preencha os dois lados do placar ou nenhum');if(f.dataset.id)Object.assign(c.jogos.find(x=>x.id===f.dataset.id),j);else c.jogos.push({id:uid(),...j});save();rerender();return abrirCamp(c.id)}
  case 'f-aviso':return enviarAviso(f);
  case 'f-recusa':{const id=f.dataset.id;closeSheet();return mudar('Comprovante recusado • o aluno será avisado',()=>{st.comp[id]={...st.comp[id],status:'recusado',motivo:d.motivo}})}
  case 'f-baixa':{const c=st.cob.find(x=>x.id===f.dataset.id);closeSheet();return mudar(`Baixa de ${brl(+d.valor)} registrada`,()=>{c.status='paga';c.pagoEm=d.data||TODAY();c.forma=d.forma;c.valor=+d.valor||c.valor})}
  case 'f-cob':{const id=d.aluno.split(' ')[0].toUpperCase(),a=aluno(id);if(!a)return $('#ferr').textContent='Escolha um aluno da lista.';st.cob.push({id:uid(),aluno:id,ref:d.venc.slice(0,7),desc:d.desc.trim(),valor:+d.valor,venc:d.venc,status:'aberta',pagoEm:'',forma:''});save();closeSheet();rerender();return toast('Cobrança lançada para '+a.nome)}
  case 'f-desp':{const c={desc:d.desc.trim(),cat:d.cat,valor:+d.valor,data:d.data};if(f.dataset.id)Object.assign(st.desp.find(x=>x.id===f.dataset.id),c);else st.desp.push({id:uid(),...c});save();closeSheet();rerender();return toast('Despesa salva')}
  case 'f-eval':{const a=aluno(f.dataset.id);if(!a)return;a.eval={passe:APEval.clamp(d.passe),drible:APEval.clamp(d.drible),finalizacao:APEval.clamp(d.finalizacao),fisico:APEval.clamp(d.fisico),disciplina:APEval.clamp(d.disciplina),em:TODAY()};a.atestadoVal=d.atestadoVal||'';save();closeSheet();abrirAluno(a.id);return toast('Avaliação e atestado salvos')}
  case 'f-pixcfg':{try{localStorage.setItem('arenapro_pix_cfg',JSON.stringify({key:d.key.trim(),name:d.name.trim(),city:d.city.trim()}))}catch(e){}return toast('Chave Pix salva com sucesso')}
  }
});
$('#cturma').addEventListener('change',e=>{sel().t=e.target.value;saveSel();renderRoll()});
$('#cdata').addEventListener('change',e=>{if(e.target.value){sel().d=e.target.value;saveSel();renderRoll()}});
$('#bcam')?.addEventListener('click',abrirCamera);$('#vstop')?.addEventListener('click',pararCamera);
[['tab-turma','turma'],['tab-ler','ler'],['bcod','codigo']].forEach(([id,k])=>$('#'+id)?.addEventListener('click',()=>setTab(k)));
// teclado nas abas: setas, Home e End (padrão WAI-ARIA de tablist)
$('.ctabs')?.addEventListener('keydown',e=>{const tabs=[...document.querySelectorAll('.ctabs [role=tab]')].filter(x=>!x.hidden&&x.offsetParent!==null);const i=tabs.indexOf(document.activeElement);if(i<0)return;
  let n=-1;if(e.key==='ArrowRight')n=(i+1)%tabs.length;else if(e.key==='ArrowLeft')n=(i-1+tabs.length)%tabs.length;else if(e.key==='Home')n=0;else if(e.key==='End')n=tabs.length-1;if(n<0)return;e.preventDefault();tabs[n].focus();tabs[n].click()});
$('#tqfull')?.addEventListener('click',abrirTelaCheia);$('#tfclose')?.addEventListener('click',fecharTelaCheia);
setInterval(()=>{if(cur==='chamada'&&!document.hidden)renderTurmaQr()},1000);
// a câmera nunca fica ligada com a aba oculta
document.addEventListener('visibilitychange',()=>{if(document.hidden&&stream)pararCamera();else if(!document.hidden&&cur==='chamada')renderTurmaQr()});
addEventListener('pagehide',()=>{if(stream)pararCamera()});
$('#fman').addEventListener('submit',e=>{e.preventDefault();let v=$('#mcod').value.trim().toUpperCase().replace(/\s/g,'');if(/^\d{4}$/.test(v))v='AP-'+v;if(/^AP\d{4}$/.test(v))v='AP-'+v.slice(2);if(!v)return;registrar(v,'codigo');$('#mcod').value=''});
$('#roll').addEventListener('click',e=>{const b=e.target.closest('button[data-s]');if(!b)return;const id=b.closest('li').dataset.id,{t,d}=sel(),ar=APCheckin.arrivalState(st,id,t,d);
  // Presente em quem chegou pelo QR da turma = confirmação: guarda a hora real da chegada
  if(b.dataset.s==='P'&&ar.estado==='chegou')setStatus(id,'P','turma',ar.h);else setStatus(id,b.dataset.s,'manual');renderRoll()});
$('#bconf').addEventListener('click',()=>{const {t,d}=sel(),p=APCheckin.pendingArrivals(rollRows().map(a=>a.id),st,t,d);
  p.confirmar.forEach(x=>setStatus(x.id,'P','turma',x.h,true));if(p.confirmar.length)save();renderRoll();
  const n=p.confirmar.length,c=p.conflitos.length;
  if(c)result('wa',`${n} confirmada${n===1?'':'s'}`,`${c} ${c===1?'aluno avisou':'alunos avisaram'} falta pelo app e ${c===1?'chegou':'chegaram'}. Confirme ${c===1?'esse aluno':'esses alunos'} pelos botões da lista.`);
  else toast(n===1?'1 presença confirmada':`${n} presenças confirmadas`)});
$('#bausentes').addEventListener('click',()=>{const {t,d}=sel(),ids=daTurma(t).map(a=>a.id);
  const r=APCheckin.absenceCandidates(ids,st,t,d,id=>status(aluno(id),t,d));
  r.marcar.forEach(id=>setStatus(id,'F','manual',null,true));if(r.marcar.length)save();renderRoll();
  const n=r.marcar.length,k=r.pendentesChegada.length;
  // quem chegou pelo QR da turma NÃO vira falta: fica pendente até o professor confirmar
  if(k)result('wa',`${k} ${k===1?'aluno chegou':'alunos chegaram'} e ${k===1?'segue':'seguem'} pendente${k===1?'':'s'}`,`${n?n+' marcado'+(n===1?'':'s')+' com falta. ':'Nenhuma falta foi marcada. '}Confirme a presença de quem chegou antes de encerrar a chamada.`);
  else toast(n?`${n} aluno(s) marcados com falta`:'Todos já têm situação registrada')});
$('#res').addEventListener('click',()=>$('#res').classList.remove('on'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeSheet();$('#res').classList.remove('on');fecharTelaCheia()}});
document.addEventListener('click',e=>{
  // O tema grava data-mode e data-club no <html>; sem o :not(html), qualquer clique seria tratado como troca de tema.
  const mBtn=e.target.closest('[data-mode]:not(html)');if(mBtn){APTheme.setMode(mBtn.dataset.mode);if(cur==='configuracoes')rerender();return}
  const cBtn=e.target.closest('[data-club]:not(html)');if(cBtn){APTheme.setClub(cBtn.dataset.club);if(cur==='configuracoes')rerender();toast('Tema do clube atualizado');return}
});
  window.addEventListener('arenapro:themechange', () => { if (cur === 'configuracoes') rerender() });
  addEventListener('hashchange', () => route());
  const CONN = {
    connecting: ['', 'Conectando ao banco da escolinha…'], slow: ['warn', 'O banco está demorando a responder; os dados podem estar desatualizados'], online: ['on', 'Conectado • sincronizado com o App do Aluno'], saving: ['on', 'Salvando…'], saved: ['on', 'Conectado • tudo salvo'],
    local: ['warn', 'Sem servidor · salvo neste aparelho'], fbfail: ['warn', 'Falha ao carregar o Firebase; salvando só neste aparelho'], error: ['warn', 'Erro de conexão'], werr: ['warn', 'Não foi possível salvar no banco (permissão ou limite)']
  };
  function setConn(s, code) {
    conn = s; const [k, t] = CONN[s] || CONN.connecting; const el = $('#conn'); el.className = 'conn' + (k ? ' c-' + k : ''); el.querySelector('span').textContent = t + (s === 'error' && code ? ` (${code})` : '');
    if (s === 'werr') toast(t);
    if (['local', 'fbfail'].includes(s) && !st.alunos.length && !st.turmas.length) { Object.assign(st, seed()); try { localStorage.setItem(SK, JSON.stringify(st)) } catch (e) { } }
    if (['online', 'local', 'fbfail', 'error'].includes(s)) rerender()
  }
let rt,pendingR=false;
function remoteRender(){clearTimeout(rt);rt=setTimeout(()=>{const ae=document.activeElement;if(ae&&ae.id==='mcod'&&cur==='chamada'){renderRoll();return} // digitando o código: atualiza só a lista, sem mexer no campo
  if(ae&&ae.closest&&ae.closest('main')&&/INPUT|SELECT|TEXTAREA/.test(ae.tagName)){pendingR=true;return}rerender();if($('#sh').classList.contains('on')&&$('#shpan [data-live]'))0},150)}
document.addEventListener('focusout',()=>{if(pendingR){pendingR=false;setTimeout(remoteRender,50)}});
try{if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)&&window.top===window){let swReloaded=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(swReloaded)return;swReloaded=true;location.reload()});navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>r.update()).catch(()=>{})}}catch(e){}
route();
let dbStarted=false;
window.APAuthGate.requireAuth({
  title:'ArenaPro Gestão',
  demoHint:{phone:'Teste: <b>diretor@arenapro.com</b> · Senha: <b>Arena@2026</b> · Defina um PIN de 6 dígitos.',desktop:'Teste: use <b>diretor@arenapro.com</b> e crie uma senha de pelo menos 8 caracteres para este computador.'},
  onUnlock(){
    if(dbStarted)return;
    dbStarted=true;
    sync.start({cols:AP.LIST.concat(AP.MAP),writable:AP.LIST.concat(AP.MAP),onStatus:setConn,onData(col,val){st[col]=val;try{localStorage.setItem(SK,JSON.stringify(st))}catch(e){}remoteRender()}});
  }
});
}
