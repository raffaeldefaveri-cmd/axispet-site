/* Áxis Pet — comportamento do site (sem dependências) */
(() => {
'use strict';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const U = { wa: '5548988293405', tel: '(48) 98829-3405', abre: new Date(2027, 1, 19, 8, 0, 0) };
const wa = t => `https://wa.me/${U.wa}?text=` + encodeURIComponent(t);
const brl = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const brlT = v => 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 });
const ICON_OK = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.801 10A10 10 0 1 1 17 3.335"/><path d="m9 11 3 3L22 4"/></svg>';
const ICON_ERR = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>';

/* ---------- medição (sem dados pessoais) ----------
   Eventos vão para window.dataLayer. Nenhuma plataforma externa é carregada aqui:
   ao instalar Google Analytics/Tag Manager (com consentimento), eles leem esta fila. */
window.dataLayer = window.dataLayer || [];
const track = (event, params = {}) => { try { window.dataLayer.push({ event, ...params }); } catch (e) {} };
document.addEventListener('click', e => {
  const a = e.target.closest('[data-ev]'); if (!a) return;
  track(a.dataset.ev, { local: a.dataset.evLocal || '', plano: a.dataset.evPlano || '' });
});
document.addEventListener('click', e => {
  const a = e.target.closest('a[href*="wa.me"]'); if (a && !a.dataset.ev) track('whatsapp', { local: 'link' });
});

/* ---------- ano ---------- */
$$('[data-year]').forEach(el => el.textContent = Math.max(2027, new Date().getFullYear()));

/* ---------- menu ---------- */
const toggle = $('.menu-toggle'), nav = $('#menu');
if (toggle && nav) {
  const setMenu = open => {
    toggle.setAttribute('aria-expanded', open); toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    nav.classList.toggle('open', open); document.body.classList.toggle('menu-open', open);
    $('.i-open', toggle).hidden = open; $('.i-close', toggle).hidden = !open;
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { setMenu(false); closeDd(); } });
}
const closeDd = () => $$('.dd>button').forEach(b => { b.setAttribute('aria-expanded', 'false'); $('#' + b.getAttribute('aria-controls'))?.classList.remove('open'); });
$$('.dd>button').forEach(b => b.addEventListener('click', e => {
  e.stopPropagation(); const open = b.getAttribute('aria-expanded') !== 'true'; closeDd();
  b.setAttribute('aria-expanded', open); $('#' + b.getAttribute('aria-controls'))?.classList.toggle('open', open);
}));
document.addEventListener('click', e => { if (!e.target.closest('.dd')) closeDd(); });

/* ---------- status da inauguração ---------- */
const cd = $('#cd'), status = $('#status');
const tick = () => {
  if (!status) return;
  const ms = U.abre - new Date();
  if (ms <= 0) { // depois da inauguração: vira selo de loja aberta e some o aviso de pré-inauguração
    status.innerHTML = '<span class="badge">Aberto</span><span>Seg. a sex. 7h30–18h · Sáb. 8h–12h</span>';
    const n = $('#hero-note'); if (n) n.hidden = true; return true;
  }
  const d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5);
  if (cd) cd.textContent = d > 0 ? `faltam ${d} ${d === 1 ? 'dia' : 'dias'}` : `faltam ${h} h`;
};
if (!tick()) setInterval(tick, 60000);

/* ---------- tabelas de preço (valores oficiais — não alterar sem aprovação) ---------- */
const CRECHE = [[1, 210, 225, 250], [2, 262.5, 285, 315], [3, 367.5, 405, 445], [4, 465, 510, 560], [5, 540, 592.5, 650]];
const BANHO = [['Banho', 50, 65, 80], ['Banho e tosa', 80, 100, 130], ['Tosa higiênica', 30, 35, 40], ['Hidratação', 25, 30, 35], ['Corte de unhas', 15, 15, 20]]; // portes P, M e G (até 45 kg)
const PACOTE = [['Semanal (4 por mês)', 174.9, 194.9, 214.9], ['Quinzenal (2 por mês)', 80, 90, 100]];
const row = (label, vals) => `<tr><td>${label}</td>${vals.map(v => `<td>${brlT(v).replace('\u00a0', ' ')}</td>`).join('')}</tr>`;
const fill = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };
fill('tcreche', CRECHE.map(r => row(`${r[0]}x por semana`, r.slice(1))).join(''));
fill('tbanho', BANHO.map(r => row(r[0], r.slice(1))).join(''));
fill('tpacote', PACOTE.map(r => row(r[0], r.slice(1))).join(''));

/* ---------- Clube Áxis: mensalidade por porte; Plus soma R$ 34/mês ---------- */
const CLUBE = [157.5, 177.5, 197.5]; // portes P, M e G
const PORTES = ['P', 'M', 'G']; let pt = 0;
const clube = () => {
  const pac = PACOTE[0][pt + 1], base = CLUBE[pt], plus = +(base + 34).toFixed(2), q = `semanal, porte ${PORTES[pt]}`;
  fill('pBase', brl(base)); fill('pPlus', brl(plus));
  fill('sBase', `Economia de ${brl(pac - base)} por mês sobre o pacote semanal`);
  const a = $('#aBase'), b = $('#aPlus');
  if (a) a.href = wa(`Olá! Quero assinar o Clube Banho da Áxis Pet (${q}).`);
  if (b) b.href = wa(`Olá! Quero assinar o Clube Plus da Áxis Pet (${q}).`);
  $$('#tPorte button').forEach(x => x.setAttribute('aria-pressed', x.dataset.p == pt));
};
if ($('#tPorte')) {
  $('#tPorte').addEventListener('click', e => { const x = e.target.closest('button'); if (x) { pt = +x.dataset.p; clube(); track('clube_porte', { porte: PORTES[pt] }); } });
  clube();
}

/* ---------- agendamento online (validação final no servidor) ---------- */
const SB = 'https://tnjgjvippibefvkuayph.supabase.co';
const SBK = 'sb_publishable_Ll_4SHOPfPvUTjlrXfBRtQ_4mUaHIUj'; // chave pública (publishable): o banco só aceita as funções liberadas (banho e hotel)
const rpc = (fn, body) => fetch(SB + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: SBK, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  .then(async r => { const j = await r.json().catch(() => null); if (!r.ok) throw new Error((j && j.message) || 'erro'); return j; });
const agf = $('#agf');
if (agf) {
  const agSlots = $('#agSlots'), agMsg = $('#agMsg'), agData = $('#agData'), btn = $('#agBtn'), btnHtml = btn.innerHTML;
  let agHora = '', iniciado = false, enviando = false;
  const ymd = d => d.toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
  const abre = new Date(2027, 1, 19), hoje = new Date(); const ini = hoje > abre ? hoje : abre; const fim = new Date(ini); fim.setDate(fim.getDate() + 30);
  agData.min = ymd(ini); agData.max = ymd(fim);
  const PI2 = { P: 0, M: 1, G: 2 };
  const linha = n => BANHO.find(r => r[0] === n);
  const total = () => {
    const f = new FormData(agf), sv = f.get('sv'), pi = PI2[f.get('porte')];
    $('#agAd').hidden = sv === 'clube';
    if (sv !== 'clube' && pi === undefined) { fill('agTot', 'Escolha o porte'); return; }
    let t = sv === 'clube' ? 0 : (linha(sv)?.[pi + 1] || 0);
    if (sv !== 'clube') f.getAll('ad').forEach(a => t += (linha(a)?.[pi + 1] || 0));
    fill('agTot', sv === 'clube' ? 'Incluso no Clube' : brl(t));
  };
  const msg = (t, k) => { agMsg.className = 'msg' + (t ? ' msg--' + k : ''); agMsg.innerHTML = t ? (k === 'ok' ? ICON_OK : ICON_ERR) + `<span>${t}</span>` : ''; };
  const vazio = t => `<span class="muted">${t}</span>`;
  const carregar = async () => {
    agHora = ''; msg(''); const d = agData.value; if (!d) return;
    if (!new FormData(agf).get('porte')) { agSlots.innerHTML = vazio('Escolha o porte do pet para ver os horários livres.'); return; }
    agSlots.innerHTML = '<span class="muted" style="display:inline-flex;gap:8px;align-items:center"><span class="spinner"></span> Buscando horários livres…</span>';
    try {
      const f = new FormData(agf);
      const h = await rpc('horarios_livres', { p_unidade: null, p_data: d, p_porte: f.get('porte'), p_servico: f.get('sv'), p_adicionais: f.get('sv') === 'clube' ? [] : f.getAll('ad') });
      agSlots.innerHTML = h && h.length ? h.map(x => `<button type="button" aria-pressed="false" data-h="${x}">${x}</button>`).join('') : vazio('Sem horários livres neste dia. Tente outro dia.');
    } catch (e) {
      agSlots.innerHTML = vazio(`Não conseguimos carregar os horários agora. Agende pelo <a class="link" href="https://wa.me/${U.wa}">WhatsApp</a>.`);
      track('agendamento_erro', { etapa: 'horarios' });
    }
  };
  /* Dados lembrados SOMENTE neste aparelho, com autorização do tutor (nada é buscado no servidor pelo telefone). */
  const KEY = 'axis_meus_dados_v1';
  const memo = {
    ler() { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } },
    salvar({ tutor, tel, pet }) {
      const d = memo.ler() || { pets: [] }; d.tutor = tutor; d.tel = tel;
      d.pets = [pet, ...d.pets.filter(p => p.nome.toLowerCase() !== pet.nome.toLowerCase())].slice(0, 8);
      try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {}
    },
    esquecer() { try { localStorage.removeItem(KEY); } catch (e) {} },
    render() {
      const box = $('#agPets'); if (!box) return; const d = memo.ler(); const em = modo === 'pets'; box.hidden = !em;
      if (!em) return;
      if (!d || !d.pets || !d.pets.length) {
        box.innerHTML = '<p><b>Ainda não há pets salvos neste aparelho.</b></p><p>Em breve você poderá entrar com um código enviado ao seu WhatsApp e ver seus pets e agendamentos. Por enquanto, ao agendar, marque <b>Lembrar meus dados neste aparelho</b> e, na próxima vez, seus pets aparecem aqui.</p>';
        return;
      }
      const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
      box.innerHTML = `<p>Olá, <b>${esc(d.tutor.split(' ')[0])}</b>! Escolha o pet:</p><div class="chips">${d.pets.map((p, i) => `<button type="button" class="chip" data-pet="${i}">${esc(p.nome)} · ${esc(p.porte)}</button>`).join('')}</div><p style="margin:0">Dados guardados só neste aparelho. <button type="button" class="btn-link" data-esquecer>Esquecer meus dados</button></p>`;
    }
  };
  let modo = 'livre';
  const setModo = m => { modo = m; $$('#agModo button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m)); memo.render(); };
  $('#agModo').addEventListener('click', e => { const b = e.target.closest('button[data-m]'); if (b) setModo(b.dataset.m); });
  $('#agPets').addEventListener('click', e => {
    if (e.target.closest('[data-esquecer]')) { memo.esquecer(); memo.render(); msg('Pronto: seus dados foram apagados deste aparelho.', 'ok'); return; }
    const b = e.target.closest('[data-pet]'); if (!b) return; const d = memo.ler(); const p = d.pets[+b.dataset.pet];
    agf.elements.pet.value = p.nome; agf.elements.tutor.value = d.tutor; agf.elements.tel.value = d.tel; agf.elements.lembrar.checked = true;
    const r = agf.querySelector(`input[name=porte][value="${p.porte}"]`); if (r) r.checked = true;
    $$('[data-pet]', $('#agPets')).forEach(x => x.setAttribute('aria-pressed', x === b));
    total(); if (agData.value) carregar(); agData.focus();
  });
  if (memo.ler()) setModo('pets');
  agf.addEventListener('input', () => { if (!iniciado) { iniciado = true; track('agendamento_inicio'); } }, { once: true });
  agf.addEventListener('change', e => { if (e.target.name !== 'data') { total(); if (['sv', 'ad', 'porte'].includes(e.target.name) && agData.value) carregar(); } });
  agData.addEventListener('change', carregar);
  agSlots.addEventListener('click', e => { const b = e.target.closest('button[data-h]'); if (!b) return; agHora = b.dataset.h; $$('button', agSlots).forEach(x => x.setAttribute('aria-pressed', x === b)); });
  agf.addEventListener('submit', async e => {
    e.preventDefault(); if (enviando) return;
    const f = new FormData(agf);
    $$('[aria-invalid]', agf).forEach(x => x.removeAttribute('aria-invalid'));
    const need = [[f.get('pet').trim(), 'Informe o nome do pet.', 'pet'], [f.get('porte'), 'Escolha o porte do pet.', 'porte'], [agData.value, 'Escolha o dia.', 'data'], [agHora, 'Escolha um horário livre.', null], [f.get('tutor').trim(), 'Informe o seu nome.', 'tutor'], [f.get('tel').replace(/\D/g, '').length >= 10, 'Informe o WhatsApp com DDD.', 'tel']];
    const falta = need.find(n => !n[0]);
    if (falta) { msg(falta[1], 'err'); if (falta[2]) { let el = agf.elements[falta[2]]; if (el instanceof RadioNodeList) { $('#agPt').setAttribute('aria-invalid', 'true'); el = el[0]; } else el.setAttribute('aria-invalid', 'true'); el.focus(); } return; }
    enviando = true; btn.disabled = true; btn.setAttribute('aria-busy', 'true'); btn.innerHTML = '<span class="spinner"></span> Confirmando…';
    try {
      const r = await rpc('agendar_site', { p_unidade: null, p_data: agData.value, p_hora: agHora, p_tutor: f.get('tutor'), p_tel: f.get('tel'), p_pet: f.get('pet'), p_porte: f.get('porte'), p_servico: f.get('sv'), p_adicionais: f.get('sv') === 'clube' ? [] : f.getAll('ad'), p_obs: f.get('obs') || '' });
      if (r && r.ok) { // sucesso somente quando o servidor confirma a gravação
        const dt = new Date(agData.value + 'T12:00').toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' });
        const w = wa(`Olá! Acabei de agendar pelo site: ${f.get('pet')} (${f.get('sv') === 'clube' ? 'Clube Áxis' : f.get('sv')}), ${dt} às ${r.hora}.`);
        msg(`Agendamento confirmado! ${f.get('pet')} está agendado(a) para ${dt}, às ${r.hora}. <a href="${w}" target="_blank" rel="noopener" style="color:inherit">Avise-nos no WhatsApp</a>.`, 'ok');
        track('agendamento_concluido', { servico: f.get('sv'), porte: f.get('porte') });
        if (f.get('lembrar')) memo.salvar({ tutor: f.get('tutor').trim(), tel: f.get('tel').trim(), pet: { nome: f.get('pet').trim(), porte: f.get('porte') } });
        agf.reset(); agHora = ''; agSlots.innerHTML = vazio('Escolha um dia para ver os horários livres.'); total(); memo.render();
      } else {
        msg((r && r.msg) || 'Não foi possível agendar. Tente de novo.', 'err'); track('agendamento_erro', { etapa: 'confirmacao' });
        if (r && /ocupado/.test(r.msg)) carregar();
      }
    } catch (err) {
      msg(`Não foi possível agendar agora. Por favor, agende pelo WhatsApp ${U.tel}.`, 'err'); track('agendamento_erro', { etapa: 'rede' });
    } finally { enviando = false; btn.disabled = false; btn.removeAttribute('aria-busy'); btn.innerHTML = btnHtml; }
  });
  total();
}

/* ---------- reserva de hotel (preço, baia e porte validados no servidor) ---------- */
const hof = $('#hof');
if (hof) {
  const ent = $('#hoEnt'), sai = $('#hoSai'), he = $('#hoHe'), hs = $('#hoHs'), raca = $('#hoRaca'), peso = $('#hoPeso'), cot = $('#hoCot'), hoMsg = $('#hoMsg'), btn = $('#hoBtn'), btnHtml = btn.innerHTML;
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ymd = d => d.toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
  const addDia = (s, n) => { const d = new Date(s + 'T12:00'); d.setDate(d.getDate() + n); return ymd(d); };
  const brD = s => s.slice(8, 10) + '/' + s.slice(5, 7);
  const hoje = ymd(new Date()), abre = '2027-02-19', ini = addDia(hoje, 1) > abre ? addDia(hoje, 1) : abre;
  ent.min = ini; ent.max = addDia(hoje > abre ? hoje : abre, 365); sai.min = addDia(ini, 1);
  let racas = [], cotacao = null, seq = 0, enviando = false, iniciado = false;
  const msg = (t, k) => { hoMsg.className = 'msg' + (t ? ' msg--' + k : ''); hoMsg.innerHTML = t ? (k === 'ok' ? ICON_OK : ICON_ERR) + `<span>${t}</span>` : ''; };
  // mesma regra do servidor: porte pelo peso, nunca abaixo do porte mínimo da raça
  const porte = () => {
    const r = racas.find(x => x.n === raca.value), kg = parseFloat(String(peso.value).replace(',', '.'));
    if (!r || !(kg > 0)) return null; if (kg > 45) return 'X';
    const pp = kg <= 10 ? 'P' : kg <= 25 ? 'M' : 'G';
    return 'PMG'.indexOf(r.min) > 'PMG'.indexOf(pp) ? r.min : pp;
  };
  const mostraPorte = () => {
    const p = porte(), el = $('#hoPorte');
    el.innerHTML = !p ? 'Escolha a raça e informe o peso.' : p === 'X' ? '<b>Acima de 45 kg:</b>&nbsp;fale com a gente no WhatsApp.' : `<b>Porte ${p}</b>&nbsp;· baia ${p === 'G' ? 'para cães grandes' : 'P/M'}`;
  };
  const resumo = () => {
    const c = cotacao, p = porte();
    if (!c) { fill('hoTot', '–'); cot.innerHTML = ''; return; }
    if (!c.ok) { fill('hoTot', '–'); cot.innerHTML = `<span>${esc(c.msg)}</span>`; return; }
    const esp = c.noites.filter(n => +n.pct > 0);
    const livre = p === 'G' ? c.disponivelG : p && p !== 'X' ? c.disponivelPM : (c.disponivelG || c.disponivelPM);
    cot.innerHTML = `<ul><li><span>${c.qtd} ${c.qtd === 1 ? 'diária' : 'diárias'} (${brD(ent.value)}${he.value ? ' ' + he.value : ''} a ${brD(sai.value)}${hs.value ? ' ' + hs.value : ''})</span><b>${brl(+c.subtotal)}</b></li>`
      + (c.extra ? `<li class="esp"><span>Check-out depois do horário do check-in: +1 diária</span><b></b></li>` : '')
      + esp.map(n => `<li class="esp"><span>Diária de ${brD(n.d)}${n.nome ? ' · ' + esc(n.nome) : ''}: +${+n.pct}%</span><b>${brl(+n.valor)}</b></li>`).join('') + '</ul>'
      + `<div class="clube"><span>Assinante do Clube Áxis (−${+c.descClubePct}%)</span><b>${brl(+c.totalClube)}</b></div>`
      + (livre ? '' : `<span class="esp" style="color:var(--err-ink)">Sem baia livre${p && p !== 'X' ? ' para porte ' + p : ''} em todas as noites desse período. Tente outras datas.</span>`);
    fill('hoTot', brl(+c.subtotal));
    const nota = $('#hoNota');
    if (nota && c.pagamento) {
      nota.textContent = c.pagamento === 'loja' ? 'O pagamento é feito na loja. Seus dados são usados só para a hospedagem do seu pet.'
        : `A baia fica guardada por ${c.prazoPg || 30} minutos para o pagamento: ${c.pagamento === 'ipag' ? 'Pix, cartão de crédito ou débito' : 'Pix com QR Code'}. Seus dados são usados só para a hospedagem do seu pet.`;
      btn.innerHTML = btnHtml.replace(/Reservar e pagar|Reservar hotel/, c.pagamento === 'loja' ? 'Reservar hotel' : 'Reservar e pagar');
    }
  };
  // horários vêm do servidor (mesmas regras da reserva); mantém a escolha se ainda valer
  const opcoes = (sel, lista, vazio) => {
    const v = sel.value; lista = Array.isArray(lista) ? lista : [];
    sel.innerHTML = `<option value="">${lista.length ? 'Escolha o horário' : vazio}</option>` + lista.map(h => `<option${h === v ? ' selected' : ''}>${h}</option>`).join('');
    sel.disabled = !lista.length;
  };
  const cotar = async () => {
    msg(''); if (ent.value) { sai.min = addDia(ent.value, 1); if (sai.value && sai.value <= ent.value) sai.value = ''; }
    if (!ent.value || !sai.value) { cotacao = null; resumo(); if (!ent.value) opcoes(he, [], 'Escolha a data de entrada'); if (!sai.value) opcoes(hs, [], 'Escolha a data de saída'); return; }
    const n = ++seq; cot.innerHTML = '<span class="muted" style="display:inline-flex;gap:8px;align-items:center"><span class="spinner"></span> Calculando…</span>';
    try {
      const c = await rpc('hotel_cotacao', { p_unidade: null, p_entrada: ent.value, p_saida: sai.value, p_hora_entrada: he.value || null, p_hora_saida: hs.value || null });
      if (n !== seq) return;
      opcoes(he, c && c.horariosEntrada, 'Sem check-in nesta data'); opcoes(hs, c && c.horariosSaida, 'Sem check-out nesta data');
      cotacao = c; resumo();
    }
    catch (e) { if (n === seq) { cotacao = null; cot.innerHTML = `<span>Não conseguimos calcular agora. Reserve pelo <a class="link" href="${wa('Olá! Quero reservar o hotel da Áxis Pet.')}">WhatsApp</a>.</span>`; track('hotel_erro', { etapa: 'cotacao' }); } }
  };
  rpc('hotel_racas', { p_unidade: null }).then(l => {
    racas = Array.isArray(l) ? l : [];
    raca.innerHTML = '<option value="">Escolha a raça</option>' + racas.map(r => `<option>${esc(r.n)}</option>`).join('');
  }).catch(() => { raca.innerHTML = '<option value="">Não foi possível carregar as raças</option>'; track('hotel_erro', { etapa: 'racas' }); });
  hof.addEventListener('input', () => { if (!iniciado) { iniciado = true; track('hotel_inicio'); } }, { once: true });
  [ent, sai, he, hs].forEach(el => el.addEventListener('change', cotar));
  [raca, peso].forEach(el => el.addEventListener('input', () => { mostraPorte(); resumo(); }));
  /* ----- pagamento da pré-reserva: Pix com QR Code (chave da loja) ou checkout do iPag ----- */
  const pg = $('#hoPg'), FN = SB + '/functions/v1/hotel-pagamento', PGK = 'axis_hotel_pg_v1';
  const hhmm = iso => new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });
  let relogio = null;
  const guardar = r => { try { sessionStorage.setItem(PGK, JSON.stringify({ reserva: r.reserva, token: r.token })); } catch (e) {} };
  const lido = () => { try { return JSON.parse(sessionStorage.getItem(PGK)) || null; } catch (e) { return null; } };
  const contar = ate => {
    clearInterval(relogio);
    const el = $('.tempo', pg); if (!el) return;
    const t = () => { const ms = new Date(ate) - new Date(); if (ms <= 0) { el.textContent = 'prazo encerrado'; clearInterval(relogio); return; } el.textContent = `${Math.floor(ms / 60000)}:${String(Math.floor(ms % 60000 / 1000)).padStart(2, '0')}`; };
    t(); relogio = setInterval(t, 1000);
  };
  const carregaQr = () => window.qrcode ? Promise.resolve() : new Promise((ok, erro) => { const s = document.createElement('script'); s.src = '/assets/qrcode.js'; s.onload = ok; s.onerror = erro; document.head.append(s); });
  const fim = (t, k = 'ok') => { clearInterval(relogio); pg.hidden = true; pg.innerHTML = ''; msg(t, k); try { sessionStorage.removeItem(PGK); } catch (e) {} };
  const mostrarPix = async r => {
    pg.hidden = false;
    pg.innerHTML = `<h3>Pague com Pix para confirmar</h3>
      <p style="margin:0">Valor: <b>${brl(+r.total)}</b> · a baia fica guardada até <b>${hhmm(r.pagarAte)}</b> (faltam <span class="tempo"></span>).</p>
      <div class="qr" aria-label="QR Code Pix"><span class="muted">Gerando QR Code…</span></div>
      <label class="field"><span>Pix copia e cola</span><textarea class="textarea" readonly rows="3">${esc(r.pix)}</textarea></label>
      <div class="row2"><button type="button" class="btn btn--secondary" data-pg="copiar">Copiar código Pix</button><button type="button" class="btn btn--primary" data-pg="paguei">Já paguei</button></div>
      <p class="note" style="margin:0">Pix para Áxis Pet, chave CNPJ 50.630.278/0001-10. Depois de pagar, toque em <b>Já paguei</b>: conferimos e confirmamos pelo WhatsApp.</p>`;
    contar(r.pagarAte);
    try { await carregaQr(); const q = window.qrcode(0, 'M'); q.addData(r.pix); q.make(); $('.qr', pg).innerHTML = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); }
    catch (e) { $('.qr', pg).innerHTML = '<span class="muted">Use o Pix copia e cola abaixo.</span>'; }
    pg.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  const mostrarIpag = r => {
    pg.hidden = false;
    pg.innerHTML = `<h3>Pague para confirmar</h3>
      <p style="margin:0">Valor: <b>${brl(+r.total)}</b> · a baia fica guardada até <b>${hhmm(r.pagarAte)}</b> (faltam <span class="tempo"></span>).</p>
      <button type="button" class="btn btn--primary btn--block" data-pg="ipag">Pagar agora: Pix, crédito ou débito</button>
      <p class="note" style="margin:0">A página segura de pagamento do iPag abre em outra aba. Depois de pagar, volte para esta aba: a confirmação aparece aqui. Não guardamos dados de cartão.</p>`;
    contar(r.pagarAte); pg.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  pg.addEventListener('click', async e => {
    const b = e.target.closest('[data-pg]'); if (!b || b.disabled) return; const k = lido();
    if (b.dataset.pg === 'copiar') {
      const ta = $('textarea', pg); ta.select();
      try { await navigator.clipboard.writeText(ta.value); } catch (err) { document.execCommand && document.execCommand('copy'); }
      b.textContent = 'Código copiado!'; track('hotel_pix_copiado'); return;
    }
    if (!k) return;
    b.disabled = true;
    try {
      if (b.dataset.pg === 'paguei') {
        const r = await rpc('hotel_pix_informado', { p_reserva: k.reserva, p_token: k.token });
        if (r && r.ok) { track('hotel_pix_informado'); fim('Recebemos seu aviso! Vamos conferir o Pix e confirmar a reserva pelo WhatsApp. A baia continua guardada para você.'); }
        else { msg(esc((r && r.msg) || 'Não foi possível registrar agora.'), 'err'); b.disabled = false; }
      } else if (b.dataset.pg === 'ipag') {
        // A aba é aberta já no clique (sem esperar a função) para o navegador não bloquear como pop-up
        const aba = window.open('', '_blank');
        b.innerHTML = '<span class="spinner"></span> Abrindo o pagamento…';
        const res = await fetch(FN, { method: 'POST', headers: { apikey: SBK, 'Content-Type': 'application/json' }, body: JSON.stringify({ acao: 'checkout', reserva: k.reserva, token: k.token }) });
        const j = await res.json().catch(() => null);
        if (j && j.ok && /^https:\/\//.test(j.link)) {
          track('hotel_checkout_aberto');
          if (aba && !aba.closed) { aba.location.href = j.link; aguardarPagamento(k); b.disabled = false; b.textContent = 'Abrir o pagamento de novo'; }
          else location.href = j.link;
          return;
        }
        if (aba && !aba.closed) aba.close();
        msg(esc((j && j.msg) || 'Não foi possível abrir o pagamento agora.'), 'err'); b.disabled = false; b.textContent = 'Tentar de novo';
      }
    } catch (err) { msg(`Não foi possível concluir agora. Fale com a gente no WhatsApp ${U.tel}.`, 'err'); b.disabled = false; }
  });
  // Enquanto o tutor paga na outra aba, confere no iPag a cada 10 s (para quando confirmar ou o prazo acabar)
  let esperando = null;
  const aguardarPagamento = k => {
    if (esperando) return;
    const passo = async () => {
      try { await fetch(FN, { method: 'POST', headers: { apikey: SBK, 'Content-Type': 'application/json' }, body: JSON.stringify({ acao: 'conferir', reserva: k.reserva, token: k.token }) }); } catch (e) {}
      const s = await rpc('hotel_pagamento_status', { p_reserva: k.reserva, p_token: k.token }).catch(() => null);
      if (s && s.ok && s.status === 'reservado') { clearInterval(esperando); esperando = null; track('hotel_pago'); fim(`Pagamento aprovado! Reserva confirmada de ${brD(s.entrada)} às ${s.horaEntrada} a ${brD(s.saida)} às ${s.horaSaida}. Até lá!`); }
      else if (s && s.ok && s.status !== 'aguardando_pagamento') { clearInterval(esperando); esperando = null; fim('O prazo desta pré-reserva acabou. Se o pagamento foi feito, fale com a gente no WhatsApp que resolvemos.', 'err'); }
    };
    esperando = setInterval(passo, 10000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && esperando) passo(); });
  };
  const pagar = r => { guardar(r); if (r.meio === 'pix' && r.pix) mostrarPix(r); else mostrarIpag(r); };
  // volta do checkout do iPag (?reserva=...): confere a situação
  const voltou = new URLSearchParams(location.search).get('reserva'), k0 = lido();
  if (voltou && k0 && k0.reserva === voltou) {
    (async () => {
      msg('Conferindo o pagamento…', 'ok');
      try { await fetch(FN, { method: 'POST', headers: { apikey: SBK, 'Content-Type': 'application/json' }, body: JSON.stringify({ acao: 'conferir', reserva: k0.reserva, token: k0.token }) }); } catch (e) {}
      for (let i = 0; i < 6; i++) {
        const s = await rpc('hotel_pagamento_status', { p_reserva: k0.reserva, p_token: k0.token }).catch(() => null);
        if (s && s.ok && s.status === 'reservado') { track('hotel_pago'); fim(`Pagamento aprovado! Reserva confirmada de ${brD(s.entrada)} às ${s.horaEntrada} a ${brD(s.saida)} às ${s.horaSaida}. Até lá!`); return; }
        if (s && s.ok && s.status === 'aguardando_pagamento') { if (i === 5) { mostrarIpag({ ...s, ...k0 }); msg('O pagamento ainda não foi aprovado. Você pode tentar de novo enquanto a baia estiver guardada.', 'err'); } }
        else if (s && s.ok) { fim('O prazo desta pré-reserva acabou. Se o pagamento foi feito, fale com a gente no WhatsApp que resolvemos.', 'err'); return; }
        await new Promise(ok => setTimeout(ok, 2500));
      }
    })();
    document.getElementById('reservar-hotel')?.scrollIntoView();
  }
  hof.addEventListener('submit', async e => {
    e.preventDefault(); if (enviando) return;
    const f = new FormData(hof), p = porte();
    $$('[aria-invalid]', hof).forEach(x => x.removeAttribute('aria-invalid'));
    const need = [[ent.value, 'Escolha a entrada.', 'entrada'], [he.value, 'Escolha o horário do check-in.', 'horaEntrada'], [sai.value, 'Escolha a saída.', 'saida'], [hs.value, 'Escolha o horário do check-out.', 'horaSaida'], [f.get('pet').trim(), 'Informe o nome do pet.', 'pet'], [raca.value, 'Escolha a raça.', 'raca'], [p, 'Informe o peso do pet.', 'peso'], [p !== 'X', 'Hospedamos cães de até 45 kg. Fale com a gente no WhatsApp.', 'peso'], [f.get('tutor').trim(), 'Informe o seu nome.', 'tutor'], [f.get('tel').replace(/\D/g, '').length >= 10, 'Informe o WhatsApp com DDD.', 'tel']];
    const falta = need.find(n => !n[0]);
    if (falta) { msg(falta[1], 'err'); const el = hof.elements[falta[2]]; el.setAttribute('aria-invalid', 'true'); el.focus(); return; }
    enviando = true; btn.disabled = true; btn.setAttribute('aria-busy', 'true'); btn.innerHTML = '<span class="spinner"></span> Reservando…';
    try {
      const r = await rpc('reservar_hotel_site', { p_unidade: null, p_entrada: ent.value, p_saida: sai.value, p_hora_entrada: he.value, p_hora_saida: hs.value, p_tutor: f.get('tutor'), p_tel: f.get('tel'), p_pet: f.get('pet'), p_raca: raca.value, p_peso: parseFloat(String(peso.value).replace(',', '.')), p_obs: f.get('obs') || '' });
      if (r && r.ok && r.pagar) { // pré-reserva: baia guardada até o pagamento
        msg(`Pré-reserva feita para ${esc(f.get('pet'))}: ${brD(ent.value)} às ${he.value} a ${brD(sai.value)} às ${hs.value}, ${r.noites} ${r.noites === 1 ? 'diária' : 'diárias'}${r.clube ? ' com o desconto do Clube Áxis' : ''}. Falta só o pagamento.`, 'ok');
        track('hotel_pre_reserva', { noites: r.noites, porte: r.porte, clube: !!r.clube, meio: r.meio });
        pagar(r); hof.reset(); cotacao = null; resumo(); mostraPorte(); opcoes(he, [], 'Escolha a data de entrada'); opcoes(hs, [], 'Escolha a data de saída');
      } else if (r && r.ok) { // sucesso somente quando o servidor confirma a gravação
        const t = `${brD(ent.value)} às ${he.value} a ${brD(sai.value)} às ${hs.value}`;
        const w = wa(`Olá! Acabei de reservar o hotel pelo site: ${f.get('pet')} (${raca.value}), de ${t}.`);
        msg(`Reserva confirmada! ${esc(f.get('pet'))} está com a baia reservada de ${t}: ${r.noites} ${r.noites === 1 ? 'diária' : 'diárias'}, total ${brl(+r.total)}${r.clube ? ' com o desconto do Clube Áxis' : ''}. <a href="${w}" target="_blank" rel="noopener" style="color:inherit">Avise-nos no WhatsApp</a>.`, 'ok');
        track('hotel_concluido', { noites: r.noites, porte: r.porte, clube: !!r.clube });
        hof.reset(); cotacao = null; resumo(); mostraPorte(); opcoes(he, [], 'Escolha a data de entrada'); opcoes(hs, [], 'Escolha a data de saída');
      } else {
        msg(esc((r && r.msg) || 'Não foi possível reservar. Tente de novo.'), 'err'); track('hotel_erro', { etapa: 'confirmacao' });
        cotar();
      }
    } catch (err) {
      msg(`Não foi possível reservar agora. Por favor, fale pelo WhatsApp ${U.tel}.`, 'err'); track('hotel_erro', { etapa: 'rede' });
    } finally { enviando = false; btn.disabled = false; btn.removeAttribute('aria-busy'); btn.innerHTML = btnHtml; }
  });
}

/* ---------- formulário de interesse em franquias (envia pelo WhatsApp) ---------- */
const flead = $('#flead');
if (flead) flead.addEventListener('submit', e => {
  e.preventDefault();
  for (const el of $$('[required]', flead)) if (!el.value.trim()) { el.setAttribute('aria-invalid', 'true'); el.focus(); el.reportValidity && el.reportValidity(); return; }
  const fd = new FormData(flead); const mods = fd.getAll('mod').join(', ') || 'não informado';
  const t = `Olá! Tenho interesse na franquia Áxis Pet.\nNome: ${fd.get('nome')}\nCidade: ${fd.get('cidade')}${fd.get('uf') ? '/' + fd.get('uf') : ''}\nTelefone: ${fd.get('tel')}\nE-mail: ${fd.get('email') || '-'}\nCapital: ${fd.get('capital') || '-'}\nMódulos: ${mods}`;
  track('franquia_interesse', { modulos: fd.getAll('mod').length });
  const fm = $('#fMsg'); if (fm) { fm.className = 'msg msg--ok'; fm.innerHTML = ICON_OK + '<span>Abrimos o WhatsApp com os seus dados. É só enviar a mensagem.</span>'; }
  const a = document.createElement('a'); a.href = wa(t); a.target = '_blank'; a.rel = 'noopener'; document.body.append(a); a.click(); a.remove();
});

/* ---------- visualização de planos ---------- */
const cl = $('#clube');
if (cl && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { track('clube_visualizado'); io.disconnect(); } }, { threshold: .35 });
  io.observe(cl);
}

/* ---------- WhatsApp flutuante: some sobre formulários e rodapé ---------- */
const fab = $('.wa-fab');
if (fab && 'IntersectionObserver' in window) {
  const alvos = $$('#agf, #hof, #flead, .footer, .hero'); const vis = new Set();
  const io = new IntersectionObserver(es => { es.forEach(x => x.isIntersecting ? vis.add(x.target) : vis.delete(x.target)); fab.classList.toggle('hide', vis.size > 0); }, { threshold: .05 });
  alvos.forEach(a => io.observe(a));
}

/* ---------- aparição sutil ---------- */
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.reveal').forEach(el => io.observe(el));
} else $$('.reveal').forEach(el => el.classList.add('in'));
})();
