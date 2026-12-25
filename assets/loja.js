/* Áxis Pet — loja online. Preço, estoque e frete são sempre recalculados no servidor (loja_criar_pedido). */
(() => {
'use strict';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const grid = $('#ljGrid'); if (!grid) return;
const SB = 'https://tnjgjvippibefvkuayph.supabase.co';
const SBK = 'sb_publishable_Ll_4SHOPfPvUTjlrXfBRtQ_4mUaHIUj'; // chave pública (publishable): o banco só aceita as funções liberadas
const rpc = (fn, body) => fetch(SB + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: SBK, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  .then(async r => { const j = await r.json().catch(() => null); if (!r.ok) throw new Error((j && j.message) || 'erro'); return j; });
const WA = '5548988293405', TEL = '(48) 98829-3405';
const wa = t => `https://wa.me/${WA}?text=` + encodeURIComponent(t);
const brl = v => (+v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const track = (event, p = {}) => { try { (window.dataLayer = window.dataLayer || []).push({ event, ...p }); } catch (e) {} };
const SVG = d => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC_SEM = SVG('<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>');
const IC_OK = SVG('<path d="M21.801 10A10 10 0 1 1 17 3.335"/><path d="m9 11 3 3L22 4"/>');
const IC_ERR = SVG('<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>');
const IC_X = SVG('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>');

const CK = 'axis_carrinho_v1', PK = 'axis_loja_pedido_v1';
let LOJA = { ativo: false, retirada: true, entrega: true, faixas: [], maxItem: 10, pesoMax: 20 }, PROD = [], byId = new Map(), cat = '', q = '';
let cart = (() => { try { const c = JSON.parse(localStorage.getItem(CK)); return c && typeof c === 'object' ? c : {}; } catch (e) { return {}; } })();
const salvaCart = () => { try { localStorage.setItem(CK, JSON.stringify(cart)); } catch (e) {} };
const linhas = () => Object.entries(cart).map(([id, n]) => ({ p: byId.get(id), n })).filter(x => x.p && x.n > 0);
const subtotal = () => linhas().reduce((s, x) => s + x.n * x.p.preco, 0);
const pesoTotal = () => linhas().reduce((s, x) => s + x.n * (+x.p.peso || 0), 0);
const kg = v => String(Math.round(v * 10) / 10).replace('.', ',') + ' kg';
const pesado = () => pesoTotal() > LOJA.pesoMax;
const limite = p => Math.max(0, Math.min(+p.disponivel || 0, LOJA.maxItem || 10));

/* ---------- vitrine ---------- */
const cont = $('#ljCont'), cats = $('#ljCats');
const foto = (p, cls = '') => p.fotos && p.fotos[0] ? `<img src="${esc(p.fotos[0])}" alt="" loading="lazy" decoding="async"${cls}>` : `<span class="lj-sem">${IC_SEM}</span>`;
const qtdCtl = (p, n) => `<div class="lj-qtd" data-id="${esc(p.id)}"><button type="button" data-q="-1" aria-label="Diminuir">−</button><span aria-live="polite">${n}</span><button type="button" data-q="1" aria-label="Aumentar"${n >= limite(p) ? ' disabled' : ''}>+</button></div>`;
const acao = p => { const n = cart[p.id] || 0; if (limite(p) <= 0) return '<span class="lj-esg">Esgotado no momento</span>'; return n ? qtdCtl(p, n) : `<button type="button" class="btn btn--primary lj-add" data-add="${esc(p.id)}">Adicionar</button>`; };
const card = p => `<article class="lj-card"><button type="button" class="lj-foto" data-ver="${esc(p.id)}" aria-label="Ver ${esc(p.nome)}">${foto(p)}</button>
  <div class="lj-corpo">${p.marca ? `<span class="lj-marca">${esc(p.marca)}</span>` : ''}<button type="button" class="lj-nome" data-ver="${esc(p.id)}">${esc(p.nome)}${p.conteudo ? ' · ' + esc(p.conteudo) : ''}</button>
  <span class="lj-preco">${brl(p.preco)}</span><div class="lj-acao">${acao(p)}</div></div></article>`;
const filtrados = () => { const t = norm(q).split(/\s+/).filter(Boolean); return PROD.filter(p => (!cat || p.categoria === cat) && t.every(w => p._busca.includes(w))).sort((a, b) => (limite(b) > 0) - (limite(a) > 0)); };
const desenha = () => {
  const l = filtrados();
  grid.innerHTML = l.map(card).join('');
  cont.textContent = PROD.length ? (l.length ? `${l.length} ${l.length === 1 ? 'produto' : 'produtos'}${cat ? ' em ' + cat : ''}${q ? ` para “${q}”` : ''}` : 'Nenhum produto encontrado. Tente outra palavra ou fale com a gente no WhatsApp.') : 'Os produtos da loja aparecem aqui em breve. Enquanto isso, peça pelo WhatsApp.';
  barra();
};
const desenhaCats = () => {
  const cs = [...new Set(PROD.map(p => p.categoria))];
  cats.hidden = cs.length < 2;
  cats.innerHTML = ['', ...cs].map(c => `<button type="button" class="chip" data-cat="${esc(c)}" aria-pressed="${c === cat}">${esc(c || 'Todos')}</button>`).join('');
};
cats.addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (!b) return; cat = b.dataset.cat; $$('[data-cat]', cats).forEach(x => x.setAttribute('aria-pressed', x === b)); desenha(); track('loja_categoria', { categoria: cat }); });
let tq; $('#ljQ').addEventListener('input', e => { clearTimeout(tq); tq = setTimeout(() => { q = e.target.value.trim(); desenha(); }, 150); });

const muda = (id, d) => {
  const p = byId.get(id); if (!p) return;
  const n = Math.max(0, Math.min(limite(p), (cart[id] || 0) + d));
  if (n) cart[id] = n; else delete cart[id];
  salvaCart(); if (d > 0) track('loja_add', { produto: p.codigo || id });
  desenha(); if (prodDlg.open) abreProd(id, true); if (cartDlg.open) desenhaCart();
};
document.addEventListener('click', e => {
  const a = e.target.closest('[data-add]'); if (a) return muda(a.dataset.add, 1);
  const b = e.target.closest('.lj-qtd [data-q]'); if (b) return muda(b.closest('.lj-qtd').dataset.id, +b.dataset.q);
  const v = e.target.closest('[data-ver]'); if (v) return abreProd(v.dataset.ver);
  const r = e.target.closest('[data-rm]'); if (r) { delete cart[r.dataset.rm]; salvaCart(); desenha(); desenhaCart(); }
  const f = e.target.closest('[data-fechar]'); if (f) f.closest('dialog').close();
});
$$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));

/* ---------- detalhe do produto ---------- */
const prodDlg = $('#ljProd'), prodIn = $('#ljProdIn');
const abreProd = (id, manter) => {
  const p = byId.get(id); if (!p) return; const f = p.fotos || [];
  const atual = manter ? +(prodIn.dataset.atual || 0) : 0;
  const car = String(p.caracteristicas || '').split('\n').map(s => s.trim()).filter(Boolean);
  prodIn.dataset.atual = atual; prodIn.dataset.id = id;
  prodIn.innerHTML = `<div class="lj-dlg-head"><span class="lj-marca" style="flex:1">${esc(p.categoria)}</span><button type="button" class="lj-x" data-fechar aria-label="Fechar">${IC_X}</button></div>
    <div class="lj-det"><div class="lj-det-fotos"><div class="lj-grande">${f.length ? `<img src="${esc(f[atual] || f[0])}" alt="${esc(p.nome)}">` : `<span class="lj-sem" style="display:grid;place-items:center;height:100%">${IC_SEM}</span>`}</div>
    ${f.length > 1 ? `<div class="lj-miniaturas">${f.map((u, i) => `<button type="button" data-foto="${i}" aria-label="Foto ${i + 1}" aria-current="${i === atual}"><img src="${esc(u)}" alt=""></button>`).join('')}</div>` : ''}</div>
    <div>${p.marca ? `<span class="lj-marca">${esc(p.marca)}</span>` : ''}<h2 id="ljProdT">${esc(p.nome)}</h2>${p.conteudo ? `<p class="muted" style="margin:0">${esc(p.conteudo)}</p>` : ''}
    ${car.length ? `<ul>${car.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}
    <div class="lj-preco">${brl(p.preco)}</div><div style="margin-top:var(--s3)">${acao(p)}</div>
    ${cart[p.id] ? '<button type="button" class="btn btn--secondary btn--block" style="margin-top:var(--s3)" data-abrir-cart>Ver carrinho</button>' : ''}
    ${p.codigo ? `<p class="note">Código ${esc(p.codigo)}</p>` : ''}</div></div>`;
  if (!prodDlg.open) { prodDlg.showModal(); track('loja_produto', { produto: p.codigo || id }); }
};
prodIn.addEventListener('click', e => { const b = e.target.closest('[data-foto]'); if (b) { prodIn.dataset.atual = b.dataset.foto; abreProd(prodIn.dataset.id, true); } });
document.addEventListener('click', e => { if (e.target.closest('[data-abrir-cart]')) { prodDlg.close(); abreCart(); } });

/* ---------- barra e carrinho ---------- */
const barraEl = $('#ljBarra');
const barra = () => {
  const l = linhas(), n = l.reduce((s, x) => s + x.n, 0);
  barraEl.hidden = !n && !pendente();
  if (n) { $('#ljBarraTxt').textContent = `${n} ${n === 1 ? 'item' : 'itens'}`; $('#ljBarraTot').textContent = brl(subtotal()); }
  else if (pendente()) { $('#ljBarraTxt').textContent = 'Acompanhar meu pedido'; $('#ljBarraTot').textContent = ''; }
};
barraEl.addEventListener('click', () => abreCart());
const cartDlg = $('#ljCart'), itensEl = $('#ljItens'), form = $('#ljForm'), pg = $('#ljPg'), msgEl = $('#ljMsg'), btn = $('#ljBtn'), btnHtml = btn.innerHTML;
const msg = (t, k = 'err') => { msgEl.className = 'msg msg--' + k; msgEl.innerHTML = t ? (k === 'ok' ? IC_OK : IC_ERR) + `<span>${t}</span>` : ''; };
const abreCart = () => {
  const k = pendente();
  if (k && !linhas().length) { form.hidden = true; itensEl.innerHTML = ''; mostrarPix(k); }
  else { pg.hidden = true; form.hidden = false; desenhaCart(); }
  if (!cartDlg.open) cartDlg.showModal();
  track('loja_carrinho');
};
const entrega = () => form.entrega.value;
let frete = null; // {ok, km, valor, ...} do servidor; null = ainda não calculado
const desenhaCart = () => {
  const l = linhas();
  itensEl.innerHTML = l.length ? l.map(({ p, n }) => `<div class="lj-linha">${p.fotos && p.fotos[0] ? `<img src="${esc(p.fotos[0])}" alt="">` : `<span class="lj-mini-sem">${IC_SEM}</span>`}
    <div><b>${esc(p.nome)}</b><small>${brl(p.preco)} cada${n >= limite(p) ? ' · máximo disponível' : ''}</small><br><button type="button" class="btn-link" data-rm="${esc(p.id)}">Remover</button></div>
    <div class="lj-dir">${qtdCtl(p, n)}<b>${brl(n * p.preco)}</b></div></div>`).join('') : `<p class="lj-vazio">Seu carrinho está vazio.</p>`;
  form.hidden = !l.length;
  // opções de entrega conforme a loja
  const [rRet, rLoc] = $$('input[name=entrega]', form);
  rRet.closest('.chip').hidden = !LOJA.retirada; rLoc.closest('.chip').hidden = !LOJA.entrega;
  if (!LOJA.retirada && LOJA.entrega) rLoc.checked = true;
  $('#ljEnd').hidden = entrega() !== 'local'; $('#ljRetNota').hidden = entrega() !== 'retirada';
  if (frete && frete.ok && entrega() === 'local') { cotaFrete(); } else resumo();
  btn.innerHTML = LOJA.ativo ? btnHtml : 'Pedir pelo WhatsApp';
};
const resumo = () => {
  const sub = subtotal(), loc = entrega() === 'local';
  const vf = loc ? (frete && frete.ok && !pesado() ? +frete.valor : null) : 0;
  $('#ljResumo').innerHTML = `<span>Produtos</span><b>${brl(sub)}</b>
    <span>${loc ? 'Entrega' + (frete && frete.ok ? ` (${String(frete.km).replace('.', ',')} km)` : '') : 'Retirada na loja'}</span><b>${vf == null ? '—' : vf === 0 ? 'Grátis' : brl(vf)}</b>
    ${pesoTotal() > 0 ? `<span>Peso aproximado</span><b>${kg(pesoTotal())}</b>` : ''}
    <span class="tot">Total</span><b class="tot">${brl(sub + (vf || 0))}</b>`;
  if (loc && pesado()) { $('#ljFrete').className = 'lj-frete err'; $('#ljFrete').innerHTML = `${IC_ERR} O pedido tem ${kg(pesoTotal())} e passa do limite de ${kg(LOJA.pesoMax)} por entrega. Escolha retirar na loja ou divida em dois pedidos.`; return; }
  if (loc && frete && frete.ok) $('#ljFrete').innerHTML = `${IC_OK} ` + (+frete.valor === 0 ? `Entrega grátis para esse endereço (${String(frete.km).replace('.', ',')} km).` : `Entregamos aí: ${brl(frete.valor)} (${String(frete.km).replace('.', ',')} km).${frete.gratisAcima > sub ? ` Faltam ${brl(frete.gratisAcima - sub)} para a entrega grátis.` : ''}`);
};
form.addEventListener('change', e => { if (e.target.name === 'entrega') { msg(''); desenhaCart(); } });

/* ---------- endereço: CEP (ViaCEP) e localização (OpenStreetMap) para o frete ---------- */
const fEl = $('#ljFrete');
const setFrete = (t, k) => { fEl.className = 'lj-frete ' + (k || ''); fEl.innerHTML = t ? (k === 'err' ? IC_ERR : k === 'ok' ? IC_OK : '') + ' ' + t : ''; };
let geo = null, geoSeq = 0; // {lat, lng, fonte}
form.cep.addEventListener('input', async () => {
  let v = form.cep.value.replace(/\D/g, '').slice(0, 8); form.cep.value = v.length > 5 ? v.slice(0, 5) + '-' + v.slice(5) : v;
  if (v.length !== 8) return;
  try {
    const r = await fetch(`https://viacep.com.br/ws/${v}/json/`).then(x => x.json());
    if (r.erro) { setFrete('CEP não encontrado. Confira os números.', 'err'); return; }
    if (r.logradouro) form.rua.value = r.logradouro; if (r.bairro) form.bairro.value = r.bairro; if (r.localidade) form.cidade.value = r.localidade;
    (form.numero.value ? form.complemento : form.numero).focus();
    localizar();
  } catch (e) { setFrete('Não conseguimos buscar o CEP agora. Preencha a rua e o bairro.', ''); }
});
let tl; ['numero', 'rua', 'bairro', 'cidade'].forEach(n => form[n].addEventListener('input', () => { clearTimeout(tl); geo = geo && geo.fonte === 'gps' ? geo : null; frete = null; resumo(); tl = setTimeout(localizar, 900); }));
const nominatim = async params => {
  const u = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=br&' + new URLSearchParams(params);
  const r = await fetch(u, { headers: { 'Accept-Language': 'pt-BR' } }).then(x => x.json()); return r && r[0] ? { lat: +r[0].lat, lng: +r[0].lon } : null;
};
const localizar = async () => {
  if (geo && geo.fonte === 'gps') return cotaFrete();
  const rua = form.rua.value.trim(), num = form.numero.value.trim(), cid = form.cidade.value.trim() || 'Criciúma', cep = form.cep.value.replace(/\D/g, '');
  if (rua.length < 3 || !num) { setFrete(rua.length >= 3 ? 'Informe o número para calcular a entrega.' : '', ''); return; }
  const s = ++geoSeq; setFrete('Calculando a entrega…', '');
  try {
    let g = await nominatim({ street: `${num} ${rua}`, city: cid, state: 'Santa Catarina' });
    if (!g) g = await nominatim({ street: rua, city: cid, state: 'Santa Catarina' });
    if (!g && cep.length === 8) g = await nominatim({ postalcode: cep.slice(0, 5) + '-' + cep.slice(5), country: 'Brasil' });
    if (s !== geoSeq) return;
    if (!g) { setFrete('Não achamos esse endereço no mapa. Confira a rua ou use a sua localização atual.', 'err'); frete = null; resumo(); return; }
    geo = { ...g, fonte: 'endereco' }; cotaFrete();
  } catch (e) { if (s === geoSeq) { setFrete('Não conseguimos localizar agora. Use a sua localização atual ou retire na loja.', 'err'); } }
};
const cotaFrete = async () => {
  if (!geo) return;
  try {
    const r = await rpc('loja_frete', { p_unidade: null, p_lat: geo.lat, p_lng: geo.lng, p_subtotal: subtotal() });
    frete = r;
    if (r && r.ok) setFrete('', 'ok');
    else setFrete(esc((r && r.msg) || 'Não entregamos nesse endereço.'), 'err');
    track('loja_frete', { ok: !!(r && r.ok) });
  } catch (e) { frete = null; setFrete('Não conseguimos calcular a entrega agora.', 'err'); }
  resumo();
};
$('#ljGeo').addEventListener('click', () => {
  if (!navigator.geolocation) { setFrete('Seu navegador não informa a localização.', 'err'); return; }
  setFrete('Pegando a sua localização…', '');
  navigator.geolocation.getCurrentPosition(p => { geo = { lat: +p.coords.latitude.toFixed(6), lng: +p.coords.longitude.toFixed(6), fonte: 'gps' }; cotaFrete(); },
    () => setFrete('Não foi possível pegar a localização. Preencha o endereço.', 'err'), { enableHighAccuracy: true, timeout: 12000 });
});

/* ---------- pedido ---------- */
const telOk = t => { const d = String(t).replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, ''); return d.length === 10 || d.length === 11; };
const textoWa = () => {
  const l = linhas(), loc = entrega() === 'local';
  return `Olá! Quero fazer um pedido da loja:\n${l.map(({ p, n }) => `• ${n}x ${p.nome}${p.codigo ? ' (cód. ' + p.codigo + ')' : ''} — ${brl(n * p.preco)}`).join('\n')}\nProdutos: ${brl(subtotal())}\n${loc ? `Entrega: ${form.rua.value}, ${form.numero.value} — ${form.bairro.value}` : 'Retirada na loja'}${form.nome.value ? '\nNome: ' + form.nome.value : ''}`;
};
let enviando = false;
form.addEventListener('submit', async e => {
  e.preventDefault(); if (enviando) return; msg('');
  if (!linhas().length) return;
  if (!LOJA.ativo) { track('loja_whatsapp'); window.open(wa(textoWa()), '_blank', 'noopener'); return; }
  const loc = entrega() === 'local', nome = form.nome.value.trim(), tel = form.tel.value.trim();
  if (nome.length < 2) { msg('Informe o seu nome.'); form.nome.focus(); return; }
  if (!telOk(tel)) { msg('Informe um WhatsApp com DDD.'); form.tel.focus(); return; }
  if (loc && pesado()) { msg(`O pedido tem ${kg(pesoTotal())} e passa do limite de ${kg(LOJA.pesoMax)} por entrega. Escolha retirar na loja ou divida em dois pedidos.`); return; }
  if (loc) {
    if (form.cep.value.replace(/\D/g, '').length !== 8 || form.rua.value.trim().length < 3 || !form.numero.value.trim()) { msg('Informe o CEP, a rua e o número para a entrega.'); return; }
    if (!geo) { await localizar(); if (!geo) { msg('Não achamos o endereço no mapa. Use a sua localização atual ou escolha retirar na loja.'); return; } }
    if (!frete || !frete.ok) { msg(esc((frete && frete.msg) || 'Ainda não entregamos nesse endereço. Você pode retirar na loja.')); return; }
  }
  enviando = true; btn.disabled = true; btn.innerHTML = '<span class="spinner" aria-hidden="true"></span> Conferindo estoque…';
  try {
    const r = await rpc('loja_criar_pedido', {
      p_unidade: null, p_itens: linhas().map(({ p, n }) => ({ id: p.id, qtd: n })), p_entrega: loc ? 'local' : 'retirada', p_nome: nome, p_tel: tel,
      p_endereco: loc ? { cep: form.cep.value, rua: form.rua.value, numero: form.numero.value, complemento: form.complemento.value, bairro: form.bairro.value, cidade: form.cidade.value, referencia: form.referencia.value } : {},
      p_lat: loc ? geo.lat : null, p_lng: loc ? geo.lng : null, p_obs: form.obs.value || '' });
    if (r && r.ok) {
      const k = { pedido: r.pedido, token: r.token, numero: r.numero, total: r.total, pagarAte: r.pagarAte, pix: r.pix };
      try { localStorage.setItem(PK, JSON.stringify(k)); } catch (err) {}
      track('loja_pedido', { valor: +r.total, itens: r.itens.length, entrega: r.entrega });
      cart = {}; salvaCart(); form.reset(); geo = null; frete = null; setFrete('');
      itensEl.innerHTML = ''; form.hidden = true; desenha(); mostrarPix(k);
    } else {
      if (r && r.produto && byId.has(r.produto) && r.disponivel != null) { byId.get(r.produto).disponivel = +r.disponivel; if (cart[r.produto] > r.disponivel) { if (r.disponivel > 0) cart[r.produto] = +r.disponivel; else delete cart[r.produto]; salvaCart(); } desenha(); desenhaCart(); }
      msg(esc((r && r.msg) || 'Não foi possível fazer o pedido. Tente de novo.')); track('loja_erro', { etapa: 'pedido' });
    }
  } catch (err) { msg(`Não foi possível fazer o pedido agora. Fale com a gente pelo WhatsApp ${TEL}.`); track('loja_erro', { etapa: 'rede' }); }
  enviando = false; btn.disabled = false; btn.innerHTML = LOJA.ativo ? btnHtml : 'Pedir pelo WhatsApp';
});

/* ---------- Pix do pedido ---------- */
const pendente = () => { try { const k = JSON.parse(localStorage.getItem(PK)); return k && k.pedido && new Date(k.pagarAte) > new Date(Date.now() - 864e5) ? k : null; } catch (e) { return null; } };
const esquece = () => { try { localStorage.removeItem(PK); } catch (e) {} barra(); };
const hhmm = iso => new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });
let relogio = null;
const contar = ate => { clearInterval(relogio); const el = $('.tempo', pg); if (!el) return; const t = () => { const ms = new Date(ate) - new Date(); if (ms <= 0) { el.textContent = 'prazo encerrado'; clearInterval(relogio); return; } el.textContent = `${Math.floor(ms / 60000)}:${String(Math.floor(ms % 60000 / 1000)).padStart(2, '0')}`; }; t(); relogio = setInterval(t, 1000); };
const carregaQr = () => window.qrcode ? Promise.resolve() : new Promise((ok, erro) => { const s = document.createElement('script'); s.src = '/assets/qrcode.js'; s.onload = ok; s.onerror = erro; document.head.append(s); });
const fimPg = (t, k = 'ok', limpar = true) => { clearInterval(relogio); pg.hidden = false; pg.innerHTML = `<div class="msg msg--${k}">${k === 'ok' ? IC_OK : IC_ERR}<span>${t}</span></div><a class="btn btn--secondary btn--block" href="${wa('Olá! Sobre o meu pedido da loja online.')}" target="_blank" rel="noopener">Falar no WhatsApp</a><button type="button" class="btn btn--primary btn--block" data-fechar>Continuar comprando</button>`; if (limpar) esquece(); };
const mostrarPix = async k => {
  pg.hidden = false; form.hidden = true;
  const s = await rpc('loja_pedido_status', { p_pedido: k.pedido, p_token: k.token }).catch(() => null);
  if (s && s.ok && s.status !== 'aguardando_pagamento') {
    const t = { aguardando_confirmacao: `Recebemos o seu aviso de pagamento do pedido ${k.numero}. Vamos conferir o Pix e falar com você pelo WhatsApp.`, pago: `Pagamento confirmado! Estamos separando o pedido ${k.numero}.`, pronto: `O pedido ${k.numero} está pronto.`, saiu: `O pedido ${k.numero} saiu para entrega.`, entregue: `Pedido ${k.numero} entregue. Obrigado!`, retirado: `Pedido ${k.numero} retirado. Obrigado!`, cancelado: `O pedido ${k.numero} foi cancelado.`, expirado: `O prazo de pagamento do pedido ${k.numero} acabou. Se você já pagou, fale com a gente no WhatsApp que resolvemos.` }[s.status] || `Pedido ${k.numero}: ${s.status}.`;
    fimPg(t, ['cancelado', 'expirado'].includes(s.status) ? 'err' : 'ok', s.status !== 'aguardando_confirmacao'); return;
  }
  pg.innerHTML = `<h3>Pedido ${esc(k.numero)}: pague com Pix</h3>
    <p style="margin:0">Valor: <b>${brl(k.total)}</b> · os produtos ficam guardados até <b>${hhmm(k.pagarAte)}</b> (faltam <span class="tempo"></span>).</p>
    <div class="qr" aria-label="QR Code Pix"><span class="muted">Gerando QR Code…</span></div>
    <label class="field"><span>Pix copia e cola</span><textarea class="textarea" readonly rows="3">${esc(k.pix)}</textarea></label>
    <div class="form-row"><button type="button" class="btn btn--secondary" data-pg="copiar">Copiar código Pix</button><button type="button" class="btn btn--primary" data-pg="paguei">Já paguei</button></div>
    <p class="note" style="margin:0">Pix para Áxis Pet, chave CNPJ 50.630.278/0001-10. Depois de pagar, toque em <b>Já paguei</b>: conferimos e avisamos pelo WhatsApp.</p>`;
  contar(k.pagarAte);
  try { await carregaQr(); const qq = window.qrcode(0, 'M'); qq.addData(k.pix); qq.make(); $('.qr', pg).innerHTML = qq.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); }
  catch (e) { $('.qr', pg).innerHTML = '<span class="muted">Use o Pix copia e cola abaixo.</span>'; }
};
pg.addEventListener('click', async e => {
  const b = e.target.closest('[data-pg]'); if (!b || b.disabled) return; const k = pendente(); if (!k) return;
  if (b.dataset.pg === 'copiar') { const ta = $('textarea', pg); ta.select(); try { await navigator.clipboard.writeText(ta.value); } catch (err) { document.execCommand && document.execCommand('copy'); } b.textContent = 'Código copiado!'; track('loja_pix_copiado'); return; }
  b.disabled = true; b.textContent = 'Enviando…';
  try {
    const r = await rpc('loja_pix_informado', { p_pedido: k.pedido, p_token: k.token });
    if (r && r.ok) { track('loja_pix_informado'); fimPg(`Recebemos seu aviso! Vamos conferir o Pix do pedido ${k.numero} e falar com você pelo WhatsApp. Os produtos continuam guardados.`, 'ok', false); }
    else fimPg(esc((r && r.msg) || 'Não foi possível registrar o aviso.'), 'err');
  } catch (err) { b.disabled = false; b.textContent = 'Já paguei'; }
});

/* ---------- carga ---------- */
const faixasTxt = f => f.map(x => `até ${String(x.km).replace('.', ',')} km ${brl(x.valor)}`).join(' · ');
rpc('loja_catalogo', { p_unidade: null }).then(r => {
  if (!r || !r.ok) throw new Error('catalogo');
  LOJA = { ativo: !!r.ativo, retirada: r.retirada !== false, entrega: r.entrega !== false, faixas: r.faixas || [], maxItem: +r.maxItem || 10, pesoMax: +r.pesoMax || 20 };
  PROD = (r.produtos || []).map(p => ({ ...p, preco: +p.preco, peso: +p.peso || 0, disponivel: +p.disponivel, _busca: norm([p.nome, p.marca, p.categoria, p.conteudo, p.codigo].join(' ')) }));
  byId = new Map(PROD.map(p => [p.id, p]));
  for (const id of Object.keys(cart)) { const p = byId.get(id); if (!p || limite(p) <= 0) delete cart[id]; else cart[id] = Math.min(cart[id], limite(p)); }
  salvaCart();
  $('#ljFechada').hidden = LOJA.ativo;
  if (!PROD.length) $('#ljFechada p').innerHTML = '<b>Nossa loja online está sendo montada.</b> Os produtos aparecem aqui em breve. Enquanto isso, peça pelo WhatsApp e retire na loja a partir da inauguração.';
  if (LOJA.faixas.length) { const g = Math.min(...LOJA.faixas.map(x => +x.gratisAcima || Infinity)); $('#ljFaixas').textContent = faixasTxt(LOJA.faixas) + (isFinite(g) ? ` · grátis a partir de ${brl(g)}` : ''); }
  if (!LOJA.entrega) $('#ljFaixas').closest('.lj-aviso').hidden = true;
  desenhaCats(); desenha();
  if (location.hash === '#carrinho' && (linhas().length || pendente())) abreCart();
}).catch(() => { cont.innerHTML = `Não conseguimos carregar a loja agora. Peça pelo <a class="link" href="${wa('Olá! Quero fazer um pedido da loja.')}" target="_blank" rel="noopener">WhatsApp</a>.`; track('loja_erro', { etapa: 'catalogo' }); barra(); });
})();
