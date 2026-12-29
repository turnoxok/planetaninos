'use strict';
/* Weeb Reservas — página de reservas para el cliente final. Sin dependencias. Todo el texto se inserta con textContent. */
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], DSEM = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const pad = n => String(n).padStart(2, '0'), $ = (s, r = document) => r.querySelector(s);
const parse = f => { const [y, m, d] = f.split('-').map(Number); return new Date(y, m - 1, d); };
const flarga = f => { const d = parse(f); return `${DSEM[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`; };
const mesDe = f => f.slice(0, 7), nomMes = m => { const [y, mm] = m.split('-').map(Number); return `${MESES[mm - 1]} ${y}`; }, mesCorto = m => { const n = MESES[Number(m.split('-')[1]) - 1]; return n.charAt(0).toUpperCase() + n.slice(1); };
const sumMes = (m, n) => { const [y, mm] = m.split('-').map(Number), d = new Date(y, mm - 1 + n, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
const money = n => '$' + Math.round(n || 0).toLocaleString('es-AR');
/* Vocabulario del cliente (config.json "palabras": [["Planes","Combos"],…]). Sin "palabras" no cambia nada. */
const pal = s => { const P = typeof S !== 'undefined' && S.cfg && S.cfg.palabras; return P ? P.reduce((t, [a, b]) => t.replace(new RegExp('\\b' + a + '\\b', 'g'), b), s) : s; };
function h(tag, props, ...kids) {
  const e = document.createElement(tag), post = {};
  for (const [k, v] of Object.entries(props || {})) { if (v == null || v === false) continue; if (k === 'class') e.className = v; else if (k === 'style') e.style.cssText = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'value' || k === 'checked') post[k] = v; else e.setAttribute(k, v === true ? '' : v); }
  kids.flat(Infinity).forEach(c => { if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(pal(String(c)))); });
  if ('value' in post) e.value = post.value; if ('checked' in post) e.checked = !!post.checked; return e;
}
const S = { cfg: null, pub: null, mes: '', disp: null, fecha: '', slot: null, cache: {} };
/* Disponibilidad por mes: se guarda 60 s y se pide en segundo plano el mes de al lado, así cambiar de mes es instantáneo. */
function dispMes(mes) { const c = S.cache[mes]; if (c && Date.now() - c.t < 60000) return c.p; const p = llamar('disponibilidad', { mes }); S.cache[mes] = { t: Date.now(), p }; p.catch(() => { if (S.cache[mes] && S.cache[mes].p === p) delete S.cache[mes]; }); return p; }
async function fetchSeguro(url, opts) { if (window.TEMA && TEMA.demoId && !TEMA.cliente) { if (!window.DEMO_BACKEND) throw new Error('No se pudo iniciar la web. Recargá la página.'); return DEMO_BACKEND.fetch(url, opts); } const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 45000); try { return await fetch(url, { ...(opts || {}), signal: ctl.signal }); } catch (e) { throw new Error(e && e.name === 'AbortError' ? 'Está tardando demasiado. Probá de nuevo en un momento.' : 'No hay conexión. Revisá tu internet y probá de nuevo.'); } finally { clearTimeout(tm); } }
async function llamar(action, data, post) {
  if (/PENDIENTE/.test(S.cfg.api || '')) throw new Error((S.cfg.demoAviso) || 'Demostración: las reservas se activan cuando se conecta la hoja de cálculo del salón.');
  if (post && S.cfg.demo) throw new Error(S.cfg.demoAviso || 'Esto es una demostración: las reservas se activan cuando se conecta la hoja del salón.');
  const r = await fetchSeguro(S.cfg.api + (post ? '' : '?' + new URLSearchParams({ action, ...(S.cfg.cliente ? { cl: S.cfg.cliente } : {}), ...(data || {}) })), post ? { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, ...(S.cfg.cliente ? { cl: S.cfg.cliente } : {}), ...(data || {}) }) } : {});
  let j; try { j = await r.json(); } catch (e) { throw new Error('No hay conexión. Probá de nuevo o escribinos por WhatsApp.'); }
  if (!j.ok) { const e = new Error(j.mensaje || j.error); e.codigo = j.error; throw e; } return action === 'config' && S.cfg.demo ? Object.assign(j.data, S.cfg.demo) : j.data;   // config.json puede traer "demo": nombre/logo/contacto propios sin tocar la hoja
}
const wa = (txt) => S.pub.whatsapp ? 'https://wa.me/' + S.pub.whatsapp.replace(/\D/g, '') + (txt ? '?text=' + encodeURIComponent(txt) : '') : '';
function cabecera() {
  const emb = window.parent !== window, txt = '← Volver al sitio', volver = emb ? [h('button', { class: 'weeb-back', onclick: () => parent.postMessage('weeb-cerrar', location.origin) }, txt), h('div', { style: 'height:46px' })] : S.cfg.volver ? [h('a', { class: 'weeb-back', href: S.cfg.volver }, txt), h('div', { style: 'height:46px' })] : '';
  const w = wa(`Hola! Quiero consultar por una reserva en ${S.pub.nombre}.`);
  return h('div', null, volver, h('div', { class: 'head' }, h('img', { src: (window.TEMA && TEMA.logo) || S.pub.logoUrl || 'weeb-logo.svg', alt: S.pub.nombre, onerror: ev => { if (!ev.target.dataset.f) { ev.target.dataset.f = 1; ev.target.src = 'weeb-logo.svg'; } } }), h('h1', null, S.pub.nombre), S.pub.direccion ? h('p', { class: 'muted small', style: 'margin:.3rem 0 0' }, S.pub.direccion) : ''),
    h('div', { class: 'acts' }, !S.cfg.festejos && w ? h('a', { class: 'btn soft sm', href: w, target: '_blank', rel: 'noopener' }, 'WhatsApp') : '', !S.cfg.festejos && S.pub.mapsUrl ? h('a', { class: 'btn soft sm', href: S.pub.mapsUrl, target: '_blank', rel: 'noopener' }, 'Cómo llegar') : '', h('button', { class: 'btn soft sm', onclick: consultar }, 'Mi reserva')));
}
const firma = () => h('div', { class: 'firma' }, 'Hecho con ', h('a', { href: 'https://www.tuweeb.com', target: '_blank', rel: 'noopener' }, 'tuweeb'));
const pasos = n => h('div', { class: 'steps', 'aria-hidden': 'true' }, [1, 2, 3, 4].map(i => h('i', { class: i <= n ? 'on' : '' })));
const setPaso = n => document.querySelectorAll('.steps i').forEach((e, i) => e.classList.toggle('on', i < n));
const pagina = (paso, ...c) => $('#app').replaceChildren(h('div', { class: 'page' }, cabecera(), pasos(paso), ...c, firma()));

async function iniciar() {
  const P = window.__pre;
  S.cfg = await (P ? P.cfg : fetch('config.json', { cache: 'no-store' }).then(r => r.json()));
  try { const pj = P && P.pub ? await P.pub : null; S.pub = pj && pj.ok ? (S.cfg.demo ? Object.assign(pj.data, S.cfg.demo) : pj.data) : await llamar('config'); if (window.TEMA && TEMA.nombre) S.pub.nombre = TEMA.nombre; } catch (e) { $('#app').replaceChildren(h('div', { style: 'text-align:center;padding:26vh 1.2rem' }, h('p', { class: 'empty' }, e.message), h('button', { class: 'btn', onclick: () => location.reload() }, 'Reintentar')), window.parent !== window ? h('button', { class: 'weeb-back', onclick: () => parent.postMessage('weeb-cerrar', location.origin) }, '← Volver al sitio') : S.cfg.volver ? h('a', { class: 'weeb-back', href: S.cfg.volver }, '← Volver al sitio') : ''); return; }
  /* Planeta Niños: niños y adultos que incluye cada plan (config.json "incluye" {idPlan: [niños, adultos]}); si en el panel ya están cargados, mandan los del panel */
  Object.entries(S.cfg.incluye || {}).forEach(([id, [n, ad]]) => { const p = (S.pub.planes || []).find(x => x.id === id); if (p && !(p.ninos > 0 || p.adultos > 0)) { p.ninos = n; p.adultos = ad; } });
  document.title = 'Reservar · ' + S.pub.nombre;
  const ref = refDe();
  if (ref) return estado(ref);
  S.mes = new Date().getFullYear() + '-' + pad(new Date().getMonth() + 1);
  if (S.cfg.festejos) {   /* Planeta Niños: primero «¿Qué festejás?»; desde planes.html llega con el plan ya elegido (?plan=…) o con la ventana de un festejo abierta (?tipo=…) */
    const q = new URLSearchParams(location.search), pl = (S.pub.planes || []).find(p => p.id === q.get('plan'));
    if (pl) return elegirPlan(pl, true);
    festejos(); const t = festejosLista().find(f => f.clave === q.get('tipo')); if (t) abrirPlanes(t); return;
  }
  { const q = new URLSearchParams(location.search), pl = (S.pub.planes || []).find(p => p.id === q.get('plan')); if (pl) S.pre = { plan: pl, turno: q.get('turno') || '' }; }
  if (S.cfg.asistente && !S.pre) { S.asis = true; const q = new URLSearchParams(location.search); if (/^\d{4}-\d{2}-\d{2}$/.test(q.get('cumple') || '')) { A.cumple = q.get('cumple'); A.nino = (q.get('nino') || '').slice(0, 60); A.edad = (q.get('edad') || '').replace(/\D/g, '').slice(0, 2); if (A.nino && A.edad) return asisInvitados(); } return asisInicio(); }
  calendario();
}

/* ───── 1. calendario y horarios ───── */
async function calendario() {
  if (S.cfg.festejos && !S.asis) return fechasPlan();   /* Planeta Niños: bautismo y noche también eligen primero su fecha y ven solo ese día y los 7 siguientes */
  pagina(1, h('h2', { class: 't' }, 'Elegí el día'), h('p', { class: 'empty' }, h('img', { class: 'tw3d', src: 'tuweeb-icono.svg', alt: 'tuweeb' })));
  let d; try { const P = window.__pre, pj = P && P.mes === S.mes && !S.usoPre && P.disp ? (S.usoPre = 1, await P.disp) : null; d = S.disp = pj && pj.ok ? pj.data : await dispMes(S.mes); } catch (e) { return pagina(1, h('div', { class: 'err' }, e.message)); }
  const [y, m] = S.mes.split('-').map(Number), n = new Date(y, m, 0).getDate(), off = (new Date(y, m - 1, 1).getDay() + 6) % 7;
  const ini = d.hoy.slice(0, 7), fin = d.hasta.slice(0, 7), cel = [...['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'].map(x => h('div', { class: 'dow' }, x)), ...Array(off).fill(0).map(() => h('div', { class: 'off' }))];
  for (let i = 1; i <= n; i++) {
    const f = `${S.mes}-${pad(i)}`, sl = (d.dias[f] || []).filter(slotVale), libres = sl.filter(s => s.estado === 'libre').length, mostrable = sl.some(s => s.estado === 'libre' || s.estado === 'ocupado');
    cel.push(h('button', { class: (libres ? 'libre' : sl.some(s => s.estado === 'ocupado') ? 'lleno' : '') + (f === S.fecha ? ' sel' : ''), disabled: !mostrable, 'aria-label': flarga(f) + (libres ? ' disponible' : ' no disponible'), onclick: () => { S.fecha = f; calendario2(); } }, i));
  }
  const cont = h('div', { id: 'horarios' }), hayLugar = Object.keys(d.dias).some(k => k.startsWith(S.mes) && d.dias[k].some(x => x.estado === 'libre' && slotVale(x))), wsp = wa(`Hola! Quiero consultar fechas para una fiesta en ${S.pub.nombre}.`);
  if (S.autoMes && !hayLugar && S.mes < fin) { S.mes = sumMes(S.mes, 1); return calendario(); }   /* recién elegido el plan: abre en el primer mes con lugar */
  S.autoMes = false;
  pagina(S.fecha && mesDe(S.fecha) === S.mes ? 2 : 1, h('h2', { class: 't' }, 'Elegí el día'), avisoPre(), h('div', { class: 'nav' }, S.mes > ini ? h('button', { class: 'mes', type: 'button', 'aria-label': 'Ir a ' + nomMes(sumMes(S.mes, -1)), onclick: () => { S.mes = sumMes(S.mes, -1); S.fecha = ''; calendario(); } }, h('span', { class: 'ar' }, '‹'), h('span', null, mesCorto(sumMes(S.mes, -1)))) : h('span'), h('h3', null, nomMes(S.mes)), S.mes < fin ? h('button', { class: 'mes', type: 'button', 'aria-label': 'Ir a ' + nomMes(sumMes(S.mes, 1)), onclick: () => { S.mes = sumMes(S.mes, 1); S.fecha = ''; calendario(); } }, h('span', null, mesCorto(sumMes(S.mes, 1))), h('span', { class: 'ar' }, '›')) : h('span')),
    h('div', { class: 'cal' }, cel), hayLugar ? h('p', { class: 'muted small', style: 'margin:.6rem 0' }, 'Los días con borde de color tienen lugar. Podés reservar hasta ' + nomMes(fin) + '.') : h('div', { class: 'card', style: 'margin:.8rem 0' }, h('b', null, 'Todavía no hay horarios disponibles en ' + nomMes(S.mes) + '.'), h('p', { class: 'muted small', style: 'margin:.3rem 0 .7rem' }, S.mes < fin ? 'Probá con el mes siguiente' + (wsp ? ' o escribinos y te ayudamos a encontrar fecha.' : '.') : 'Escribinos y te ayudamos a encontrar fecha.'), wsp ? h('a', { class: 'btn soft sm', href: wsp, target: '_blank', rel: 'noopener' }, 'Escribinos por WhatsApp') : ''), cont);
  if (S.mes < fin) dispMes(sumMes(S.mes, 1)).catch(() => {}); if (S.mes > ini) dispMes(sumMes(S.mes, -1)).catch(() => {});
  if (S.fecha && mesDe(S.fecha) === S.mes) horarios();
}
/* Planeta Niños (bautismo | comunión y noche): «¿Qué fecha tenés pensada?» → ese día y los 7 siguientes con sus horarios.
   Sin moverse mes a mes, así no se ve la agenda de todo el año (igual que en cumple). */
async function fechasPlan() {
  if (!S.desde) {
    const sig = h('button', { type: 'button', class: 'btn block', disabled: !S.desdeTmp, onclick: () => { if (S.desdeTmp) { S.desde = S.desdeTmp; fechasPlan(); } } }, 'Ver horarios');
    return pagina(1, h('h2', { class: 't' }, '¿Qué fecha tenés pensada?'), avisoPre(), h('p', { class: 'muted small' }, 'Elegila y te mostramos los horarios de ese día y de los 7 siguientes.'),
      calCumple(S.desdeTmp || '', f => { S.desdeTmp = f; sig.disabled = false; }, '📅'), avisoHasta(), h('div', { style: 'margin-top:1rem' }, sig));
  }
  pagina(1, h('h2', { class: 't' }, 'Elegí el día'), h('p', { class: 'empty' }, h('img', { class: 'tw3d', src: 'tuweeb-icono.svg', alt: 'tuweeb' })));
  const hoy = isoDe(new Date()), ini = S.desde > hoy ? S.desde : hoy, dias = [0, 1, 2, 3, 4, 5, 6, 7].map(i => masDias(ini, i)).filter(f => !rHasta() || f <= rHasta()), meses = [...new Set(dias.map(mesDe))];
  const D = {}; let hoyS = '', hasta = '';
  try { (await Promise.all(meses.map(m => dispMes(m)))).forEach(x => { Object.assign(D, x.dias); hoyS = x.hoy; hasta = x.hasta; }); } catch (e) { return pagina(1, h('div', { class: 'err' }, e.message), h('button', { class: 'btn', onclick: () => fechasPlan() }, 'Reintentar')); }
  S.disp = { dias: D, hoy: hoyS, hasta: hasta };
  const pl = S.pre && S.pre.plan, pr = x => { const v = pl && pl.precios && pl.precios[x.turnoId]; return v != null && v !== '' ? Number(v) : Number(pl && pl.precio) || Number(x.precio) || 0; };
  const info = dias.map(f => { const sl = (D[f] || []).filter(slotVale), lib = sl.filter(x => x.estado === 'libre'); return { f, sl, lib, p: lib.length ? Math.min(...lib.map(pr)) : null }; });
  const hay = info.some(x => x.lib.length), wsp = wa(`Hola! Quiero consultar fechas para ${pl ? pl.nombre : 'un evento'} cerca del ${flarga(ini)}.`);
  const card = x => { const c = corto(x.f);
    return h('button', { type: 'button', class: 'dia' + (x.lib.length ? '' : ' no') + (x.f === S.fecha ? ' sel' : ''), disabled: !x.lib.length, onclick: () => { S.fecha = x.f; calendario2(); } },
      h('div', { class: 'dd' }, h('small', null, c.dia), h('b', null, c.num), h('small', null, c.mes)),
      h('div', { class: 'di' }, x.f === S.desde ? h('span', { class: 'cum' }, '📅 La fecha que elegiste') : '', h('div', { class: 'tur' }, x.sl.length ? x.sl.map(z => h('i', { class: z.estado === 'libre' ? 'ok' : 'x' }, hcorta(z.inicio) + ' a ' + hcorta(z.fin))) : h('small', null, 'No hay horarios ese día'))),
      h('div', { class: 'dp' }, x.p != null ? h('b', null, money(x.p)) : h('small', null, 'Sin lugar')));
  };
  pagina(S.fecha && dias.includes(S.fecha) ? 2 : 1, h('h2', { class: 't' }, 'Elegí el día'), avisoPre(),
    h('div', { class: 'asis' }, h('div', { class: 'dias' }, info.filter(x => x.sl.length).map(card))),   /* solo los días en que ese plan tiene horario (bautismo: sábados y domingos) */
    hay ? '' : h('p', { class: 'muted', style: 'text-align:center;margin:1rem 0 .5rem' }, 'Esos días ya no tienen lugar. Probá con otra fecha o escribinos y lo vemos juntos.'),
    rHasta() && masDias(ini, 7) > rHasta() ? avisoHasta() : '',
    h('div', { class: 'semnav' }, h('button', { type: 'button', class: 'btn line', onclick: () => { S.desdeTmp = S.desde; S.desde = ''; S.fecha = ''; fechasPlan(); } }, 'Cambiar la fecha'),
      wsp ? h('a', { class: 'btn line', href: wsp, target: '_blank', rel: 'noopener' }, 'Consultar por WhatsApp') : ''),
    h('div', { id: 'horarios' }));
  if (S.fecha && dias.includes(S.fecha)) horarios();
}
function calendario2() { if (S.pre) { const v = ((S.disp.dias[S.fecha]) || []).filter(x => x.estado === 'libre' && slotVale(x)); if (v.length === 1) { S.slot = v[0]; S.plan = null; return formulario(); } } setPaso(2); document.querySelectorAll('.cal button').forEach(b => b.classList.remove('sel')); document.querySelectorAll('.cal button').forEach(b => { if (b.getAttribute('aria-label') && b.getAttribute('aria-label').startsWith(flarga(S.fecha) + ' ')) b.classList.add('sel'); }); horarios(); }
/** Precio y seña de un plan en el horario elegido (si el plan tiene precio puntual para ese horario, vale ese). */
/** Planes que ofrece cada salón: los suyos y los que valen para todos. */
const colorDe = id => (S.cfg.colores || {})[id] || '';
function leyenda() {   // referencia de colores por salón (config.json: "colores" {idSalón: color} y "extras" [{nombre,color,nota}])
  const it = [...(S.pub.salones || []).filter(x => colorDe(x.id)).map(x => ({ nombre: x.nombre, color: colorDe(x.id) })), ...(S.cfg.extras || [])];
  return it.length < 2 ? '' : h('ul', { class: 'ley', 'aria-label': 'Referencia de colores' }, it.map(x => h('li', { style: '--sc:' + x.color }, h('i'), h('span', null, x.nombre, x.nota ? h('em', null, x.nota) : ''))));
}
function planesDe(salonId) { return (S.pub.planes || []).filter(p => !p.salonId || p.salonId === salonId); }
function valePlan(p, turnoId) {
  const pr = p.precios && p.precios[turnoId] != null ? Number(p.precios[turnoId]) : p.precio;
  const sena = p.senaTipo === 'pct' ? Math.round(pr * Math.min(100, Math.max(0, p.senaValor)) / 100) : p.senaTipo === 'monto' ? Math.min(pr, p.senaValor) : (p.senaTipo ? 0 : p.sena);
  return { ...p, precio: pr, sena };
}
/* Tipos de evento (config.json "tipos": [{clave, patron, nombre, color}]): cada horario y cada plan es de un tipo según su nombre (patron; el que no tiene patron es el tipo común).
   Un horario solo ofrece los planes de su tipo y se pinta con el color del tipo, con una referencia arriba. Sin "tipos" no cambia nada. */
const tipoDe = txt => { const T = S.cfg.tipos || [], m = T.find(x => x.patron && new RegExp(x.patron, 'i').test(String(txt || ''))), d = T.find(x => !x.patron); return m ? m.clave : (d ? d.clave : ''); };
/* config.json "soloSusHorarios": true (apagado si no está) → un combo con precio cargado para algunos horarios se ofrece solo en esos */
const enSusHorarios = (p, s) => { if (!S.cfg.soloSusHorarios || !p.precios || !Object.keys(p.precios).length || !s || p.precios[s.turnoId] != null) return true;
  /* Planeta Niños: un feriado vale para el plan si ese día cae dentro de un horario común con precio de ese plan (ej. la Promo Verano, hasta febrero) */
  const T = S.pub.turnos || [], t = T.find(x => x.id === s.turnoId), f = t && (t.desde || s.fecha || ''); if (!t || !/feriado/i.test(t.etiqueta || '') || !f) return false;
  return Object.keys(p.precios).some(id => { const u = T.find(x => x.id === id); return u && !/feriado/i.test(u.etiqueta || '') && (!u.desde || u.desde <= f) && (!u.hasta || u.hasta >= f); }); };
const planesDeSlot = s => { const base = planesDe(s && s.salonId).filter(p => enSusHorarios(p, s)); return (S.cfg.tipos || []).length ? base.filter(p => { const t = tipoDe(p.nombre); return t === tipoDe(s && s.etiqueta) || !!((S.cfg.tipos || []).find(x => x.clave === t) || {}).todos; }) : base; };
/* Combo elegido en la página de planes (?plan=…&turno=…): el calendario marca solo los días y horarios de ese combo y el combo ya viene elegido. */
const slotVale = s => !S.pre || ((!S.pre.turno || s.turnoId === S.pre.turno) && planesDeSlot(s).some(p => p.id === S.pre.plan.id));
const soltarPre = () => { S.pre = null; try { history.replaceState(null, '', location.pathname + (new URLSearchParams(location.search).get('d') ? '?d=' + encodeURIComponent(new URLSearchParams(location.search).get('d')) : '')); } catch (e) {} };
function avisoPre() {
  if (!S.pre) return '';
  const p = S.pre.plan, t = (S.pub.turnos || []).find(x => x.id === S.pre.turno);
  return S.cfg.festejos ? h('div', { class: 'precombo' }, h('span', { class: 'muted small', style: 'font-weight:600' }, 'Tu plan'), h('b', null, nomCorto(p)), h('span', { class: 'muted small' }, 'Te marcamos solo los días y horarios de este plan'), h('button', { type: 'button', class: 'link', onclick: () => { soltarPre(); festejos(); } }, 'Cambiar de plan')) : h('div', { class: 'precombo' }, h('span', { class: 'muted small', style: 'font-weight:600' }, 'Tu combo'), h('b', null, p.nombre.replace(/\s·\s(Mediodía|Tarde|Finde)\b/i, '') + (t ? ' · ' + money(valePlan(p, t.id).precio) : '')), t ? h('span', { class: 'muted small' }, `${franja(t)} · Te marcamos solo los días que se puede`) : '', S.cfg.festejos ? h('button', { type: 'button', class: 'link', onclick: () => { soltarPre(); festejos(); } }, 'Cambiar de plan') : h('button', { type: 'button', class: 'link', onclick: () => { soltarPre(); calendario(); } }, 'Ver otros combos'));
}
function colorearSlots(cont, sl) {
  const T = S.cfg.tipos || []; if (!T.length) return;
  const box = cont.querySelector('.slots'); if (!box) return;
  const vis = T.filter(t => t.nombre && t.color); if (vis.length > 1) box.before(h('ul', { class: 'ley', 'aria-label': 'Referencia de colores' }, vis.map(t => h('li', { style: '--sc:' + t.color }, h('i'), h('span', null, t.nombre)))));
  [...box.children].forEach((el, i) => { const t = T.find(x => x.clave === tipoDe(sl[i] && sl[i].etiqueta)); if (t && t.color) { el.classList.add('sc'); el.style.setProperty('--sc', t.color); } });
}
function horarios() {
  const sl = ((S.disp.dias[S.fecha]) || []).filter(slotVale), multi = (S.pub.salones || []).length > 1, nom = id => ((S.pub.salones || []).find(s => s.id === id) || {}).nombre;
  const cont = $('#horarios'); cont.replaceChildren(h('h2', { class: 't' }, 'Horarios del ' + flarga(S.fecha)), leyenda(), h('div', { class: 'slots' }, sl.map(s => s.estado !== 'libre' ? h('div', { class: 'slot off' + (colorDe(s.salonId) ? ' sc' : ''), style: colorDe(s.salonId) ? '--sc:' + colorDe(s.salonId) : null, 'aria-disabled': 'true' }, h('div', null, h('b', null, inicios(s).length ? (s.etiqueta || '') : `${s.inicio} a ${s.fin} hs`), h('span', { class: 'muted small' }, [inicios(s).length ? franja(s) : s.etiqueta, multi ? nom(s.salonId) : ''].filter(Boolean).join(' · '))), h('div', { class: 'p muted' }, 'No disponible')) : h('button', { class: 'slot' + (colorDe(s.salonId) ? ' sc' : ''), style: colorDe(s.salonId) ? '--sc:' + colorDe(s.salonId) : null, onclick: () => { S.slot = s; S.plan = null; formulario(); } }, h('div', null, h('b', null, inicios(s).length ? (s.etiqueta || '') : `${s.inicio} a ${s.fin} hs`), h('span', { class: 'muted small' }, [inicios(s).length ? franja(s) : s.etiqueta, multi ? nom(s.salonId) : ''].filter(Boolean).join(' · '))), planesDeSlot(s).length ? h('div', { class: 'p small' }, 'Desde ' + money(Math.min(...planesDeSlot(s).map(p => valePlan(p, s.turnoId).precio)))) : h('div', { class: 'p' }, money(s.precio), h('div', { class: 'muted small', style: 'font-weight:600' }, s.sena > 0 ? 'Seña ' + money(s.sena) : 'Sin seña'))))));
  colorearSlots(cont, sl);
  cont.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ───── Asistente (config.json "asistente": true): cumple → invitados → 7 días con precios → horario → combo y adicionales → resumen.
   Reserva con el mismo sistema de siempre (panel, caja, avisos). Los adicionales quedan anotados en la reserva. ───── */
const A = { cumple: '', nino: '', edad: '', ninos: 25, adultos: 20, ini: '', slot: null, fecha: '', plan: null, adic: [], hora: '' };
/* Hora de inicio a elección (config.json "horaFlexible", apagado si no está: {duracion, decorar, paso} en minutos): el turno es una franja y cada fiesta elige cuándo empieza dentro de ella. */
const aMin = x => { const [a, b] = String(x || '0:0').split(':').map(Number); return a * 60 + (b || 0); }, aHH = m => pad(Math.floor(m / 60) % 24) + ':' + pad(m % 60);
const inicios = s => { const c = S.cfg && S.cfg.horaFlexible; if (!c || !s) return []; const a = aMin(s.inicio); let f = aMin(s.fin); if (f <= a) f += 1440; const o = []; for (let m = a; m + c.duracion <= f; m += (c.paso || 30)) o.push(aHH(m)); return o.length > 1 ? o : []; };
const finDe = hr => aHH(aMin(hr) + S.cfg.horaFlexible.duracion), decoDe = hr => aHH(aMin(hr) - (S.cfg.horaFlexible.decorar || 0));
const franja = s => { const o = inicios(s); return o.length ? `Empieza entre las ${o[0]} y las ${o[o.length - 1]} hs` : `${s.inicio} a ${s.fin} hs`; };
const fiestaTxt = hr => `Fiesta de ${hr} a ${finDe(hr)} hs` + (S.cfg.horaFlexible.decorar ? ` · decorás desde las ${decoDe(hr)}` : '');
const isoDe = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const masDias = (f, n) => { const d = parse(f); d.setDate(d.getDate() + n); return isoDe(d); };
const corto = f => { const d = parse(f); return { dia: DSEM[d.getDay()], num: d.getDate(), mes: MESES[d.getMonth()] }; };
const nomPlan = p => String(p.nombre).replace(/\s·\s(Mediodía|Tarde|Finde)\b/i, '');
const entra = p => !(p.ninos > 0 || p.adultos > 0) || (p.ninos >= A.ninos && p.adultos >= A.adultos);
const opciones = s => planesDeSlot(s).filter(p => !S.pre || p.id === S.pre.plan.id).map(p => valePlan(p, s.turnoId));
const desde = s => { const o = opciones(s), f = o.filter(entra); if (!o.length) return Number(s.precio) || 0; return Math.min(...(f.length ? f : o).map(p => p.precio)); };
/* Adicionales del panel (sección «adicionales»). Texto: un renglón por precio «Opción · $87.000 · mar-jun» (meses opcionales); «+ …» = extra que se suma a una opción; los demás renglones son la descripción. Etiqueta «Incluido en: Plan …» = va incluido en ese plan. Sin precios ni «incluido» = nota «A tener en cuenta». */
const MES3 = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const mesOk = (per, f) => { if (!per) return true; const m = /^([a-z]{3})\s*-\s*([a-z]{3})$/i.exec(per); if (!m || !f) return true; const a = MES3.indexOf(m[1].toLowerCase()), b = MES3.indexOf(m[2].toLowerCase()), x = parse(f).getMonth(); if (a < 0 || b < 0) return true; return a <= b ? x >= a && x <= b : x >= a || x <= b; };
const parseAdic = c => { const viejo = /^(.*?)\s*[·:-]\s*\$\s?([\d.]+)\s*$/.exec(c.titulo || ''); if (viejo) return { id: c.id || viejo[1], nombre: viejo[1].trim(), desc: [], img: c.imagen || '', opts: [{ label: '', precio: Number(viejo[2].replace(/\./g, '')), per: '' }], ext: [], incl: '' };
  const opts = [], ext = [], desc = [];
  String(c.texto || '').split(/\n+/).map(l => l.trim()).filter(Boolean).forEach(l => { if (!/\$\s?\d/.test(l)) return desc.push(l); const ex = /^\+/.test(l), ps = l.replace(/^\+\s*/, '').split('·').map(x => x.trim()).filter(Boolean); let precio = 0, per = ''; const lab = [];
    ps.forEach(x => { const pm = /^\$\s?([\d.]+)$/.exec(x); if (pm) precio = Number(pm[1].replace(/\./g, '')); else if (/^[a-z]{3}\s*-\s*[a-z]{3}$/i.test(x)) per = x; else lab.push(x); });
    (ex ? ext : opts).push({ label: lab.join(' · '), precio, per }); });
  const incl = /incluid/i.test(c.etiqueta || '') ? String(c.etiqueta).replace(/^[^:]*:\s*/, '').trim() : '';
  return opts.length || ext.length || incl ? { id: c.id || c.titulo, nombre: String(c.titulo || '').trim(), desc, img: c.imagen || '', opts, ext, incl } : null; };
const esSis = c => /^sistema$/i.test(String(c && c.etiqueta || '').trim());
const rHasta = () => { const r = (S.pub.contenido || []).find(c => esSis(c) && /reservas hasta/i.test(c.titulo || '')); const v = r && String(r.texto || '').trim(); return /^\d{4}-\d{2}-\d{2}$/.test(v || '') ? v : ''; };
const avisoHasta = () => { const t = rHasta(); if (!t) return ''; const w = wa(`Hola! Quiero consultar por una fecha después del ${flarga(t)}.`); return h('p', { class: 'muted small', style: 'text-align:center;margin:.8rem 0 0' }, `Por ahora se puede reservar hasta el ${flarga(t)}. Para fechas posteriores, `, w ? h('a', { href: w, target: '_blank', rel: 'noopener' }, 'consultanos por WhatsApp') : 'consultanos', '.'); };
const adicionales = () => (S.pub.contenido || []).filter(c => c.seccion === 'adicionales' && c.activo !== false && !esSis(c)).map(parseAdic).filter(Boolean).map(a => ({ ...a, precio: a.opts[0] ? a.opts[0].precio : 0 }));
const inclEnPlan = (a, pl) => { if (!a.incl || !pl) return false; const x = a.incl.toLowerCase(), n = String(pl.nombre || '').toLowerCase(); return n === x || (n.includes(x) && /plus/.test(x) === /plus/.test(n)); };
const fotoAd = u => (/^(https?:|data:)/i.test(u) ? u : '../' + String(u).replace(/^\.\//, ''));
const verFoto = u => { const o = h('div', { class: 'adzoom', onclick: () => o.remove() }, h('img', { src: fotoAd(u), alt: '' }), h('button', { type: 'button', class: 'adzx', 'aria-label': 'Cerrar' }, '✕')); document.body.append(o); };
const regaloDe = p => { const m = /¡Regalo:\s*([^!]+)!/.exec(p.descripcion || ''); return m ? m[1].trim() : ''; };
const totalAdic = () => A.adic.reduce((t, a) => t + a.precio, 0);
const barra = n => h('div', { class: 'asteps', 'aria-hidden': 'true' }, ['Tu fiesta', 'Invitados', 'Día', 'Horario', S.cfg.festejos ? 'Adicionales' : 'Combo', 'Resumen'].map((t, i) => h('span', { class: i < n ? 'on' : '' }, t)));
const asPagina = (n, ...c) => $('#app').replaceChildren(h('div', { class: 'page asis' }, cabecera(), barra(n), ...c, firma()));
const atrasBtn = (txt, fn) => h('button', { type: 'button', class: 'atras', onclick: fn }, h('span', { class: 'ar' }, '‹'), txt);

function asisInicio() {
  const hoy = isoDe(new Date());
  const f = h('form', { onsubmit: ev => { ev.preventDefault(); const x = Object.fromEntries(new FormData(f)); A.cumple = x.cumple; A.nino = String(x.nino || '').trim(); A.edad = x.edad; A.ini = ''; asisInvitados(); } },
    h('label', { class: 'field' }, h('span', null, '¿Cuándo es el cumple?'), h('input', { name: 'cumple', type: 'date', required: true, min: hoy, value: A.cumple || '' })),
    h('div', { class: 'grid2' },
      h('label', { class: 'field' }, h('span', null, 'Nombre del cumpleañero/a'), h('input', { name: 'nino', required: true, maxlength: '60', autocomplete: 'off', value: A.nino })),
      h('label', { class: 'field' }, h('span', null, '¿Cuántos años cumple?'), h('input', { name: 'edad', type: 'number', required: true, min: '1', max: '18', inputmode: 'numeric', value: A.edad }))),
    h('button', { class: 'btn block' }, 'Seguir'));
  if (S.cfg.festejos) {   /* Planeta Niños: el plan ya está elegido; acá solo nombre y edad */
    const g = h('form', { onsubmit: ev => { ev.preventDefault(); const x = Object.fromEntries(new FormData(g)); if (!x.cumple) { const c = $('.calc', g); c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); $('.calc-err', g).hidden = false; return; } A.cumple = x.cumple || ''; A.nino = String(x.nino || '').trim(); A.edad = x.edad; A.ini = ''; asisInvitados(); } },
      h('div', { class: 'grid2' },
        h('label', { class: 'field' }, h('span', null, 'Nombre del cumpleañero/a'), h('input', { name: 'nino', required: true, maxlength: '60', autocomplete: 'off', value: A.nino })),
        h('label', { class: 'field' }, h('span', null, '¿Cuántos años cumple?'), h('input', { name: 'edad', type: 'number', required: true, min: '1', max: '18', inputmode: 'numeric', value: A.edad }))),
      h('button', { class: 'btn block' }, 'Seguir'));
    g.querySelector('.grid2').after(h('div', { class: 'field' }, h('span', null, '¿Qué día es el cumple?'), calCumple(A.cumple, () => { $('.calc-err', g).hidden = true; }), avisoHasta(), h('p', { class: 'calc-err err', hidden: true }, 'Elegí el día del cumple en el calendario.'), h('small', { class: 'muted small' }, 'Te mostramos los días disponibles desde esa fecha.')));
    return asPagina(1, planElegido(), h('h2', { class: 'asT' }, '¿Quién cumple años?'), g);
  }
  asPagina(1, h('h2', { class: 'asT' }, '¡Armemos la fiesta!'), h('p', { class: 'muted' }, 'Contanos del cumple y te mostramos los días, horarios y combos que te convienen.'), f);
}

/* Planeta Niños: calendario propio para la fecha del cumple (el del navegador se veía muy básico). Desde hoy hasta 12 meses. */
function calCumple(valor, alElegir, icono) {
  const MS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const hoy = isoDe(new Date()), h0 = new Date(), tope0 = isoDe(new Date(h0.getFullYear() + 1, h0.getMonth(), h0.getDate())), tope = rHasta() && rHasta() < tope0 ? rHasta() : tope0;
  let sel = valor || '', ver = (sel || hoy).slice(0, 7);
  const inp = h('input', { type: 'hidden', name: 'cumple', value: sel }), box = h('div', { class: 'calc' }), txt = h('div', { class: 'calc-sel' });
  const largo = f => { const t = flarga(f); return t.charAt(0).toUpperCase() + t.slice(1); };
  const pintar = () => {
    const [y, m] = ver.split('-').map(Number), first = new Date(y, m - 1, 1), off = (first.getDay() + 6) % 7, n = new Date(y, m, 0).getDate();
    const prev = ver > hoy.slice(0, 7), next = ver < tope.slice(0, 7), mover = k => { const d = new Date(y, m - 1 + k, 1); ver = isoDe(d).slice(0, 7); pintar(); };
    const celdas = [];
    for (let i = 0; i < off; i++) celdas.push(h('i'));
    for (let d = 1; d <= n; d++) { const f = `${y}-${pad(m)}-${pad(d)}`, no = f < hoy || f > tope;
      celdas.push(h('button', { type: 'button', class: 'calc-d' + (f === sel ? ' on' : '') + (f === hoy ? ' hoy' : ''), disabled: no, 'aria-pressed': f === sel ? 'true' : 'false', 'aria-label': largo(f),
        onclick: () => { sel = f; inp.value = f; pintar(); if (alElegir) alElegir(f); } }, String(d))); }
    box.replaceChildren(
      h('div', { class: 'calc-h' }, h('button', { type: 'button', class: 'calc-n', disabled: !prev, 'aria-label': 'Mes anterior', onclick: () => mover(-1) }, '‹'), h('b', null, MS[m - 1] + ' ' + y), h('button', { type: 'button', class: 'calc-n', disabled: !next, 'aria-label': 'Mes siguiente', onclick: () => mover(1) }, '›')),
      h('div', { class: 'calc-w' }, ['LU', 'MA', 'MI', 'JU', 'VI', 'SÁ', 'DO'].map(x => h('span', null, x))),
      h('div', { class: 'calc-g' }, celdas));
    txt.textContent = sel ? (icono || '🎂') + ' ' + largo(sel) : '';
  };
  pintar();
  return h('div', null, inp, box, txt);
}
/* Plan con cantidad fija (niños y adultos cargados en el panel): la reserva arranca en lo que incluye el plan; pasar de ahí son invitados extra,
   que solo se ofrecen si el panel tiene precio por invitado extra, y se suman al total. */
const incPlan = () => { const p = S.cfg.festejos && S.pre && S.pre.plan; return p && (p.ninos > 0 || p.adultos > 0) ? { ninos: Number(p.ninos) || 0, adultos: Number(p.adultos) || 0 } : null; };
const extraPrecio = () => Number(S.pub && S.pub.extraPrecio) || 0;
/* Planeta Niños: la cantidad va en personas (no importa cuántos son niños y cuántos adultos). Avisos de mozos y formas de pago salen del panel. */
const pers = (n, a) => (Number(n) || 0) + (Number(a) || 0);
const invTxt = () => S.cfg.festejos ? pers(A.ninos, A.adultos) + ' personas' : `${A.ninos} niños y ${A.adultos} adultos`;
const incTxt = p => !(p && (p.ninos > 0 || p.adultos > 0)) ? '' : S.cfg.festejos ? 'Para ' + pers(p.ninos, p.adultos) + ' personas' : 'Incluye ' + [p.ninos > 0 && p.ninos + ' niños', p.adultos > 0 && p.adultos + ' adultos'].filter(Boolean).join(' y ');
const cfgPersonas = () => { const p = S.pre && S.pre.plan, f = p && (S.cfg.festejos || []).find(x => x.clave === tipoDe(p.nombre)); return f && f.personas; };
const avisosMozo = () => (S.pub.contenido || []).filter(c => c.seccion === 'adicionales' && /mozo/i.test(c.titulo || '')).map(c => c.titulo);
const pagosLista = () => String(S.pub.pgPromoTexto || '').split(/\n+|\s+·\s+/).map(x => x.trim()).filter(Boolean);
const pagosEl = () => { const l = pagosLista(); return l.length ? h('div', { class: 'pagos' }, h('b', null, S.pub.pgPromoTitulo || 'Formas de pago'), h('ul', null, l.map(x => h('li', null, x)))) : ''; };
const masPers = (tot, inc) => { if (!(tot > inc)) return ''; const av = avisosMozo();
  return h('div', { class: 'mas-pers' }, h('b', null, 'No se cobran las personas adicionales.'), av.length ? [' A tener en cuenta:', h('ul', null, av.map(t => h('li', null, t)))] : ''); };
function asisPersonas(i, cp) {
  const inc = pers(i.ninos, i.adultos), paso = cp.paso || 5, tope = Math.max(inc, cp.tope || inc);
  if (A.incDe !== S.pre.plan.id) { A.incDe = S.pre.plan.id; A.ninos = i.ninos; A.adultos = i.adultos; }
  const tot = pers(A.ninos, A.adultos), poner = t => { t = Math.max(1, Math.min(tope, t)); A.ninos = Math.min(i.ninos, t); A.adultos = t - A.ninos; asisInvitados(); };
  asPagina(2, atrasBtn('Volver', asisInicio), h('h2', { class: 'asT' }, `¿Cuántas personas van a festejar con ${A.nino || 'el cumpleañero'}?`),
    h('p', { class: 'muted' }, `Tu plan es para ${inc} personas, entre niños y adultos. No se cobra por persona extra.`),
    h('div', { class: 'cnts' }, h('div', { class: 'cnt' }, h('span', null, 'Personas'),
      h('button', { type: 'button', 'aria-label': 'Menos', disabled: tot <= 1, onclick: () => poner(tot - paso) }, '−'), h('b', null, tot),
      h('button', { type: 'button', 'aria-label': 'Más', disabled: tot >= tope, onclick: () => poner(tot + paso) }, '+'))),
    masPers(tot, inc),
    h('button', { class: 'btn block', onclick: () => asisDias() }, 'Ver días y precios'));
}
const extrasAsis = () => { const i = incPlan(); return i ? { ninos: Math.max(0, A.ninos - i.ninos), adultos: Math.max(0, A.adultos - i.adultos) } : { ninos: 0, adultos: 0 }; };
const montoExtrasAsis = () => { const e = extrasAsis(); return (e.ninos + e.adultos) * extraPrecio(); };
function asisInvitadosPlan(i) {
  if (A.incDe !== S.pre.plan.id) { A.incDe = S.pre.plan.id; A.ninos = i.ninos; A.adultos = i.adultos; }
  const conExtra = extraPrecio() > 0, tope = k => conExtra ? i[k] + 200 : i[k];
  const num = k => h('div', { class: 'cnt' }, h('span', null, k === 'ninos' ? 'Niños' : 'Adultos'),
    h('button', { type: 'button', 'aria-label': 'Menos', disabled: A[k] <= 0, onclick: () => { A[k] = Math.max(0, A[k] - 1); asisInvitados(); } }, '−'), h('b', null, A[k]),
    h('button', { type: 'button', 'aria-label': 'Más', disabled: A[k] >= tope(k), onclick: () => { A[k] = Math.min(tope(k), A[k] + 1); asisInvitados(); } }, '+'));
  const e = extrasAsis(), n = e.ninos + e.adultos;
  asPagina(2, atrasBtn('Volver', asisInicio), h('h2', { class: 'asT' }, `¿Cuántos van a festejar con ${A.nino || 'el cumpleañero'}?`),
    h('p', { class: 'muted' }, `Tu plan incluye ${[i.ninos > 0 && i.ninos + ' niños', i.adultos > 0 && i.adultos + ' adultos'].filter(Boolean).join(' y ')}.` + (conExtra ? ` Si vienen más, cada invitado extra suma ${money(extraPrecio())}.` : ' Ese es el máximo del plan.')),
    h('div', { class: 'cnts' }, num('ninos'), num('adultos')),
    n > 0 ? h('div', { class: 'card', style: 'margin:.2rem 0 1rem' }, h('b', null, `${n} ${n === 1 ? 'invitado extra' : 'invitados extra'}: + ${money(montoExtrasAsis())}`), h('p', { class: 'muted small', style: 'margin:.2rem 0 0' }, 'Se suma al precio del plan.')) : '',
    h('button', { class: 'btn block', onclick: () => asisDias() }, 'Ver días y precios'));
}
function asisInvitados() {
  { const i = incPlan(); if (i) { const cp = cfgPersonas(); return cp ? asisPersonas(i, cp) : asisInvitadosPlan(i); } }
  const num = k => h('div', { class: 'cnt' }, h('span', null, k === 'ninos' ? 'Niños' : 'Adultos'),
    h('button', { type: 'button', 'aria-label': 'Menos', onclick: () => { A[k] = Math.max(0, A[k] - 5); asisInvitados(); } }, '−'), h('b', null, A[k]),
    h('button', { type: 'button', 'aria-label': 'Más', onclick: () => { A[k] = Math.min(200, A[k] + 5); asisInvitados(); } }, '+'));
  asPagina(2, atrasBtn('Volver', asisInicio), h('h2', { class: 'asT' }, `¿Cuántos van a festejar con ${A.nino || 'el cumpleañero'}?`), h('p', { class: 'muted' }, 'Más o menos, después lo podés ajustar.'),
    h('div', { class: 'cnts' }, num('ninos'), num('adultos')), h('button', { class: 'btn block', onclick: () => asisDias() }, 'Ver días y precios'));
}

async function asisDias() {
  if (S.pre && S.pre.turno) S.pre.turno = '';   /* al volver del resumen el horario elegido no tiene que ocultar los demás días ni horarios */
  asPagina(3, h('p', { class: 'empty' }, h('img', { class: 'tw3d', src: 'tuweeb-icono.svg', alt: '' })));
  const hoy = isoDe(new Date());
  A.ini = A.cumple && A.cumple > hoy ? A.cumple : hoy;   /* Planeta Niños: solo el día del cumple y los 7 siguientes (sin moverse por el calendario, así no se ve la agenda de todo el año) */
  const dias = [0, 1, 2, 3, 4, 5, 6, 7].map(i => masDias(A.ini, i)).filter(f => !rHasta() || f <= rHasta()), meses = [...new Set(dias.map(mesDe))];
  let D = {}, lim = '', primero = '';
  try { const r = await Promise.all(meses.map(m => dispMes(m))); r.forEach(x => { Object.assign(D, x.dias); lim = x.hasta; primero = x.hoy; }); } catch (e) { return asPagina(3, h('div', { class: 'err' }, e.message), h('button', { class: 'btn', onclick: () => asisDias() }, 'Reintentar')); }
  S.disp = { dias: D };
  const info = dias.map(f => { const sl = (D[f] || []).filter(slotVale), lib = sl.filter(s => s.estado === 'libre'); return { f, sl, lib, p: lib.length ? Math.min(...lib.map(desde)) : null }; });
  const ps = info.filter(x => x.p != null).map(x => x.p), min = ps.length ? Math.min(...ps) : null;
  const card = x => { const c = corto(x.f), barato = x.p != null && x.p === min && ps.some(v => v > min);
    return h('button', { type: 'button', class: 'dia' + (x.lib.length ? '' : ' no') + (barato ? ' barato' : ''), disabled: !x.lib.length, onclick: () => { A.fecha = x.f; asisHorarios(); } },
      h('div', { class: 'dd' }, h('small', null, c.dia), h('b', null, c.num), h('small', null, c.mes)),
      h('div', { class: 'di' }, x.f === A.cumple ? h('span', { class: 'cum' }, '🎂 Día del cumple') : '', barato ? h('span', { class: 'tg' }, 'Más económico') : '',
        h('div', { class: 'tur' }, x.sl.length ? x.sl.map(s => h('i', { class: s.estado === 'libre' ? 'ok' : 'x' }, S.cfg.festejos ? hcorta(s.inicio) + ' a ' + hcorta(s.fin) : (t => t.charAt(0).toUpperCase() + t.slice(1))((s.etiqueta || '').replace(/^(lunes|martes|miércoles|jueves|viernes|sábado|domingo)\s*/i, '') || s.inicio))) : h('i', { class: 'x' }, 'Cerrado'))),
      h('div', { class: 'dp' }, x.p != null ? [S.pre ? '' : h('small', null, 'desde'), h('b', null, money(x.p))] : h('small', null, 'Sin lugar')));
  };
  const hayLugar = info.some(x => x.lib.length);
  asPagina(3, atrasBtn('Cambiar invitados', asisInvitados), h('h2', { class: 'asT' }, 'Elegí el día'),
    h('p', { class: 'muted small' }, `${invTxt()} · En verde agua, los días más económicos`),
    h('div', { class: 'dias' }, info.map(card)),
    hayLugar ? '' : h('p', { class: 'muted', style: 'text-align:center;margin:1rem 0 .5rem' }, 'Esos días ya no tienen lugar. Probá con otra fecha o escribinos y lo vemos juntos.'),
    rHasta() && masDias(A.ini, 7) > rHasta() ? avisoHasta() : '',
    h('div', { class: 'semnav' }, h('button', { type: 'button', class: 'btn line', onclick: () => asisInicio() }, 'Cambiar la fecha del cumple'),
      wa() ? h('a', { class: 'btn line', href: wa('Hola! Quiero festejar un cumple cerca del ' + flarga(A.ini) + ' y quería consultar disponibilidad.'), target: '_blank', rel: 'noopener' }, 'Consultar por WhatsApp') : ''));
}

/* Planeta Niños: frase de cada turno según su hora de inicio (config.json «frasesTurno»: { "10:00": {titulo, texto} }) */
const fraseTurno = s => { const f = (S.cfg.frasesTurno || {})[String(s.inicio || '').slice(0, 5)]; return f ? h('span', { class: 'frase-t' }, h('b', null, f.titulo), ' ', f.texto) : ''; };
function asisHorarios() {
  if (S.pre && S.pre.turno) S.pre.turno = '';   /* al volver del resumen el horario elegido no tiene que ocultar los demás días ni horarios */
  const sl = ((S.disp.dias[A.fecha]) || []).filter(slotVale), lib = sl.filter(s => s.estado === 'libre'), ps = lib.map(desde), min = ps.length ? Math.min(...ps) : null;
  asPagina(4, atrasBtn('Cambiar el día', asisDias), h('h2', { class: 'asT' }, 'Elegí el horario'), h('p', { class: 'muted small' }, flarga(A.fecha)),
    h('div', { class: 'slots' }, sl.map(s => { const libre = s.estado === 'libre', p = libre ? desde(s) : null, barato = p != null && p === min && ps.some(v => v > min);
      const ini = inicios(s), sel = A.slot && A.slot.turnoId === s.turnoId;
      const btn = h('button', { type: 'button', class: 'slot' + (barato ? ' barato' : '') + (libre ? '' : ' off') + (sel ? ' sel' : ''), disabled: !libre, onclick: () => { A.slot = s; A.plan = null; A.hora = ''; if (ini.length) return asisHorarios(); asisCombo(); } },
        h('div', null, h('b', null, s.etiqueta || `${s.inicio} a ${s.fin} hs`), h('span', { class: 'muted small' }, franja(s)), fraseTurno(s), barato ? h('span', { class: 'tg' }, 'Más económico') : ''),
        h('div', { class: 'p' }, libre ? [S.pre ? '' : h('small', null, 'desde '), money(p)] : h('span', { class: 'muted small' }, 'Ocupado')));
      return sel && ini.length ? h('div', { class: 'horas' }, btn, h('p', { class: 'muted small' }, '¿A qué hora empieza la fiesta?'), h('div', { class: 'hrs' }, ini.map(x => h('button', { type: 'button', class: 'hr', onclick: () => { A.hora = x; asisCombo(); } }, x))), h('p', { class: 'muted small' }, `Dura ${Math.round(S.cfg.horaFlexible.duracion / 60)} horas` + (S.cfg.horaFlexible.decorar ? ` y tenés ${S.cfg.horaFlexible.decorar} minutos antes para decorar.` : '.'))) : btn;
    })));
}

function asisCombo() {
  const s = A.slot, o = opciones(s).sort((a, b) => (entra(b) - entra(a)) || a.precio - b.precio), ad = adicionales();
  const fit = o.filter(entra), min = fit.length ? fit[0].precio : null;
  if (A.plan && !o.some(p => p.id === A.plan.id)) A.plan = null;
  if (S.cfg.festejos && S.pre && o.length) A.plan = o[0];
  const totEl = h('div', { class: 'astot' }), go = h('button', { class: 'btn block' }, 'Ver resumen');
  const act = () => { const pl = A.plan ? o.find(p => p.id === A.plan.id) : null; go.disabled = !pl; const mx = S.cfg.festejos ? montoExtrasAsis() : 0; totEl.replaceChildren(pl ? h('div', null, h('span', null, S.cfg.festejos ? 'Plan' : 'Combo'), h('b', null, money(pl.precio))) : h('div', null, h('span', { class: 'muted' }, 'Elegí un combo')), mx > 0 ? h('div', null, h('span', null, 'Invitados extra'), h('b', null, '+ ' + money(mx))) : '', A.adic.length ? h('div', null, h('span', null, 'Adicionales'), h('b', null, '+ ' + money(totalAdic()))) : '', pl ? h('div', { class: 'tt' }, h('span', null, 'Total'), h('b', null, money(pl.precio + mx + totalAdic()))) : ''); };
  const plan = p => { const r = regaloDe(p), ok = entra(p), nor = /Precio normal (\$[\d.]*\d)/.exec(p.descripcion || '');
    const menu = (/(Menú \d \([^)]*\))/.exec(p.descripcion || '') || [])[1] || (/^Sin comida/i.test(p.descripcion || '') ? 'Sin comida: la traés vos' : '');
    return h('label', { class: 'cmb' + (ok ? '' : ' chico') + (ok && p.precio === min ? ' barato' : '') },
      h('input', { type: 'radio', name: 'combo', value: p.id, checked: A.plan && A.plan.id === p.id, onchange: () => { A.plan = p; A.adic = A.adic.filter(a => !regaloTiene(p, a)); asisCombo(); } }),
      h('div', null, h('b', null, nomPlan(p)), menu ? h('span', { class: 'mn' }, menu) : '', h('span', { class: 'muted small' }, p.ninos > 0 ? `${p.ninos} niños + ${p.adultos} adultos` : ''),
        r ? h('span', { class: 'rg' }, '🎁 Regalo: ' + r) : '', ok ? '' : h('span', { class: 'muted small' }, 'No alcanza para tus invitados'), ok && p.precio === min && fit.length > 1 ? h('span', { class: 'tg' }, 'Más económico') : ''),
      h('div', { class: 'p' }, nor ? h('s', null, nor[1]) : '', money(p.precio)));
  };
  const regaloTiene = (p, a) => { const r = regaloDe(p).toLowerCase(); return !!r && r.includes(a.nombre.toLowerCase()); };
  const chip = a => { const reg = A.plan && regaloTiene(A.plan, a), on = A.adic.some(x => x.nombre === a.nombre);
    return h('button', { type: 'button', class: 'adc', 'aria-pressed': on ? 'true' : 'false', disabled: reg, onclick: () => { A.adic = on ? A.adic.filter(x => x.nombre !== a.nombre) : [...A.adic, a]; asisCombo(); } },
      h('b', null, a.nombre), h('small', null, reg ? '🎁 De regalo' : (on ? '✓ ' : '+ ') + money(a.precio))); };
  go.onclick = () => { if (!A.plan) return; S.slot = A.slot; S.fecha = A.fecha; S.pre = { plan: A.plan, turno: A.slot.turnoId }; S.plan = null; formulario(); };
  if (S.cfg.festejos) {   /* Planeta Niños: el plan ya está elegido; este paso muestra los adicionales con el precio de la fecha del cumple */
    const notas = (S.pub.contenido || []).filter(c => c.seccion === 'adicionales' && c.activo !== false && !esSis(c) && !parseAdic(c)).map(c => c.titulo).filter(Boolean);
    const vis = ad.map(a => ({ ...a, inc: inclEnPlan(a, A.plan), ov: a.opts.filter(o => mesOk(o.per, A.fecha) && o.precio > 0), ev: a.ext.filter(o => mesOk(o.per, A.fecha) && o.precio > 0) })).filter(a => a.inc || a.ov.length);
    const nomOp = (a, o) => a.nombre + (o.label ? ' (' + o.label + ')' : ''), kO = (a, o) => a.id + '|' + o.label, kE = (a, o) => a.id + '|+' + o.label;
    const valid = {}; vis.forEach(a => { if (a.inc) return; a.ov.forEach(o => { valid[kO(a, o)] = { k: kO(a, o), item: a.id, nombre: nomOp(a, o), precio: o.precio }; }); a.ev.forEach(o => { valid[kE(a, o)] = { k: kE(a, o), item: a.id, extra: true, nombre: a.nombre + ': ' + o.label, precio: o.precio }; }); });
    A.adic = A.adic.filter(x => x.k && valid[x.k]).map(x => valid[x.k]);   /* si cambió la fecha o el plan, quedan solo los que siguen valiendo, con su precio */
    const tiene = a => A.adic.some(x => x.item === a.id && !x.extra);
    const card = a => { const desc = a.desc.join(' ');
      const btnO = o => { const on = A.adic.some(x => x.k === kO(a, o)); return h('button', { type: 'button', class: 'adc', 'aria-pressed': on ? 'true' : 'false', onclick: () => { A.adic = on ? A.adic.filter(x => x.item !== a.id) : [...A.adic.filter(x => x.item !== a.id || x.extra), valid[kO(a, o)]]; asisCombo(); } }, h('b', null, o.label || (on ? 'Sumado' : 'Sumar')), h('small', null, (on ? '✓ ' : '+ ') + money(o.precio))); };
      const btnE = o => { const on = A.adic.some(x => x.k === kE(a, o)), ok = !a.ov.length || tiene(a); return h('button', { type: 'button', class: 'adc ex', 'aria-pressed': on ? 'true' : 'false', disabled: !ok && !on, onclick: () => { A.adic = on ? A.adic.filter(x => x.k !== kE(a, o)) : [...A.adic, valid[kE(a, o)]]; asisCombo(); } }, h('b', null, o.label), h('small', null, (on ? '✓ ' : '+ ') + money(o.precio))); };
      return h('div', { class: 'adcard' + (a.inc ? ' inc' : '') },
        a.img ? h('button', { type: 'button', class: 'adimg', onclick: () => verFoto(a.img), 'aria-label': 'Ver foto de ' + a.nombre }, h('img', { src: fotoAd(a.img), alt: '', loading: 'lazy' })) : '',
        h('div', { class: 'adbody' }, h('b', null, a.nombre), desc ? h('p', { class: 'muted small' }, desc) : '',
          a.inc ? h('span', { class: 'adinc' }, '✓ Incluido en tu plan') : [h('div', { class: 'adcs' }, a.ov.map(btnO)), a.ev.length ? [h('p', { class: 'muted small', style: 'margin:.5rem 0 .3rem' }, a.ov.length ? 'Podés sumarle:' : ''), h('div', { class: 'adcs' }, a.ev.map(btnE))] : '']));
    };
    const inc = vis.filter(a => a.inc), resto = vis.filter(a => !a.inc);
    asPagina(5, atrasBtn('Cambiar el horario', asisHorarios), h('h2', { class: 'asT' }, 'Adicionales'), h('p', { class: 'muted small' }, `${flarga(A.fecha)} · ${franja(s)} · ${invTxt()}`),
      planElegido(A.plan),
      inc.length ? [h('h3', { class: 'sub' }, 'Ya incluido en tu plan'), h('div', { class: 'adlist' }, inc.map(card))] : '',
      resto.length ? [h('h3', { class: 'sub' }, 'Sumá experiencias'), h('p', { class: 'muted small' }, 'Precios para la fecha de tu cumple. Es opcional: si no querés sumar nada, seguí al resumen.'), h('div', { class: 'adlist' }, resto.map(card))] : '',
      notas.length ? h('div', { class: 'card notas' }, h('b', null, 'A tener en cuenta'), h('ul', null, notas.map(t => h('li', null, t)))) : '',
      !vis.length && !notas.length ? h('p', { class: 'muted' }, 'Si querés sumar algo, contanos en los comentarios del resumen o escribinos por WhatsApp.') : '',
      totEl, go);
    return act();
  }
  const conC = o.filter(p => /Menú/.test(p.descripcion || '')), sinC = o.filter(p => !/Menú/.test(p.descripcion || ''));
  asPagina(5, atrasBtn('Cambiar el horario', asisHorarios), h('h2', { class: 'asT' }, 'Elegí tu combo'), h('p', { class: 'muted small' }, `${flarga(A.fecha)} · ${A.hora ? fiestaTxt(A.hora) : franja(s)} · ${A.ninos} niños y ${A.adultos} adultos`),
    conC.length ? [h('h3', { class: 'sub' }, 'Con comida y bebida libre'), h('div', { class: 'cmbs' }, conC.map(plan))] : '',
    sinC.length ? [h('h3', { class: 'sub' }, conC.length ? 'Solo alquiler del salón' : 'Combos'), h('div', { class: 'cmbs' }, sinC.map(plan))] : '',
    !fit.length ? h('p', { class: 'muted small' }, 'Para esa cantidad de invitados no hay un combo armado: elegí el que más se acerque y contanos en los comentarios, o escribinos por WhatsApp.') : '',
    ad.length ? [h('h3', { class: 'sub' }, 'Sumá experiencias'), h('div', { class: 'adcs' }, ad.map(chip))] : '',
    totEl, go);
  act();
}


/* ───── Planeta Niños: «¿Qué festejás?» (config.json "festejos"). Cada opción abre una ventana con sus planes (nombre, qué incluye, precio y días)
   y cada plan tiene «Elegir este»: recién ahí sigue la reserva con ese plan. Cumple sigue con el asistente; bautismo y noche, con el calendario de siempre. ───── */
const DN = { 1: 'lunes', 2: 'martes', 3: 'miércoles', 4: 'jueves', 5: 'viernes', 6: 'sábado', 0: 'domingo' }, ORD = [1, 2, 3, 4, 5, 6, 0];
function diasTxt(d) { const on = ORD.filter(x => String(d).split(',').map(y => y.trim()).filter(y => y !== '').map(Number).includes(x)), runs = []; let cur = [];
  ORD.forEach(x => { if (on.includes(x)) cur.push(x); else if (cur.length) { runs.push(cur); cur = []; } }); if (cur.length) runs.push(cur);
  const t = runs.map(r => r.length >= 3 ? DN[r[0]] + ' a ' + DN[r[r.length - 1]] : r.map(x => DN[x].endsWith('s') ? DN[x] : DN[x] + 's').join(' y ')).join(' y '); return t.charAt(0).toUpperCase() + t.slice(1); }
const hcorta = x => { const t = String(x).replace(/:00$/, ''); return /^0[0-5]\b/.test(t) ? t : t.replace(/^0(?=\d)/, ''); };   /* 21 a 01 hs (después de medianoche queda con el cero) */
const festejosLista = () => (S.cfg.festejos || []).map(f => ({ ...f, planes: planesDeFestejo(f.clave) })).filter(f => f.planes.length);
function planesDeFestejo(clave) {
  const rk = p => { const o = (S.cfg.festejos.find(f => f.clave === clave) || {}).orden || []; const i = o.findIndex(r => new RegExp(r, 'i').test(p.nombre)); return i < 0 ? 99 : i; };
  return (S.pub.planes || []).filter(p => tipoDe(p.nombre) === clave).sort((a, b) => rk(a) - rk(b) || (a.orden || 0) - (b.orden || 0));
}
/* Días, horarios y precio de un plan, según los horarios del salón que valen hoy (los feriados van aparte). */
function diasDePlan(p) {
  const hoyS = isoDe(new Date()), vale = t => planesDeSlot({ salonId: t.salonId, turnoId: t.id, etiqueta: t.etiqueta }).some(x => x.id === p.id) && (!t.hasta || t.hasta >= hoyS);
  const ts = (S.pub.turnos || []).filter(vale), fer = ts.filter(t => /feriado/i.test(t.etiqueta || '')), com = ts.filter(t => !/feriado/i.test(t.etiqueta || ''));
  let act = com.filter(t => !t.desde || t.desde <= hoyS); if (!act.length) act = com;
  const g = [], idx = {};
  act.slice().sort((a, b) => (a.inicio < b.inicio ? -1 : 1)).forEach(t => { const pr = valePlan(p, t.id).precio, k = t.dias + '|' + pr; if (idx[k] == null) { idx[k] = g.length; g.push({ dias: t.dias, precio: pr, horas: [] }); } const hs = hcorta(t.inicio) + ' a ' + hcorta(t.fin); if (!g[idx[k]].horas.includes(hs)) g[idx[k]].horas.push(hs); });
  g.sort((a, b) => ORD.indexOf(Number(String(a.dias).split(',')[0])) - ORD.indexOf(Number(String(b.dias).split(',')[0])));
  /* mismo precio y horario en distintos días: una sola línea ("Todos los días" si son los 7) */
  const m = []; g.forEach(x => { const y = m.find(z => z.precio === x.precio && z.horas.join() === x.horas.join()); if (y) y.dias = [...new Set(String(y.dias + ',' + x.dias).split(','))].join(','); else m.push({ ...x }); });
  m.forEach(x => { x.txt = String(x.dias).split(',').length >= 7 ? 'Todos los días' : diasTxt(x.dias); });
  let fp = fer.length ? Math.max(...fer.map(t => valePlan(p, t.id).precio)) : null;
  const fin = m.find(x => String(x.dias).split(',').includes('6'));   /* feriados al precio del fin de semana: se suman a esa línea */
  if (fp != null && fin && fin.precio === fp) { fin.txt += ' y feriados'; fp = null; }
  const t0 = act[0] || ts[0], mins = t0 ? (x => x <= 0 ? x + 1440 : x)((+t0.fin.slice(0, 2) * 60 + +t0.fin.slice(3, 5)) - (+t0.inicio.slice(0, 2) * 60 + +t0.inicio.slice(3, 5))) : 0;
  return { horas: mins ? (mins % 60 ? (mins / 60).toLocaleString('es-AR') : mins / 60) + ' horas' : '', grupos: m, feriado: fp, sena: (act[0] || ts[0]) ? valePlan(p, (act[0] || ts[0]).id).sena : 0 };
}
const partes = p => { const it = String(p.descripcion || '').split(' · ').map(x => x.trim()).filter(Boolean); return { tag: (it.find(x => x.charAt(0) === '*') || '').slice(1).trim(), inc: it.filter(x => x.charAt(0) !== '*') }; };
const nomCorto = p => String(p.nombre).replace(/^(planeta de noche|bautismos?|comuni[oó]n(es)?)(\s*[|y\/]\s*(bautismos?|comuni[oó]n(es)?))?\s*[·\-–:]\s*/i, '');   /* igual que en planes.html */
function planElegido(p) {
  p = p || (S.pre && S.pre.plan); if (!p) return '';
  return h('div', { class: 'precombo' }, h('span', { class: 'muted small', style: 'font-weight:600' }, 'Tu plan'), h('b', null, nomCorto(p)), h('button', { type: 'button', class: 'link', onclick: () => { soltarPre(); festejos(); } }, 'Cambiar de plan'));
}
function festejos() {
  cerrarPlanes(true); S.pre = null; S.asis = false; S.fecha = ''; S.slot = null; S.plan = null;
  const L = festejosLista();
  const card = f => { const min = Math.min(...f.planes.map(p => Math.min(...diasDePlan(p).grupos.map(g => g.precio).concat(p.precio || Infinity))));
    const t = (S.cfg.tipos || []).find(x => x.clave === f.clave) || {};
    return h('button', { type: 'button', class: 'fest', style: t.color ? '--fc:' + t.color : null, 'aria-haspopup': 'dialog', onclick: ev => abrirPlanes(f, ev.currentTarget) },
      h('span', { class: 'fest-ic', 'aria-hidden': 'true' }, f.icono || ''), h('span', { class: 'fest-tx' }, h('b', null, f.titulo), f.sub ? h('small', null, f.sub) : ''),
      h('span', { class: 'fest-p' }, isFinite(min) ? [h('small', null, 'desde'), h('b', null, money(min))] : '', h('i', { 'aria-hidden': 'true' }, '›')));
  };
  pagina(1, h('h2', { class: 't' }, '¿Qué festejás?'), h('p', { class: 'muted', style: 'margin:-.2rem 0 1rem' }, 'Tocá una opción para ver sus planes, qué incluyen, precios y días.'),
    L.length ? h('div', { class: 'fests' }, L.map(card)) : h('p', { class: 'empty' }, 'Todavía no hay planes cargados. Escribinos por WhatsApp.'));
  window.scrollTo(0, 0);
}
let FZ = null;   // ventana abierta: { el, abridor, conHist }
function abrirPlanes(f, abridor) {
  cerrarPlanes(true);
  const cerrar = () => cerrarPlanes(false), tit = 'fz-t-' + f.clave;
  const plan = p => { const pt = partes(p), d = diasDePlan(p);
    const dato = x => /^(hasta\s+)?\d+\s*(horas?|personas|asistentes|invitados|mozos?)\b/i.test(x), datos = pt.inc.filter(dato), inc = pt.inc.filter(x => !dato(x));
    if (d.horas && !datos.some(x => /horas?\b/i.test(x))) datos.unshift(d.horas);
    return h('article', { class: 'fzp' }, h('h3', null, nomCorto(p)), pt.tag ? h('p', { class: 'fzp-tag' }, pt.tag) : '',
      datos.length ? h('div', { class: 'fzp-datos' }, datos.map(x => h('span', null, x))) : '',
      inc.length ? [h('h4', null, 'Qué incluye'), h('ul', { class: 'fzp-inc' }, inc.map(x => h('li', null, x)))] : '',
      h('h4', null, 'Días y precio'), h('div', { class: 'fzp-dias' }, d.grupos.map(g => h('div', { class: 'fzp-d' }, h('div', null, h('b', null, g.txt), h('small', null, g.horas.join(' · ') + ' hs')), h('strong', null, money(g.precio)))),
        d.feriado != null ? h('div', { class: 'fzp-d' }, h('div', null, h('b', null, 'Feriados')), h('strong', null, money(d.feriado))) : ''),
      pagosLista().length ? pagosEl() : d.sena > 0 ? h('p', { class: 'muted small', style: 'margin:.6rem 0 0' }, 'Reservás la fecha con una seña de ' + money(d.sena) + '.') : '',
      h('button', { type: 'button', class: 'btn block', style: 'margin-top:.9rem', onclick: () => { const conHist = FZ && FZ.conHist && history.state && history.state.fz; if (FZ) FZ.conHist = false; cerrarPlanes(true); elegirPlan(p); if (conHist) { S.saltarPop = true; history.back(); } } }, 'Elegir este'));
  };
  const el = h('div', { class: 'fz-bg', onclick: ev => { if (ev.target === ev.currentTarget) cerrar(); } },
    h('div', { class: 'fz', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': tit },
      h('div', { class: 'fz-h' }, h('i', { class: 'fz-asa', 'aria-hidden': 'true' }), h('h2', { id: tit }, f.titulo), h('button', { type: 'button', class: 'fz-x', 'aria-label': 'Cerrar', onclick: cerrar }, '×')),
      h('div', { class: 'fz-b' }, f.nota ? h('p', { class: 'muted small', style: 'margin:0 0 .8rem' }, f.nota) : '', f.planes.map(plan))));
  document.body.append(el); document.documentElement.classList.add('fz-on');
  requestAnimationFrame(() => el.classList.add('in'));
  try { history.pushState({ fz: 1 }, ''); } catch (e) {}
  FZ = { el, abridor: abridor || null, conHist: true };
  setTimeout(() => { const x = el.querySelector('.fz-x'); if (x) x.focus({ preventScroll: true }); }, 60);
}
function cerrarPlanes(sinHist, luego) {
  if (!FZ) { if (luego) luego(); return; }
  const z = FZ; FZ = null; document.documentElement.classList.remove('fz-on');
  z.el.classList.remove('in'); setTimeout(() => z.el.remove(), 220);
  if (z.conHist && !sinHist && history.state && history.state.fz) { S.trasAtras = luego || null; history.back(); }   // saca la entrada que puso la ventana (el botón atrás del celu queda como antes)
  else if (luego) luego();
  if (!luego && z.abridor && document.body.contains(z.abridor)) z.abridor.focus({ preventScroll: true });
}
window.addEventListener('popstate', () => { if (S.saltarPop) { S.saltarPop = false; return; }   /* «Elegir este»: se saca la entrada de la ventana sin depender de esperar este evento */
  if (FZ) { FZ.conHist = false; cerrarPlanes(true); } const f = S.trasAtras; S.trasAtras = null; if (f) f(); });
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && FZ) cerrarPlanes(false); });
function elegirPlan(p, desdeLink) {
  S.pre = { plan: p, turno: '' }; S.plan = null; S.fecha = ''; S.slot = null; S.desde = ''; S.desdeTmp = '';
  if (((S.cfg.festejos || []).find(f => f.clave === tipoDe(p.nombre)) || {}).asistente) { S.asis = true; Object.assign(A, { cumple: '', ini: '', slot: null, fecha: '', plan: null, adic: [], hora: '' }); if (desdeLink) A.nino = A.edad = ''; return asisInicio(); }
  S.asis = false; S.autoMes = true; S.mes = new Date().getFullYear() + '-' + pad(new Date().getMonth() + 1); calendario();
}

/* ───── 2. datos y confirmación ───── */
const senaDe = (p, pr) => p.senaTipo === 'pct' ? Math.round(pr * Math.min(100, Math.max(0, p.senaValor)) / 100) : p.senaTipo === 'monto' ? Math.min(pr, p.senaValor) : 0;
const extrasMonto = () => { const q = n => Math.max(0, Math.min(200, Math.round(Number((document.querySelector('[name=' + n + ']') || {}).value) || 0))); return (q('ninosExtra') + q('adultosExtra')) * (Number(S.pub.extraPrecio) || 0); };
function formulario(error) {
  const s = S.slot, metodos = [S.pub.pagoTransferencia && ['transferencia', 'Transferencia bancaria', 'Te pasamos los datos y la reserva queda guardada para vos.'], S.pub.pagoMercadoPago && ['mercadopago', 'Mercado Pago', 'Pagás online con tarjeta o saldo.']].filter(Boolean);
  const tp = (S.cfg.tipos || []).find(x => x.clave === tipoDe(s && s.etiqueta)) || {};   // tipo de evento del horario (ej. noche: sin datos del cumpleañero ni invitados extra)
  const pre = S.pre && planesDeSlot(s).find(p => p.id === S.pre.plan.id), planes = planesDeSlot(s).filter(p => !pre || p.id === pre.id).map(p => valePlan(p, s.turnoId)), tieneP = planes.length > 0, fijo = planes.some(p => p.ninos > 0 || p.adultos > 0), cur = () => tieneP ? (S.plan || null) : s;
  if (pre) S.plan = planes[0];
  const incluyeEl = h('div', { class: 'incluye', hidden: true }), masEl = h('div'), totEl = h('div', null), payBox = h('div', { class: 'pay' }), goBtn = h('button', { class: 'btn block', id: 'go' }, 'Confirmar reserva');
  const modoBox = h('div', { class: 'pay', hidden: true }, h('span', { class: 'muted small', style: 'font-weight:600' }, 'Cómo querés reservar'),
    h('label', null, h('input', { type: 'radio', name: 'modo', value: 'sena', checked: !S.pagoTotal, onchange: () => { S.pagoTotal = false; act(); } }), h('div', null, h('b', { class: 'm-sena' }))),
    h('label', null, h('input', { type: 'radio', name: 'modo', value: 'total', checked: !!S.pagoTotal, onchange: () => { S.pagoTotal = true; act(); } }), h('div', null, h('b', { class: 'm-total' }))));
  const act = () => {
    const c00 = cur(), ex = extrasMonto(), c0 = c00 && ex > 0 ? { ...c00, precio: c00.precio + ex, sena: senaDe(c00, c00.precio + ex) } : c00, dsc = Number(S.plan && S.plan.descTotal) || 0, conDesc = !!(c0 && tieneP && dsc > 0), tot = conDesc && S.pagoTotal ? Math.round(c0.precio * (100 - dsc) / 100) : null;
    const c = tot != null ? { ...c0, precio: tot, sena: tot } : c0;
    incluyeEl.textContent = S.asis && S.cfg.festejos && S.plan && (S.plan.ninos > 0 || S.plan.adultos > 0) ? invTxt() : incTxt(S.plan); masEl.replaceChildren(S.asis && S.cfg.festejos && S.plan ? masPers(pers(A.ninos, A.adultos), pers(S.plan.ninos, S.plan.adultos)) : ''); incluyeEl.hidden = !incluyeEl.textContent;
    modoBox.hidden = !conDesc; if (conDesc) { modoBox.querySelector('.m-sena').textContent = 'Reservar con seña de ' + money(c0.sena); modoBox.querySelector('.m-total').textContent = 'Pagar todo ahora: ' + money(Math.round(c0.precio * (100 - dsc) / 100)) + ' (' + dsc + '% OFF)'; }
    totEl.textContent = c ? (tot != null ? 'Total ' + money(c.precio) + ' · ' + dsc + '% OFF por pago total (antes ' + money(c0.precio) + ')' : 'Total ' + money(c.precio) + (c.sena > 0 ? ' · Seña ' + money(c.sena) : ' · Sin seña')) : 'Elegí un plan para ver el precio'; if (c && ex > 0) totEl.textContent += ' · incluye ' + money(ex) + ' de invitados extra';
    const sn = c ? c.sena : 0; payBox.hidden = !(sn > 0 && metodos.length); payBox.querySelector('.lbl').textContent = (tot != null ? 'Cómo querés pagar los ' : 'Cómo querés pagar la seña de ') + money(sn);
    goBtn.textContent = !c ? 'Elegí un plan' : sn > 0 ? (tot != null ? 'Reservar y pagar todo' : 'Reservar y pagar la seña') : 'Confirmar reserva';
  };
  payBox.append(h('span', { class: 'muted small lbl', style: 'font-weight:600' }), ...metodos.map(([v, t, d], i) => h('label', null, h('input', { type: 'radio', name: 'metodo', value: v, checked: i === 0 }), h('div', null, h('b', null, t), h('div', { class: 'muted small' }, d)))));
  const planBox = tieneP ? h('div', { class: 'pay', id: 'planes' }, h('span', { class: 'muted small', style: 'font-weight:600' }, pre ? (S.cfg.festejos ? 'Tu plan' : 'Tu combo') : 'Elegí tu plan'), planes.map(p => h('label', null, h('input', { type: 'radio', name: 'plan', value: p.id, checked: S.plan && S.plan.id === p.id, onchange: () => { S.plan = p; act(); } }), h('div', null, h('b', null, (S.cfg.festejos ? nomCorto(p) : p.nombre) + ' · ' + money(p.precio)), p.descripcion ? h('div', { class: 'muted small' }, S.cfg.festejos ? partes(p).inc.join(' · ') : p.descripcion) : ''))), pre ? h('button', { type: 'button', class: 'link', onclick: () => { if (S.asis) return asisCombo(); soltarPre(); S.plan = null; if (S.cfg.festejos) return festejos(); formulario(); } }, S.asis ? (S.cfg.festejos ? 'Cambiar adicionales' : 'Cambiar combo') : (S.cfg.festejos ? 'Cambiar de plan' : 'Ver otros combos de este horario')) : '') : '';
  const f = h('form', { onsubmit: ev => { ev.preventDefault(); if (tieneP && !S.plan) { const pb = $('#planes'); pb.classList.add('shake'); pb.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; } enviar(f); } },
    planBox, modoBox,
    inicios(s).length ? h('label', { class: 'field' }, h('span', null, 'Hora de inicio de la fiesta'), h('select', { name: 'horaInicio', required: true, value: S.asis ? A.hora : '' }, h('option', { value: '' }, 'Elegí la hora'), inicios(s).map(x => h('option', { value: x }, x + ' hs')))) : '',
    h('label', { class: 'field' }, h('span', null, 'Tu nombre'), h('input', { name: 'nombre', required: true, autocomplete: 'name', maxlength: '80' })),
    h('label', { class: 'field' }, h('span', null, 'Teléfono / WhatsApp'), h('input', { name: 'telefono', type: 'tel', required: true, autocomplete: 'tel', maxlength: '30' })),
    h('label', { class: 'field' }, h('span', null, 'Mail (para mandarte la confirmación)'), h('input', { name: 'email', type: 'email', autocomplete: 'email', maxlength: '120' })),
    S.pub.pedirNino && !tp.sinNino ? h('div', { class: 'grid2' }, h('label', { class: 'field' }, h('span', null, 'Nombre del niño/a'), h('input', { name: 'ninoNombre', required: true, maxlength: '60', autocomplete: 'off', value: S.asis ? A.nino : undefined })), h('label', { class: 'field' }, h('span', null, 'Edad que cumple'), h('input', { name: 'ninoEdad', type: 'number', required: true, min: '1', max: '18', inputmode: 'numeric', value: S.asis ? A.edad : undefined }))) : '',
    fijo || (S.asis && S.cfg.festejos) ? incluyeEl : h('div', { class: 'grid2' }, h('label', { class: 'field' }, h('span', null, 'Cantidad de invitados'), h('input', { name: 'personas', type: 'number', min: '1', max: '500', inputmode: 'numeric' })), ''),
    fijo ? '' : incluyeEl, masEl,
    Number(S.pub.extraPrecio) > 0 && !tp.sinExtras ? h('div', { class: 'extras' }, h('span', { class: 'muted small', style: 'font-weight:600' }, 'Invitados extra (opcional) · ' + money(S.pub.extraPrecio) + ' cada uno'), h('div', { class: 'grid2' },
      h('label', { class: 'field' }, h('span', null, 'Niños extra'), h('input', { name: 'ninosExtra', type: 'number', min: '0', max: '200', value: String(S.asis && incPlan() ? extrasAsis().ninos : 0), inputmode: 'numeric', oninput: () => act() })),
      h('label', { class: 'field' }, h('span', null, 'Adultos extra'), h('input', { name: 'adultosExtra', type: 'number', min: '0', max: '200', value: String(S.asis && incPlan() ? extrasAsis().adultos : 0), inputmode: 'numeric', oninput: () => act() })))) : '',
    h('label', { class: 'field' }, h('span', null, 'Comentarios (opcional)'), h('textarea', { name: 'nota', rows: 2, maxlength: '400', placeholder: S.pub.notaEjemplo ? 'Ej: ' + S.pub.notaEjemplo : '' })),
    payBox,
    h('div', { class: 'hp', 'aria-hidden': 'true' }, h('input', { name: 'xr_cmp', type: 'text', tabindex: '-1', autocomplete: 'off', readonly: 'readonly', 'data-lpignore': 'true', 'data-1p-ignore': 'true' })),
    error ? h('div', { class: 'err' }, error) : '', goBtn,
    h('button', { type: 'button', class: 'btn line block', style: 'margin-top:.6rem', onclick: () => S.asis ? asisCombo() : calendario() }, 'Volver'));
  const resumen = h('div', { class: 'resumen' }, h('b', null, flarga(S.fecha)), (S.asis && A.hora ? fiestaTxt(A.hora) : franja(s)) + (s.etiqueta ? ' · ' + s.etiqueta : ''), totEl, S.cfg.festejos ? pagosEl() : '');
  const adRes = S.asis && A.adic.length ? h('div', { class: 'resumen adres' }, h('b', null, 'Adicionales'), A.adic.map(a => h('div', null, a.nombre + ' · ' + money(a.precio))), h('div', { class: 'muted small' }, 'Total con adicionales ' + money((S.plan ? S.plan.precio : 0) + totalAdic()) + '. Quedan anotados en tu reserva.')) : '';
  if (S.asis) asPagina(6, atrasBtn(S.cfg.festejos ? 'Cambiar adicionales' : 'Cambiar combo o adicionales', asisCombo), h('h2', { class: 'asT' }, 'Resumen de tu reserva'), A.nino ? h('p', { class: 'muted' }, `Cumple de ${A.nino}${A.edad ? ' · ' + A.edad + ' años' : ''} · ${invTxt()}`) : '', resumen, adRes, f);
  else pagina(3, h('button', { type: 'button', class: 'atras', onclick: () => calendario() }, h('span', { class: 'ar' }, '‹'), 'Cambiar día u horario'), h('h2', { class: 't' }, 'Tus datos'), resumen, f);
  act();
  window.scrollTo(0, 0);
}
async function enviar(f) {
  const b = $('#go'), x = Object.fromEntries(new FormData(f)); { const hp = String(x.xr_cmp || '').trim().toLowerCase(); if (hp && Object.keys(x).some((k) => k !== 'xr_cmp' && String(x[k] || '').trim().toLowerCase() === hp)) x.xr_cmp = ''; } b.disabled = true; b.textContent = 'Reservando…';
  try {
    const r = await llamar('reservar', { turnoId: S.slot.turnoId, fecha: S.fecha, nombre: x.nombre, telefono: x.telefono, email: x.email, personas: x.personas || (S.asis && S.cfg.festejos ? A.ninos + A.adultos : undefined), nota: [x.horaInicio ? `Hora de inicio: ${x.horaInicio} (${fiestaTxt(x.horaInicio)}).` : '', S.asis ? [A.adic.length ? 'Adicionales: ' + A.adic.map(a => a.nombre + ' (' + money(a.precio) + ')').join(', ') + '.' : '', A.cumple ? `Fecha del cumple: ${flarga(A.cumple)}.` : '', `Invitados aprox.: ${invTxt()}.`].filter(Boolean).join(' ') : '', x.nota || ''].filter(Boolean).join(' ').slice(0, 400), ninoNombre: x.ninoNombre || (S.asis ? A.nino : undefined), ninoEdad: x.ninoEdad || (S.asis ? A.edad : undefined), sinNino: !x.ninoNombre && !x.ninoEdad && !!((S.cfg.tipos || []).find(t => t.clave === tipoDe(S.slot && S.slot.etiqueta)) || {}).sinNino, ninosExtra: x.ninosExtra, adultosExtra: x.adultosExtra, metodo: x.metodo || 'transferencia', planId: S.plan ? S.plan.id : undefined, pagoTotal: S.plan && S.pagoTotal && Number(S.plan.descTotal) > 0 ? true : undefined, web: x.xr_cmp }, true);
    history.replaceState(null, '', '?reserva=' + r.id); resultado(r, true);
  } catch (e) {
    if (e.codigo === 'PLAN_INVALIDO') { S.plan = null; S.pub = await llamar('config').catch(() => S.pub); return formulario(e.message); }
    if (e.codigo === 'OCUPADO') { S.cache = {}; S.fecha = ''; if (S.asis) { await asisDias(); const c = $('.dias'); if (c) c.before(h('div', { class: 'err' }, 'Ese horario se acaba de ocupar. Elegí otro, por favor.')); return; } await calendario(); const c = $('#horarios'); if (c) c.before(h('div', { class: 'err' }, 'Ese horario se acaba de ocupar. Elegí otro, por favor.')); return; }
    const v = $('form'); if (v) { b.disabled = false; b.textContent = 'Reservar'; const old = $('.err', v); if (old) old.remove(); b.before(h('div', { class: 'err' }, e.message)); }
  }
}

/* ───── comprobante de seña: el cliente sube foto o PDF ───── */
function leerArchivo(f) {
  return new Promise((ok, mal) => {
    const fin = (blob, tipo) => { const fr = new FileReader(); fr.onload = () => ok({ nombre: f.name, tipo, datos: String(fr.result).split(',')[1] || '' }); fr.onerror = () => mal(new Error('No pudimos leer el archivo')); fr.readAsDataURL(blob); };
    if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { if (f.size > 4.5 * 1048576) return mal(new Error('El archivo pesa demasiado (máximo 4 MB)')); return fin(f, f.type); }
    const img = new Image(), url = URL.createObjectURL(f);
    img.onload = () => { const k = Math.min(1, 1400 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); c.toBlob(b => b ? fin(b, 'image/jpeg') : mal(new Error('No pudimos preparar la foto')), 'image/jpeg', 0.78); };
    img.onerror = () => { URL.revokeObjectURL(url); mal(new Error('No pudimos abrir esa imagen. Probá con otra foto o un PDF.')); };
    img.src = url;
  });
}
function bloqueComprobante(r) {
  const c = r.comprobante, msg = h('p', { class: 'small', style: 'margin-top:.6rem' }), inp = h('input', { type: 'file', accept: 'image/*,application/pdf', style: 'display:none' });
  const btn = h('button', { class: c ? 'btn line block' : 'btn block', style: 'margin-top:.8rem', onclick: () => inp.click() }, c ? 'Cambiar comprobante' : 'Subir comprobante de la transferencia');
  inp.addEventListener('change', async () => {
    const f = inp.files && inp.files[0]; if (!f) return;
    S.subiendo = true; btn.disabled = true; btn.textContent = 'Enviando…'; msg.className = 'small muted'; msg.textContent = 'Subiendo el archivo, no cierres esta página.';
    try { const a = await leerArchivo(f), t0 = Date.now(), tk = setInterval(() => { msg.textContent = 'Subiendo el archivo… ' + Math.round((Date.now() - t0) / 1000) + ' s. No cierres esta página.'; }, 1000); try { try { r = await llamar('comprobante', { id: r.id, ...a }, true); } catch (e1) { if (e1.codigo) throw e1; msg.textContent = 'Reintentando…'; r = await llamar('comprobante', { id: r.id, ...a }, true); } } finally { clearInterval(tk); } S.subiendo = false; resultado(r, false); }
    catch (e) { S.subiendo = false; btn.disabled = false; btn.textContent = c ? 'Cambiar comprobante' : 'Subir comprobante de la transferencia'; msg.className = 'small err'; msg.textContent = e.message + ' Podés mandarlo por WhatsApp.'; inp.value = ''; }
  });
  return h('div', { class: 'card', style: 'margin-top:1rem' }, h('h3', { style: 'margin-bottom:.3rem' }, c ? '✓ Comprobante recibido' : 'Mandanos el comprobante'),
    h('p', { class: 'muted small' }, c ? 'Recibimos «' + c.nombre + '». En cuanto revisemos el pago, confirmamos tu reserva.' : 'Sacale una foto o subí el PDF de la transferencia. Así confirmamos tu reserva más rápido.'), inp, btn, msg);
}
/* ───── 3. resultado y estado ───── */
const refDe = () => { const q = new URLSearchParams(location.search); return q.get('codigo') ? { codigo: q.get('codigo') } : q.get('reserva') ? { id: q.get('reserva') } : null; };
async function estado(ref) {
  let r; try { r = await llamar('estado', ref); } catch (e) { return noEncontrada(e, ref); }
  if (ref.codigo && r.codigo) history.replaceState(null, '', '?codigo=' + r.codigo);
  resultado(r, false);
  if (r.estado === 'pendiente') setTimeout(() => { if (!S.subiendo && JSON.stringify(refDe()) === JSON.stringify({ codigo: r.codigo })) estado({ codigo: r.codigo }); else if (!S.subiendo && JSON.stringify(refDe()) === JSON.stringify(ref)) estado(ref); }, 20000);
}
function noEncontrada(e, ref) {
  const w = wa('Hola! No encuentro mi reserva' + (ref && ref.codigo ? ' (código ' + ref.codigo + ')' : '') + '.');
  return pagina(4, h('div', { class: 'big' }, h('div', { class: 'ico b' }, '?'), h('h2', null, e.codigo === 'NO_ENCONTRADA' ? 'No encontramos esa reserva' : 'No pudimos consultar'), h('p', { class: 'muted' }, e.message)),
    h('button', { class: 'btn block', onclick: consultar }, 'Probar con otro código'), w ? h('a', { class: 'btn line block', style: 'margin-top:.7rem', href: w, target: '_blank', rel: 'noopener' }, 'Escribinos por WhatsApp') : '');
}
/** Pantalla para ver el estado de una reserva con su código (6 letras y números). */
function consultar() {
  history.replaceState(null, '', location.pathname + (new URLSearchParams(location.search).get('d') ? '?d=' + encodeURIComponent(new URLSearchParams(location.search).get('d')) : ''));
  const msg = h('p', { class: 'small', style: 'min-height:1.2em;margin-top:.6rem' }), inp = h('input', { name: 'codigo', class: 'codein', placeholder: 'K7M4PQ', maxlength: 14, autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', 'aria-label': 'Código de reserva' });
  const f = h('form', { onsubmit: async ev => {
    ev.preventDefault(); const c = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (c.length < 4) { msg.className = 'small err'; msg.textContent = 'Escribí el código de tu reserva (6 letras y números).'; return; }
    const b = $('button', f); b.disabled = true; b.textContent = 'Buscando…'; msg.className = 'small muted'; msg.textContent = '';
    let r; try { r = await llamar('estado', { codigo: c }); } catch (e) { b.disabled = false; b.textContent = 'Ver mi reserva'; msg.className = 'small err'; msg.textContent = e.message; return; }
    history.replaceState(null, '', '?codigo=' + r.codigo); resultado(r, false); if (r.estado === 'pendiente') setTimeout(() => { if (!S.subiendo && JSON.stringify(refDe()) === JSON.stringify({ codigo: r.codigo })) estado({ codigo: r.codigo }); }, 20000);
  } }, h('p', { class: 'muted' }, 'Escribí el código que te llegó cuando reservaste (está en la pantalla y en tu mail).'), inp, h('button', { class: 'btn block', style: 'margin-top:.8rem' }, 'Ver mi reserva'), msg);
  pagina(4, h('h2', { class: 't' }, 'Consultá tu reserva'), f, h('button', { class: 'btn line block', style: 'margin-top:1rem', onclick: () => { S.fecha = ''; S.slot = null; if (S.cfg.festejos) { soltarPre(); return festejos(); } calendario(); } }, S.cfg.festejos ? 'Volver al inicio' : 'Volver al calendario'));
  setTimeout(() => inp.focus(), 50);
}
function copiar(label, valor) { return h('div', { class: 'copy' }, h('div', null, h('span', null, label), h('b', null, valor)), h('button', { class: 'btn soft sm', onclick: e => { navigator.clipboard && navigator.clipboard.writeText(valor); e.target.textContent = '¡Copiado!'; setTimeout(() => (e.target.textContent = 'Copiar'), 1500); } }, 'Copiar')); }
const extrasTxt = r => [r.ninosExtra > 0 && r.ninosExtra + (r.ninosExtra > 1 ? ' niños' : ' niño') + ' extra', r.adultosExtra > 0 && r.adultosExtra + (r.adultosExtra > 1 ? ' adultos' : ' adulto') + ' extra'].filter(Boolean).join(' y ');
const desglose = r => {   // qué corresponde al combo y qué a los extras (y el descuento por pago total, si hubo)
  const base = String(r.plan || '').replace(/ · pago total.*$/, ''), ex = (r.ninosExtra || 0) + (r.adultosExtra || 0), dsc = (r.planMonto || 0) + (r.extrasMonto || 0) - (r.total || 0);
  if (!(r.planMonto > 0) || (!ex && !(dsc > 0))) return [fila('Plan', r.plan)];
  return [fila('Combo', base + ' · ' + money(r.planMonto)), ex ? fila('Extras', extrasTxt(r) + ' · ' + money(r.extrasMonto)) : '', dsc > 0 ? fila('Descuento por pago total', '- ' + money(dsc)) : ''];
};
const fila = (k, v, cls) => v === '' || v == null ? '' : [h('dt', null, k), h('dd', { class: cls || '' }, v)];
function resultado(r, nueva) {
  const fh = flarga(r.fecha) + ' · ' + r.inicio + ' a ' + r.fin + ' hs', ok = r.estado === 'confirmada' || r.estado === 'saldada', pend = r.estado === 'pendiente';
  const vence = pend && r.venceEn ? new Date(r.venceEn).toLocaleString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : '';
  const cab = ok ? h('div', { class: 'big' }, h('div', { class: 'ico' }, '✓'), h('h2', null, r.saldo > 0 ? '¡Reserva confirmada!' : '¡Reserva confirmada y paga!'), h('p', null, fh), nueva && !pend ? h('p', { class: 'muted small' }, 'Si dejaste tu mail, te mandamos la confirmación.') : '')
    : pend ? h('div', { class: 'big' }, h('div', { class: 'ico w' }, '⏳'), h('h2', null, nueva ? '¡Casi listo!' : 'Reserva pendiente de pago'), h('p', null, fh), vence ? h('p', { class: 'muted' }, 'Te guardamos el turno hasta el ' + vence.replace(/\.$/, '') + '. Si no recibimos la seña a tiempo, el turno se libera.') : '')
    : h('div', { class: 'big' }, h('div', { class: 'ico b' }, '✕'), h('h2', null, r.estado === 'vencida' ? 'La reserva venció' : 'Reserva cancelada'), h('p', { class: 'muted' }, r.estado === 'vencida' ? 'No recibimos la seña a tiempo y el turno se liberó. Podés volver a reservar.' : 'Esta reserva fue cancelada.'));
  const volver = h('button', { class: 'btn line block', style: 'margin-top:1rem', onclick: () => { history.replaceState(null, '', location.pathname + (new URLSearchParams(location.search).get('d') ? '?d=' + encodeURIComponent(new URLSearchParams(location.search).get('d')) : '')); S.fecha = ''; S.slot = null; if (S.cfg.festejos) { S.pre = null; S.asis = false; return festejos(); } calendario(); } }, 'Hacer otra reserva');
  const codigo = r.codigo ? h('div', { class: 'card codebox' }, h('span', { class: 'muted small' }, 'Tu código de reserva'), h('b', null, r.codigo), h('button', { class: 'btn soft sm', onclick: e => { const t = e.target; navigator.clipboard && navigator.clipboard.writeText(r.codigo); t.textContent = '¡Copiado!'; setTimeout(() => (t.textContent = 'Copiar'), 1500); } }, 'Copiar')) : '';
  if (!ok && !pend) return pagina(4, cab, codigo, volver);
  const invit = ok && r.codigo && !/bautism|comuni|noche/i.test(r.plan || '') ? h('a', { class: 'btn block', style: 'margin-top:1rem;text-align:center', href: '../invitacion.html?codigo=' + encodeURIComponent(r.codigo) }, '🎉 Crear la invitación del cumple') : '';   // Planeta Niños: la invitación se completa sola con el código
  const det = h('div', { class: 'card', style: 'margin-top:1rem' }, h('dl', { class: 'kv' }, fila('Reserva de', r.nombre), fila('Fecha', flarga(r.fecha)), fila('Horario', r.inicio + ' a ' + r.fin + ' hs'), ...desglose(r), fila('Cumpleañero/a', r.ninoNombre ? r.ninoNombre + (r.ninoEdad ? ' · cumple ' + r.ninoEdad + ' años' : '') : ''), fila('Invitados', r.personas || ''), fila('Detalles', r.nota),
    fila('Total', money(r.total)), r.sena > 0 ? fila('Seña', money(r.sena)) : '', r.pagado ? fila('Pagado', money(r.pagado)) : '', (pend && r.sena > 0 && !r.pagado && r.total > r.sena ? fila('Saldo después de la seña', money(r.total - r.sena), 'deb') : fila(r.saldo > 0 ? 'Saldo a pagar' : 'Saldo', money(Math.max(0, r.saldo)), r.saldo > 0 ? 'deb' : 'ok'))));
  const t = r.transferencia, aviso = wa(`Hola! Ya hice la transferencia de la seña. Reserva ${r.codigo || r.id}, a nombre de ${r.nombre}, ${flarga(r.fecha)} de ${r.inicio} a ${r.fin} hs.`);
  const ampliar = wa(`Hola! Quiero ampliar mi plan o sumar invitados. Reserva ${r.codigo || r.id}, a nombre de ${r.nombre}, ${flarga(r.fecha)} de ${r.inicio} a ${r.fin} hs.`);
  const pie = pend ? 'Cuando confirmemos el pago, esta página y tu mail van a mostrar la reserva como confirmada. Para volver a verla, entrá a «Mi reserva» y escribí tu código.' : 'El saldo se abona antes del festejo, como te indiquemos. Para cualquier cambio escribinos con tu código.';
  return pagina(4, cab, codigo, invit, pend ? (t ? h('div', { class: 'card' }, h('h3', { style: 'margin-bottom:.4rem' }, 'Transferí la seña de ' + money(t.importe)), t.alias ? copiar('Alias', t.alias) : '', t.cbu ? copiar('CBU / CVU', t.cbu) : '', t.titular ? copiar('Titular', t.titular) : '', t.banco ? h('p', { class: 'muted small' }, 'Banco o billetera: ' + t.banco) : '', t.nota ? h('p', { class: 'small' }, t.nota) : '') : h('div', { class: 'card' }, h('p', null, 'Para confirmar el turno, coordiná el pago de la seña con nosotros.'))) : '',
    pend && t ? bloqueComprobante(r) : '', det,
    pend && aviso ? h('a', { class: 'btn line block', style: 'margin-top:1rem', href: aviso, target: '_blank', rel: 'noopener' }, r.comprobante ? 'Avisar por WhatsApp' : 'Prefiero avisar por WhatsApp') : '',
    ampliar ? h('a', { class: 'btn line block', style: 'margin-top:.7rem', href: ampliar, target: '_blank', rel: 'noopener' }, 'Ampliar mi plan o sumar invitados') : '',
    h('p', { class: 'muted small', style: 'text-align:center;margin-top:.8rem' }, pie), volver);
}
iniciar().catch(e => { $('#app').replaceChildren(h('p', { style: 'text-align:center;padding:30vh 1rem' }, 'No se pudo cargar: ' + e.message)); });
