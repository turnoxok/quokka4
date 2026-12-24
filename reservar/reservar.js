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
/* Tope por meses enteros (config "mesesHastaFin"): se puede reservar hasta el último día del mes actual + N (ej. en diciembre con 5: hasta fin de mayo). */
function topeMeses(d) { const n = Number(S.cfg && S.cfg.mesesHastaFin) || 0; if (!n || !d || !d.hoy) return d; const y = +d.hoy.slice(0, 4), m = +d.hoy.slice(5, 7) - 1 + n, f = new Date(Date.UTC(y, m + 1, 0)), tope = f.toISOString().slice(0, 10); if (!d.hasta || d.hasta > tope) d.hasta = tope; if (d.dias) Object.keys(d.dias).forEach(k => { if (k > tope) d.dias[k] = []; }); return d; }
function dispMes(mes) { const c = S.cache[mes]; if (c && Date.now() - c.t < 60000) return c.p; const p = llamar('disponibilidad', { mes }).then(topeMeses); S.cache[mes] = { t: Date.now(), p }; p.catch(() => { if (S.cache[mes] && S.cache[mes].p === p) delete S.cache[mes]; }); return p; }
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
  return h('div', null, volver, h('div', { class: 'head' }, h('img', { src: (window.TEMA && TEMA.logo) || S.pub.logoUrl || 'weeb-logo.svg', alt: S.pub.nombre, onerror: ev => { if (!ev.target.dataset.f) { ev.target.dataset.f = 1; ev.target.src = 'weeb-logo.svg'; } } }), h('h1', null, S.pub.nombre), dirSalon() ? h('p', { class: 'muted small', style: 'margin:.3rem 0 0' }, dirSalon()) : ''),
    h('div', { class: 'acts' }, w ? h('a', { class: 'btn soft sm', href: w, target: '_blank', rel: 'noopener' }, 'WhatsApp') : '', S.pub.mapsUrl ? h('a', { class: 'btn soft sm', href: S.pub.mapsUrl, target: '_blank', rel: 'noopener' }, 'Cómo llegar') : '', h('button', { class: 'btn soft sm', onclick: consultar }, 'Mi reserva')));
}
const firma = () => h('div', { class: 'firma' }, 'Hecho con ', h('a', { href: 'https://www.tuweeb.com', target: '_blank', rel: 'noopener' }, 'tuweeb'));
const pasos = n => h('div', { class: 'steps', 'aria-hidden': 'true' }, [1, 2, 3, 4].map(i => h('i', { class: i <= n ? 'on' : '' })));
const setPaso = n => document.querySelectorAll('.steps i').forEach((e, i) => e.classList.toggle('on', i < n));
const pagina = (paso, ...c) => $('#app').replaceChildren(h('div', { class: 'page' }, cabecera(), pasos(paso), ...c, firma()));

async function iniciar() {
  const P = window.__pre;
  S.cfg = await (P ? P.cfg : fetch('config.json', { cache: 'no-store' }).then(r => r.json()));
  try { const pj = P && P.pub ? await P.pub : null; S.pub = pj && pj.ok ? (S.cfg.demo ? Object.assign(pj.data, S.cfg.demo) : pj.data) : await llamar('config'); if (window.TEMA && TEMA.nombre) S.pub.nombre = TEMA.nombre; } catch (e) { $('#app').replaceChildren(h('div', { style: 'text-align:center;padding:26vh 1.2rem' }, h('p', { class: 'empty' }, e.message), h('button', { class: 'btn', onclick: () => location.reload() }, 'Reintentar')), window.parent !== window ? h('button', { class: 'weeb-back', onclick: () => parent.postMessage('weeb-cerrar', location.origin) }, '← Volver al sitio') : S.cfg.volver ? h('a', { class: 'weeb-back', href: S.cfg.volver }, '← Volver al sitio') : ''); return; }
  document.title = 'Reservar · ' + S.pub.nombre;
  const ref = refDe();
  if (ref) return estado(ref);
  { const q = new URLSearchParams(location.search), pl = (S.pub.planes || []).find(p => p.id === q.get('plan')); if (pl) S.pre = { plan: pl, turno: q.get('turno') || '' }; }
  S.mes = new Date().getFullYear() + '-' + pad(new Date().getMonth() + 1);
  if (S.cfg.asistente) { S.asis = true; const q = new URLSearchParams(location.search);
    /* viene de la página de combos (?plan=…&salon=…): salón y combo ya elegidos, arranca en «Tu fiesta» */
    if (S.pre) { A.plan = S.pre.plan; const sq = q.get('salon') || ''; A.salon = (S.pub.salones || []).some(x => x.id === sq) ? sq : (A.plan.salonId || (!multiSal() && (S.pub.salones || [])[0] ? S.pub.salones[0].id : '')); S.pre = null; if (A.salon) return asisInicio(); A.plan = null; return asisSalon(); }
    if (/^\d{4}-\d{2}-\d{2}$/.test(q.get('cumple') || '')) { A.cumple = q.get('cumple'); A.nino = (q.get('nino') || '').slice(0, 60); A.edad = (q.get('edad') || '').replace(/\D/g, '').slice(0, 2); }
    if (!multiSal()) A.salon = ((S.pub.salones || [])[0] || {}).id || '';
    return multiSal() ? asisSalon() : asisCombos(); }
  calendario();
}

/* ───── 1. calendario y horarios ───── */
async function calendario() {
  pagina(1, h('h2', { class: 't' }, 'Elegí el día'), h('p', { class: 'empty' }, h('img', { class: 'tw3d', src: 'tuweeb-icono.svg', alt: 'tuweeb' })));
  let d; try { const P = window.__pre, pj = P && P.mes === S.mes && !S.usoPre && P.disp ? (S.usoPre = 1, await P.disp) : null; d = S.disp = pj && pj.ok ? pj.data : await dispMes(S.mes); } catch (e) { return pagina(1, h('div', { class: 'err' }, e.message)); }
  const [y, m] = S.mes.split('-').map(Number), n = new Date(y, m, 0).getDate(), off = (new Date(y, m - 1, 1).getDay() + 6) % 7;
  const ini = d.hoy.slice(0, 7), fin = d.hasta.slice(0, 7), cel = [...['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'].map(x => h('div', { class: 'dow' }, x)), ...Array(off).fill(0).map(() => h('div', { class: 'off' }))];
  for (let i = 1; i <= n; i++) {
    const f = `${S.mes}-${pad(i)}`, sl = (d.dias[f] || []).filter(slotVale), libres = sl.filter(s => s.estado === 'libre').length, mostrable = sl.some(s => s.estado === 'libre' || s.estado === 'ocupado');
    cel.push(h('button', { class: (libres ? 'libre' : sl.some(s => s.estado === 'ocupado') ? 'lleno' : '') + (f === S.fecha ? ' sel' : ''), disabled: !mostrable, 'aria-label': flarga(f) + (libres ? ' disponible' : ' no disponible'), onclick: () => { S.fecha = f; calendario2(); } }, i));
  }
  const cont = h('div', { id: 'horarios' }), hayLugar = Object.keys(d.dias).some(k => k.startsWith(S.mes) && d.dias[k].some(x => x.estado === 'libre' && slotVale(x))), wsp = wa(`Hola! Quiero consultar fechas para una fiesta en ${S.pub.nombre}.`);
  pagina(S.fecha && mesDe(S.fecha) === S.mes ? 2 : 1, h('h2', { class: 't' }, 'Elegí el día'), avisoPre(), h('div', { class: 'nav' }, S.mes > ini ? h('button', { class: 'mes', type: 'button', 'aria-label': 'Ir a ' + nomMes(sumMes(S.mes, -1)), onclick: () => { S.mes = sumMes(S.mes, -1); S.fecha = ''; calendario(); } }, h('span', { class: 'ar' }, '‹'), h('span', null, mesCorto(sumMes(S.mes, -1)))) : h('span'), h('h3', null, nomMes(S.mes)), S.mes < fin ? h('button', { class: 'mes', type: 'button', 'aria-label': 'Ir a ' + nomMes(sumMes(S.mes, 1)), onclick: () => { S.mes = sumMes(S.mes, 1); S.fecha = ''; calendario(); } }, h('span', null, mesCorto(sumMes(S.mes, 1))), h('span', { class: 'ar' }, '›')) : h('span')),
    h('div', { class: 'cal' }, cel), hayLugar ? h('p', { class: 'muted small', style: 'margin:.6rem 0' }, 'Los días con borde de color tienen lugar. Podés reservar hasta ' + nomMes(fin) + '.') : h('div', { class: 'card', style: 'margin:.8rem 0' }, h('b', null, 'Todavía no hay horarios disponibles en ' + nomMes(S.mes) + '.'), h('p', { class: 'muted small', style: 'margin:.3rem 0 .7rem' }, S.mes < fin ? 'Probá con el mes siguiente' + (wsp ? ' o escribinos y te ayudamos a encontrar fecha.' : '.') : 'Escribinos y te ayudamos a encontrar fecha.'), wsp ? h('a', { class: 'btn soft sm', href: wsp, target: '_blank', rel: 'noopener' }, 'Escribinos por WhatsApp') : ''), cont);
  if (S.mes < fin) dispMes(sumMes(S.mes, 1)).catch(() => {}); if (S.mes > ini) dispMes(sumMes(S.mes, -1)).catch(() => {});
  if (S.fecha && mesDe(S.fecha) === S.mes) horarios();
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
const enSusHorarios = (p, s) => !S.cfg.soloSusHorarios || !p.precios || !Object.keys(p.precios).length || !s || p.precios[s.turnoId] != null;
const planesDeSlot = s => { const base = planesDe(s && s.salonId).filter(p => enSusHorarios(p, s)); return (S.cfg.tipos || []).length ? base.filter(p => { const t = tipoDe(p.nombre); return t === tipoDe(s && s.etiqueta) || !!((S.cfg.tipos || []).find(x => x.clave === t) || {}).todos; }) : base; };
/* Combo elegido en la página de planes (?plan=…&turno=…): el calendario marca solo los días y horarios de ese combo y el combo ya viene elegido. */
const slotVale = s => !S.pre || ((!S.pre.turno || s.turnoId === S.pre.turno) && planesDeSlot(s).some(p => p.id === S.pre.plan.id));
const soltarPre = () => { S.pre = null; try { history.replaceState(null, '', location.pathname + (new URLSearchParams(location.search).get('d') ? '?d=' + encodeURIComponent(new URLSearchParams(location.search).get('d')) : '')); } catch (e) {} };
function avisoPre() {
  if (!S.pre) return '';
  const p = S.pre.plan, t = (S.pub.turnos || []).find(x => x.id === S.pre.turno);
  return h('div', { class: 'precombo' }, h('span', { class: 'muted small', style: 'font-weight:600' }, 'Tu combo'), h('b', null, p.nombre.replace(/\s·\s(Mediodía|Tarde|Finde)\b/i, '') + (t ? ' · ' + money(valePlan(p, t.id).precio) : '')), t ? h('span', { class: 'muted small' }, `${franja(t)} · Te marcamos solo los días que se puede`) : '', h('button', { type: 'button', class: 'link', onclick: () => { soltarPre(); calendario(); } }, 'Ver otros combos'));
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
const A = { salon: '', cumple: '', nino: '', edad: '', ninos: 25, adultos: 20, ini: '', slot: null, fecha: '', plan: null, adic: [], hora: '' };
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
const opciones = s => planesDeSlot(s).map(p => valePlan(p, s.turnoId));
const desde = s => { const o = opciones(s), f = o.filter(entra); if (!o.length) return Number(s.precio) || 0; return Math.min(...(f.length ? f : o).map(p => p.precio)); };
const adicionales = () => (S.pub.contenido || []).filter(c => c.seccion === 'adicionales').map(c => { const m = /^(.*?)\s*[·:-]\s*\$\s?([\d.]+)\s*$/.exec(c.titulo || ''); return m ? { nombre: m[1].trim(), precio: Number(m[2].replace(/\./g, '')) } : null; }).filter(Boolean);
const regaloDe = p => { const m = /¡Regalo:\s*([^!]+)!/.exec(p.descripcion || ''); return m ? m[1].trim() : ''; };
const totalAdic = () => A.adic.reduce((t, a) => t + a.precio, 0);
const barra = n => { const L = ['Combo', 'Tu fiesta', 'Día', 'Horario', 'Resumen']; if (multiSal()) { L.unshift('Salón'); n++; } return h('div', { class: 'asteps' + (multiSal() ? ' a7' : ''), 'aria-hidden': 'true' }, L.map((t, i) => h('span', { class: i < n ? 'on' : '' }, t))); };
/* ───── Varios salones del mismo dueño: lo primero es elegir el salón (cada uno con su color); después el asistente muestra solo los horarios y combos de ese salón ───── */
/* Quokka: dirección según el salón (Park en Río Negro 1145) */
function dirSalon() { const sid = (typeof A !== 'undefined' && (A.salon || (A.slot && A.slot.salonId))) || (S.slot && S.slot.salonId) || ''; const sa = (S.pub.salones || []).find(x => x.id === sid); if (sa) return /park/i.test(sa.nombre) ? 'Río Negro 1145 - Neuquén' : 'Aguado 2280 - Neuquén'; return (S.pub.salones || []).length > 1 ? 'Aguado 2280 y Río Negro 1145 - Neuquén' : S.pub.direccion; }
const multiSal = () => (S.pub.salones || []).length > 1;
const salonNom = id => ((S.pub.salones || []).find(x => x.id === id) || {}).nombre || '';
const okSal = s => !A.salon || !s || s.salonId === A.salon;
/* etiqueta NUEVO de Quokka Park; «Abre el 12 de febrero» se ve hasta esa fecha */
const NUEVO_PARK = n => /park/i.test(n || '') ? h('span', { class: 'nuevo' }, 'NUEVO' + (new Date().toISOString().slice(0, 10) < '2027-02-12' ? ' · Abre el 12 de febrero' : '')) : '';
const SAL_IMG = [[/original/i, '../assets/marca/boton-original.webp', '#ffffff'], [/selva/i, '../assets/marca/boton-selva.webp', '#ffffff'], [/park/i, '../assets/marca/boton-park2.webp', '#78a3cf']];
function asisSalon() {
  const card = x => { const c = colorDe(x.id) || 'var(--ac)', im = SAL_IMG.find(z => z[0].test(x.nombre || ''));
    return h('button', { type: 'button', class: 'salon' + (A.salon === x.id ? ' sel' : ''), style: '--sc:' + c, onclick: () => { if (A.salon !== x.id) { A.salon = x.id; A.ini = ''; A.fecha = ''; A.slot = null; A.plan = null; } asisCombos(); } },
      im ? h('span', { class: 'si', style: 'background:' + im[2] }, h('img', { src: im[1], alt: '' })) : '',
      h('b', null, x.nombre), NUEVO_PARK(x.nombre)); };
  asPagina(0, h('h2', { class: 'asT' }, '¿En qué salón festejás?'), h('p', { class: 'muted' }, 'Elegí el salón y te mostramos sus combos, días y horarios.'), h('div', { class: 'salones' }, (S.pub.salones || []).map(card)));
}
const asPagina = (n, ...c) => $('#app').replaceChildren(h('div', { class: 'page asis' }, cabecera(), barra(n), ...c, firma()));
const atrasBtn = (txt, fn) => h('button', { type: 'button', class: 'atras', onclick: fn }, h('span', { class: 'ar' }, '‹'), txt);

/* precio del combo elegido en un horario (null si ese combo no va en ese horario) */
const precioSlot = s => { if (!A.plan || !s) return null; const p = planesDeSlot(s).find(x => x.id === A.plan.id); return p ? valePlan(p, s.turnoId).precio : null; };
const salonTxt = () => multiSal() && A.salon ? salonNom(A.salon) + ' · ' : '';
const elegido = () => A.plan ? h('div', { class: 'precombo' }, h('span', { class: 'muted small', style: 'font-weight:600' }, 'Tu combo' + (multiSal() && A.salon ? ' · ' + salonNom(A.salon) : '')), h('b', null, nomPlan(A.plan)), h('button', { type: 'button', class: 'link', onclick: () => asisCombos() }, 'Cambiar combo')) : '';

/* 2. Combo: los del salón, con su descripción y desde cuánto sale */
function asisCombos() {
  const sh = (S.pub.turnos || []).filter(t => !A.salon || t.salonId === A.salon);
  const desdeP = p => { const v = sh.map(t => valePlan(p, t.id).precio).filter(n => n > 0); return v.length ? Math.min(...v) : p.precio; };
  const o = planesDe(A.salon).slice().sort((a, b) => desdeP(a) - desdeP(b)), ad = adicionales();
  const regaloTiene = (p, a) => { const r = regaloDe(p).toLowerCase(); return !!r && r.includes(a.nombre.toLowerCase()); };
  const go = h('button', { class: 'btn block', disabled: !A.plan, onclick: () => { if (A.plan) asisInicio(); } }, 'Seguir');
  const plan = p => { const r = regaloDe(p), nor = /Precio normal (\$[\d.]*\d)/.exec(p.descripcion || ''), sel = A.plan && A.plan.id === p.id;
    return h('label', { class: 'cmb cmbd' + (sel ? ' on' : '') },
      h('input', { type: 'radio', name: 'combo', value: p.id, checked: sel, onchange: () => { A.plan = p; A.adic = A.adic.filter(a => !regaloTiene(p, a)); asisCombos(); } }),
      h('div', null, h('b', null, nomPlan(p)), (p.ninos > 0 || p.adultos > 0) && !/niñ/i.test(p.descripcion || '') ? h('span', { class: 'mn' }, [p.ninos > 0 && p.ninos + ' niños', p.adultos > 0 && p.adultos + ' adultos'].filter(Boolean).join(' + ')) : '',
        p.descripcion ? h('span', { class: 'muted small ds' }, p.descripcion) : '', r ? h('span', { class: 'rg' }, '🎁 Regalo: ' + r) : ''),
      h('div', { class: 'p' }, h('small', null, 'desde'), nor ? h('s', null, nor[1]) : '', money(desdeP(p))));
  };
  const chip = a => { const reg = A.plan && regaloTiene(A.plan, a), on = A.adic.some(x => x.nombre === a.nombre);
    return h('button', { type: 'button', class: 'adc', 'aria-pressed': on ? 'true' : 'false', disabled: reg, onclick: () => { A.adic = on ? A.adic.filter(x => x.nombre !== a.nombre) : [...A.adic, a]; asisCombos(); } },
      h('b', null, a.nombre), h('small', null, reg ? '🎁 De regalo' : (on ? '✓ ' : '+ ') + money(a.precio))); };
  asPagina(1, multiSal() ? atrasBtn('Cambiar el salón', asisSalon) : '', multiSal() && A.salon ? h('span', { class: 'salchip', style: '--sc:' + (colorDe(A.salon) || 'var(--ac)') }, salonNom(A.salon)) : '',
    h('h2', { class: 'asT' }, 'Elegí tu combo'), h('p', { class: 'muted small' }, 'El precio depende del día y el horario: en el próximo paso lo ves día por día.'),
    o.length ? h('div', { class: 'cmbs' }, o.map(plan)) : h('p', { class: 'muted' }, 'Todavía no hay combos cargados para este salón. Escribinos por WhatsApp.'),
    ad.length ? [h('h3', { class: 'sub' }, 'Sumá experiencias'), h('div', { class: 'adcs' }, ad.map(chip))] : '', go);
}

/* 3. Tu fiesta: cuándo es el cumple, nombre y edad */
function asisInicio() {
  const hoy = isoDe(new Date());
  const f = h('form', { onsubmit: ev => { ev.preventDefault(); const x = Object.fromEntries(new FormData(f)); A.cumple = x.cumple; A.nino = String(x.nino || '').trim(); A.edad = x.edad; A.ini = ''; asisDias(); } },
    h('label', { class: 'field' }, h('span', null, '¿Cuándo es el cumple?'), h('input', { name: 'cumple', type: 'date', required: true, min: hoy, value: A.cumple || '' })),
    h('div', { class: 'grid2' },
      h('label', { class: 'field' }, h('span', null, 'Nombre del cumpleañero/a'), h('input', { name: 'nino', required: true, maxlength: '60', autocomplete: 'off', value: A.nino })),
      h('label', { class: 'field' }, h('span', null, '¿Cuántos años cumple?'), h('input', { name: 'edad', type: 'number', required: true, min: '1', max: '18', inputmode: 'numeric', value: A.edad }))),
    h('button', { class: 'btn block' }, 'Ver días y precios'));
  asPagina(2, atrasBtn('Cambiar el combo', asisCombos), elegido(), h('h2', { class: 'asT' }, '¡Armemos la fiesta!'), h('p', { class: 'muted' }, 'Contanos del cumple y te mostramos los días y horarios con lugar.'), f);
}

/* 4. Día: 7 días desde el cumple, con el precio del combo elegido */
async function asisDias() {
  asPagina(3, h('p', { class: 'empty' }, h('img', { class: 'tw3d', src: 'tuweeb-icono.svg', alt: '' })));
  const hoy = isoDe(new Date());
  if (!A.ini) A.ini = A.cumple && A.cumple > hoy ? A.cumple : hoy;
  const dias = [0, 1, 2, 3, 4, 5, 6].map(i => masDias(A.ini, i)), meses = [...new Set(dias.map(mesDe))];
  let D = {}, lim = '';
  try { const r = await Promise.all(meses.map(m => dispMes(m))); r.forEach(x => { Object.keys(x.dias).forEach(k => { D[k] = (x.dias[k] || []).filter(okSal); }); lim = x.hasta; }); } catch (e) { return asPagina(3, h('div', { class: 'err' }, e.message), h('button', { class: 'btn', onclick: () => asisDias() }, 'Reintentar')); }
  S.disp = { dias: D };
  const info = dias.map(f => { const sl = D[f] || [], lib = sl.filter(s => s.estado === 'libre' && precioSlot(s) != null); return { f, sl, lib, p: lib.length ? Math.min(...lib.map(precioSlot)) : null }; });
  const ps = info.filter(x => x.p != null).map(x => x.p), min = ps.length ? Math.min(...ps) : null;
  const card = x => { const c = corto(x.f), barato = x.p != null && x.p === min && ps.some(v => v > min);
    return h('button', { type: 'button', class: 'dia' + (x.lib.length ? '' : ' no') + (barato ? ' barato' : ''), disabled: !x.lib.length, onclick: () => { A.fecha = x.f; asisHorarios(); } },
      h('div', { class: 'dd' }, h('small', null, c.dia), h('b', null, c.num), h('small', null, c.mes)),
      h('div', { class: 'di' }, x.f === A.cumple ? h('span', { class: 'cum' }, '🎂 Día del cumple') : '', barato ? h('span', { class: 'tg' }, 'Más económico') : '',
        h('div', { class: 'tur' }, x.sl.length ? x.sl.map(s => h('i', { class: s.estado === 'libre' && precioSlot(s) != null ? 'ok' : 'x' }, (t => t.charAt(0).toUpperCase() + t.slice(1))((s.etiqueta || '').replace(/^(lunes|martes|miércoles|jueves|viernes|sábado|domingo)\s*/i, '') || s.inicio))) : h('i', { class: 'x' }, 'Cerrado'))),
      h('div', { class: 'dp' }, x.p != null ? [h('small', null, 'desde'), h('b', null, money(x.p))] : h('small', null, 'Sin lugar')));
  };
  const prev = A.ini > hoy, next = !lim || masDias(A.ini, 7) <= lim;
  asPagina(3, atrasBtn('Cambiar el cumple', asisInicio), elegido(), h('h2', { class: 'asT' }, 'Elegí el día'),
    h('p', { class: 'muted small' }, 'Precio de tu combo en cada día · En verde agua, los días más económicos'),
    h('div', { class: 'dias' }, info.map(card)),
    h('div', { class: 'semnav' }, prev ? h('button', { type: 'button', class: 'btn line', onclick: () => { const p = masDias(A.ini, -7); A.ini = p < hoy ? hoy : p; asisDias(); } }, '‹ 7 días antes') : h('span'), next ? h('button', { type: 'button', class: 'btn line', onclick: () => { A.ini = masDias(A.ini, 7); asisDias(); } }, '7 días después ›') : ''));
  if (next) dispMes(mesDe(masDias(A.ini, 13))).catch(() => {});
}

/* 5. Horario: los del salón ese día, con el precio del combo; al elegir pasa al resumen */
function aResumen(s) { S.slot = s; S.fecha = A.fecha; S.pre = { plan: A.plan, turno: s.turnoId }; S.plan = null; formulario(); }
function asisHorarios() {
  const sl = (S.disp.dias[A.fecha]) || [], ps = sl.filter(s => s.estado === 'libre').map(precioSlot).filter(v => v != null), min = ps.length ? Math.min(...ps) : null;
  asPagina(4, atrasBtn('Cambiar el día', asisDias), elegido(), h('h2', { class: 'asT' }, 'Elegí el horario'), h('p', { class: 'muted small' }, salonTxt() + flarga(A.fecha)),
    h('div', { class: 'slots' }, sl.map(s => { const p = precioSlot(s), libre = s.estado === 'libre' && p != null, barato = libre && p === min && ps.some(v => v > min);
      const ini = inicios(s), sel = A.slot && A.slot.turnoId === s.turnoId;
      const btn = h('button', { type: 'button', class: 'slot' + (barato ? ' barato' : '') + (libre ? '' : ' off') + (sel ? ' sel' : ''), disabled: !libre, onclick: () => { A.slot = s; A.hora = ''; if (ini.length) return asisHorarios(); aResumen(s); } },
        h('div', null, h('b', null, s.etiqueta || `${s.inicio} a ${s.fin} hs`), (s.etiqueta || ini.length) ? h('span', { class: 'muted small' }, franja(s)) : '', barato ? h('span', { class: 'tg' }, 'Más económico') : ''),
        h('div', { class: 'p' }, libre ? money(p) : h('span', { class: 'muted small' }, s.estado === 'libre' ? 'Sin este combo' : 'Ocupado')));
      return sel && ini.length ? h('div', { class: 'horas' }, btn, h('p', { class: 'muted small' }, '¿A qué hora empieza la fiesta?'), h('div', { class: 'hrs' }, ini.map(x => h('button', { type: 'button', class: 'hr', onclick: () => { A.hora = x; aResumen(s); } }, x))), h('p', { class: 'muted small' }, `Dura ${Math.round(S.cfg.horaFlexible.duracion / 60)} horas` + (S.cfg.horaFlexible.decorar ? ` y tenés ${S.cfg.horaFlexible.decorar} minutos antes para decorar.` : '.'))) : btn;
    })));
}

/* ───── 2. datos y confirmación ───── */
const senaDe = (p, pr) => p.senaTipo === 'pct' ? Math.round(pr * Math.min(100, Math.max(0, p.senaValor)) / 100) : p.senaTipo === 'monto' ? Math.min(pr, p.senaValor) : 0;
const extrasMonto = () => { const q = n => Math.max(0, Math.min(200, Math.round(Number((document.querySelector('[name=' + n + ']') || {}).value) || 0))); return (q('ninosExtra') + q('adultosExtra')) * (Number(S.pub.extraPrecio) || 0); };
function formulario(error) {
  const s = S.slot, metodos = [S.pub.pagoTransferencia && ['transferencia', 'Transferencia bancaria', 'Te pasamos los datos y la reserva queda guardada para vos.'], S.pub.pagoMercadoPago && ['mercadopago', 'Mercado Pago', 'Pagás online con tarjeta o saldo.']].filter(Boolean);
  const tp = (S.cfg.tipos || []).find(x => x.clave === tipoDe(s && s.etiqueta)) || {};   // tipo de evento del horario (ej. noche: sin datos del cumpleañero ni invitados extra)
  const pre = S.pre && planesDeSlot(s).find(p => p.id === S.pre.plan.id), planes = planesDeSlot(s).filter(p => !pre || p.id === pre.id).map(p => valePlan(p, s.turnoId)), tieneP = planes.length > 0, fijo = planes.some(p => p.ninos > 0 || p.adultos > 0), cur = () => tieneP ? (S.plan || null) : s;
  if (pre) S.plan = planes[0];
  const incluyeEl = h('div', { class: 'incluye', hidden: true }), totEl = h('div', null), payBox = h('div', { class: 'pay' }), goBtn = h('button', { class: 'btn block', id: 'go' }, 'Confirmar reserva');
  const modoBox = h('div', { class: 'pay', hidden: true }, h('span', { class: 'muted small', style: 'font-weight:600' }, 'Cómo querés reservar'),
    h('label', null, h('input', { type: 'radio', name: 'modo', value: 'sena', checked: !S.pagoTotal, onchange: () => { S.pagoTotal = false; act(); } }), h('div', null, h('b', { class: 'm-sena' }))),
    h('label', { class: 'm-totl' }, h('input', { type: 'radio', name: 'modo', value: 'total', checked: !!S.pagoTotal, onchange: () => { S.pagoTotal = true; S.tarjeta = null; act(); } }), h('div', null, h('b', { class: 'm-total' }), h('div', { class: 'small', style: 'color:#c0392b;font-weight:600;margin-top:.15rem' }, 'Solo pagando en efectivo en el salón. Por transferencia no hay descuento.'))),
    /* tarjeta de crédito en cuotas sin interés (paga el total, sin seña): se reserva y se manda todo por WhatsApp para que le pasen el link de pago */
    (S.cfg.tarjetas || []).map(tj => h('label', { class: 'm-tj' }, h('input', { type: 'radio', name: 'modo', value: 'tj-' + tj.clave, checked: !!(S.tarjeta && S.tarjeta.clave === tj.clave), onchange: () => { S.pagoTotal = false; S.tarjeta = tj; act(); } }), h('div', null, h('b', { class: 'm-tjt', 'data-c': tj.clave }), h('div', { class: 'muted small' }, 'Pagás el total con tarjeta de crédito. Te mandamos el link de pago por WhatsApp.')))));
  modoBox.querySelectorAll('input[name=modo]').forEach(i => i.addEventListener('change', () => { if (i.value === 'sena') S.tarjeta = null; }));
  const act = () => {
    const c00 = cur(), ex = extrasMonto(), c0 = c00 && ex > 0 ? { ...c00, precio: c00.precio + ex, sena: senaDe(c00, c00.precio + ex) } : c00, dsc = Number(S.plan && S.plan.descTotal) || 0, conDesc = !!(c0 && tieneP && dsc > 0), tot = conDesc && S.pagoTotal ? Math.round(c0.precio * (100 - dsc) / 100) : null;
    const tj = S.tarjeta && c0 ? S.tarjeta : null;
    const c = tot != null ? { ...c0, precio: tot, sena: tot } : tj ? { ...c0, sena: 0 } : c0;
    incluyeEl.textContent = S.plan && (S.plan.ninos > 0 || S.plan.adultos > 0) ? 'Incluye ' + [S.plan.ninos > 0 && S.plan.ninos + ' niños', S.plan.adultos > 0 && S.plan.adultos + ' adultos'].filter(Boolean).join(' y ') : ''; incluyeEl.hidden = !incluyeEl.textContent;
    const hayTj = !!(c0 && (S.cfg.tarjetas || []).length);
    modoBox.hidden = !conDesc && !hayTj; modoBox.querySelector('.m-totl').hidden = !conDesc;
    if (c0) modoBox.querySelectorAll('.m-tjt').forEach(b => { const t = (S.cfg.tarjetas || []).find(x => x.clave === b.dataset.c); b.textContent = t.nombre + ': ' + t.cuotas + ' cuotas sin interés de ' + money(Math.ceil(c0.precio / t.cuotas)); });
    if (!conDesc && S.pagoTotal) S.pagoTotal = false;
    if (!S.pagoTotal && !S.tarjeta) { const r0 = modoBox.querySelector('input[value=sena]'); if (r0) r0.checked = true; }
    if (conDesc) { modoBox.querySelector('.m-sena').textContent = 'Reservar con seña de ' + money(c0.sena); modoBox.querySelector('.m-total').textContent = 'Pago total en efectivo: ' + money(Math.round(c0.precio * (100 - dsc) / 100)) + ' (' + dsc + '% OFF)'; }
    totEl.textContent = c ? (tj ? 'Total ' + money(c.precio) + ' · ' + tj.cuotas + ' cuotas sin interés de ' + money(Math.ceil(c.precio / tj.cuotas)) + ' con ' + tj.nombre : tot != null ? 'Total ' + money(c.precio) + ' · ' + dsc + '% OFF por pago total en efectivo (antes ' + money(c0.precio) + ')' : 'Total ' + money(c.precio) + (c.sena > 0 ? ' · Seña ' + money(c.sena) : ' · Sin seña')) : 'Elegí un plan para ver el precio'; if (c && ex > 0) totEl.textContent += ' · incluye ' + money(ex) + ' de invitados extra';
    const sn = c ? c.sena : 0; payBox.hidden = !(sn > 0 && metodos.length); payBox.querySelector('.lbl').textContent = (tot != null ? 'Cómo querés pagar los ' : 'Cómo querés pagar la seña de ') + money(sn);
    goBtn.textContent = !c ? 'Elegí un plan' : tj ? 'Reservar' : sn > 0 ? (tot != null ? 'Reservar y pagar todo' : 'Reservar y pagar la seña') : 'Confirmar reserva';
  };
  payBox.append(h('span', { class: 'muted small lbl', style: 'font-weight:600' }), ...metodos.map(([v, t, d], i) => h('label', null, h('input', { type: 'radio', name: 'metodo', value: v, checked: i === 0 }), h('div', null, h('b', null, t), h('div', { class: 'muted small' }, d)))));
  const planBox = tieneP ? h('div', { class: 'pay', id: 'planes' }, h('span', { class: 'muted small', style: 'font-weight:600' }, pre ? 'Tu combo' : 'Elegí tu plan'), planes.map(p => h('label', null, h('input', { type: 'radio', name: 'plan', value: p.id, checked: S.plan && S.plan.id === p.id, onchange: () => { S.plan = p; act(); } }), h('div', null, h('b', null, p.nombre + ' · ' + money(p.precio)), p.descripcion ? h('div', { class: 'muted small' }, p.descripcion) : ''))), pre ? h('button', { type: 'button', class: 'link', onclick: () => { if (S.asis) { S.pre = null; return asisCombos(); } soltarPre(); S.plan = null; formulario(); } }, S.asis ? 'Cambiar combo' : 'Ver otros combos de este horario') : '') : '';
  const f = h('form', { onsubmit: ev => { ev.preventDefault(); if (tieneP && !S.plan) { const pb = $('#planes'); pb.classList.add('shake'); pb.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; } enviar(f); } },
    planBox, modoBox,
    inicios(s).length ? h('label', { class: 'field' }, h('span', null, 'Hora de inicio de la fiesta'), h('select', { name: 'horaInicio', required: true, value: S.asis ? A.hora : '' }, h('option', { value: '' }, 'Elegí la hora'), inicios(s).map(x => h('option', { value: x }, x + ' hs')))) : '',
    h('label', { class: 'field' }, h('span', null, 'Tu nombre'), h('input', { name: 'nombre', required: true, autocomplete: 'name', maxlength: '80' })),
    h('label', { class: 'field' }, h('span', null, 'Teléfono / WhatsApp'), h('input', { name: 'telefono', type: 'tel', required: true, autocomplete: 'tel', maxlength: '30' })),
    h('label', { class: 'field' }, h('span', null, 'Mail (para mandarte la confirmación)'), h('input', { name: 'email', type: 'email', autocomplete: 'email', maxlength: '120' })),
    S.pub.pedirNino && !tp.sinNino ? h('div', { class: 'grid2' }, h('label', { class: 'field' }, h('span', null, 'Nombre del niño/a'), h('input', { name: 'ninoNombre', required: true, maxlength: '60', autocomplete: 'off', value: S.asis ? A.nino : undefined })), h('label', { class: 'field' }, h('span', null, 'Edad que cumple'), h('input', { name: 'ninoEdad', type: 'number', required: true, min: '1', max: '18', inputmode: 'numeric', value: S.asis ? A.edad : undefined }))) : '',
    fijo ? incluyeEl : h('div', { class: 'grid2' }, h('label', { class: 'field' }, h('span', null, 'Cantidad de invitados'), h('input', { name: 'personas', type: 'number', min: '1', max: '500', inputmode: 'numeric' })), ''),
    fijo ? '' : incluyeEl,
    Number(S.pub.extraPrecio) > 0 && !tp.sinExtras ? h('div', { class: 'extras' }, h('span', { class: 'muted small', style: 'font-weight:600' }, 'Invitados extra (opcional) · ' + money(S.pub.extraPrecio) + ' cada uno'), h('div', { class: 'grid2' },
      h('label', { class: 'field' }, h('span', null, 'Niños extra'), h('input', { name: 'ninosExtra', type: 'number', min: '0', max: '200', value: '0', inputmode: 'numeric', oninput: () => act() })),
      h('label', { class: 'field' }, h('span', null, 'Adultos extra'), h('input', { name: 'adultosExtra', type: 'number', min: '0', max: '200', value: '0', inputmode: 'numeric', oninput: () => act() })))) : '',
    h('label', { class: 'field' }, h('span', null, 'Comentarios (opcional)'), h('textarea', { name: 'nota', rows: 2, maxlength: '400', placeholder: S.pub.notaEjemplo ? 'Ej: ' + S.pub.notaEjemplo : '' })),
    payBox,
    h('div', { class: 'hp', 'aria-hidden': 'true' }, h('input', { name: 'xr_cmp', type: 'text', tabindex: '-1', autocomplete: 'off', readonly: 'readonly', 'data-lpignore': 'true', 'data-1p-ignore': 'true' })),
    error ? h('div', { class: 'err' }, error) : '', goBtn,
    h('button', { type: 'button', class: 'btn line block', style: 'margin-top:.6rem', onclick: () => S.asis ? asisHorarios() : calendario() }, 'Volver'));
  const resumen = h('div', { class: 'resumen' }, h('b', null, flarga(S.fecha)), (multiSal() && s && s.salonId ? salonNom(s.salonId) + ' · ' : '') + (S.asis && A.hora ? fiestaTxt(A.hora) : franja(s)) + (s.etiqueta ? ' · ' + s.etiqueta : ''), totEl);
  const adRes = S.asis && A.adic.length ? h('div', { class: 'resumen adres' }, h('b', null, 'Adicionales'), A.adic.map(a => h('div', null, a.nombre + ' · ' + money(a.precio))), h('div', { class: 'muted small' }, 'Total con adicionales ' + money((S.plan ? S.plan.precio : 0) + totalAdic()) + '. Quedan anotados en tu reserva.')) : '';
  if (S.asis) asPagina(5, atrasBtn('Cambiar el horario', asisHorarios), h('h2', { class: 'asT' }, 'Resumen de tu reserva'), A.nino ? h('p', { class: 'muted' }, `Cumple de ${A.nino}${A.edad ? ' · ' + A.edad + ' años' : ''}`) : '', resumen, adRes, f);
  else pagina(3, h('button', { type: 'button', class: 'atras', onclick: () => calendario() }, h('span', { class: 'ar' }, '‹'), 'Cambiar día u horario'), h('h2', { class: 't' }, 'Tus datos'), resumen, f);
  act();
  window.scrollTo(0, 0);
}
async function enviar(f) {
  const b = $('#go'), x = Object.fromEntries(new FormData(f)); { const hp = String(x.xr_cmp || '').trim().toLowerCase(); if (hp && Object.keys(x).some((k) => k !== 'xr_cmp' && String(x[k] || '').trim().toLowerCase() === hp)) x.xr_cmp = ''; } b.disabled = true; b.textContent = 'Reservando…';
  try {
    const r = await llamar('reservar', { turnoId: S.slot.turnoId, fecha: S.fecha, nombre: x.nombre, telefono: x.telefono, email: x.email, personas: x.personas, nota: [S.tarjeta ? `Pago con tarjeta: ${S.tarjeta.nombre} en ${S.tarjeta.cuotas} cuotas sin interés.` : '', x.horaInicio ? `Hora de inicio: ${x.horaInicio} (${fiestaTxt(x.horaInicio)}).` : '', S.asis ? [A.adic.length ? 'Adicionales: ' + A.adic.map(a => a.nombre + ' (' + money(a.precio) + ')').join(', ') + '.' : ''].filter(Boolean).join(' ') : '', x.nota || ''].filter(Boolean).join(' ').slice(0, 400), ninoNombre: x.ninoNombre || (S.asis ? A.nino : undefined), ninoEdad: x.ninoEdad || (S.asis ? A.edad : undefined), sinNino: !x.ninoNombre && !x.ninoEdad && !!((S.cfg.tipos || []).find(t => t.clave === tipoDe(S.slot && S.slot.etiqueta)) || {}).sinNino, ninosExtra: x.ninosExtra, adultosExtra: x.adultosExtra, metodo: x.metodo || 'transferencia', planId: S.plan ? S.plan.id : undefined, pagoTotal: S.plan && S.pagoTotal && !S.tarjeta && Number(S.plan.descTotal) > 0 ? true : undefined, web: x.xr_cmp }, true);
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
  pagina(4, h('h2', { class: 't' }, 'Consultá tu reserva'), f, h('button', { class: 'btn line block', style: 'margin-top:1rem', onclick: () => { S.fecha = ''; S.slot = null; calendario(); } }, 'Volver al calendario'));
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
  const volver = h('button', { class: 'btn line block', style: 'margin-top:1rem', onclick: () => { history.replaceState(null, '', location.pathname + (new URLSearchParams(location.search).get('d') ? '?d=' + encodeURIComponent(new URLSearchParams(location.search).get('d')) : '')); S.fecha = ''; S.slot = null; calendario(); } }, 'Hacer otra reserva');
  const codigo = r.codigo ? h('div', { class: 'card codebox' }, h('span', { class: 'muted small' }, 'Tu código de reserva'), h('b', null, r.codigo), h('button', { class: 'btn soft sm', onclick: e => { const t = e.target; navigator.clipboard && navigator.clipboard.writeText(r.codigo); t.textContent = '¡Copiado!'; setTimeout(() => (t.textContent = 'Copiar'), 1500); } }, 'Copiar'), h('p', { class: 'muted small', style: 'margin:.4rem 0 0' }, 'Te mandamos un mail con tu reserva. Si no lo ves, revisá la carpeta de spam o correo no deseado.')) : '';
  if (!ok && !pend) return pagina(4, cab, codigo, volver);
  const tjm = pend && /Pago con tarjeta: ([^.]+?) en (\d+) cuotas sin interés\./.exec(r.nota || '');
  if (tjm) {
    const cuo = Number(tjm[2]), sal = (S.pub.salones || []).find(x => x.id === r.salonId);
    const msg = [`Hola! Hice una reserva y quiero pagarla con ${tjm[1]} en ${cuo} cuotas sin interés. ¿Me pasan el link de pago?`, '',
      `Reserva: ${r.codigo || r.id}`, `A nombre de: ${r.nombre}` + (r.telefono ? ` (${r.telefono})` : ''), sal ? `Salón: ${sal.nombre}` : '', `Fecha: ${flarga(r.fecha)}, de ${r.inicio} a ${r.fin} hs`,
      r.plan ? `Combo: ${r.plan}` : '', r.ninoNombre ? `Cumpleañero/a: ${r.ninoNombre}` + (r.ninoEdad ? `, cumple ${r.ninoEdad}` : '') : '', (Number(r.ninosExtra) || Number(r.adultosExtra)) ? `Invitados extra: ${Number(r.ninosExtra) || 0} niños y ${Number(r.adultosExtra) || 0} adultos` : '',
      `Total: ${money(r.total)} en ${cuo} cuotas sin interés de ${money(Math.ceil(r.total / cuo))}`, `Tarjeta: ${tjm[1]}`].filter(x => x !== '').join('\n');
    const link = wa(msg);
    return pagina(4, h('div', { class: 'big' }, h('div', { class: 'ico w' }, '💳'), h('h2', null, nueva ? '¡Reserva hecha!' : 'Reserva con tarjeta'), h('p', null, fh)),
      h('div', { class: 'card tjcard' }, h('p', null, h('b', null, 'Último paso: '), `mandanos la reserva por WhatsApp y te pasamos el link de pago con tu ${tjm[1]} en ${cuo} cuotas sin interés de ${money(Math.ceil(r.total / cuo))}.`),
        link ? h('a', { class: 'btn block wa', href: link, target: '_blank', rel: 'noopener' }, 'Enviar por WhatsApp') : '',
        h('p', { class: 'muted small', style: 'margin-top:.6rem' }, vence ? 'Te guardamos la fecha hasta el ' + vence.replace(/\.$/, '') + '.' : 'Te guardamos la fecha mientras coordinamos el pago.')),
      codigo, volver);
  }
  if (pend && /· pago total/i.test(r.plan || '')) {   // pago total con descuento = solo efectivo (no transferencia)
    const salE = (S.pub.salones || []).find(x => x.id === r.salonId), dirE = salE && /park/i.test(salE.nombre) ? 'Río Negro 1145 - Neuquén' : 'Aguado 2280 - Neuquén';
    const linkE = wa(`Hola! Hice la reserva ${r.codigo || r.id} a nombre de ${r.nombre} (${flarga(r.fecha)}, ${r.inicio} a ${r.fin} hs) con pago total en efectivo de ${money(r.total)}. ¿Cuándo me acerco a pagar?`);
    const detE = h('div', { class: 'card', style: 'margin-top:1rem' }, h('dl', { class: 'kv' }, fila('Reserva de', r.nombre), fila('Fecha', flarga(r.fecha)), fila('Horario', r.inicio + ' a ' + r.fin + ' hs'), ...desglose(r), fila('Cumpleañero/a', r.ninoNombre ? r.ninoNombre + (r.ninoEdad ? ' · cumple ' + r.ninoEdad + ' años' : '') : ''), fila('Total en efectivo', money(r.total))));
    return pagina(4, cab, codigo, h('div', { class: 'card' }, h('h3', { style: 'margin-bottom:.4rem' }, '💵 Pagás ' + money(r.total) + ' en efectivo'),
        h('p', null, 'Acercate al salón (' + dirE + ')' + (vence ? ' antes del ' + vence.replace(/\.$/, '') : '') + ' y abonás el total en efectivo.'),
        h('p', { class: 'small', style: 'color:#c0392b;font-weight:600' }, 'El descuento es solo en efectivo: no transfieras este monto. Si preferís transferir, escribinos y te pasamos el total sin descuento.'),
        linkE ? h('a', { class: 'btn block wa', style: 'margin-top:.6rem', href: linkE, target: '_blank', rel: 'noopener' }, 'Coordinar el pago por WhatsApp') : ''),
      detE, volver);
  }
  const det = h('div', { class: 'card', style: 'margin-top:1rem' }, h('dl', { class: 'kv' }, fila('Reserva de', r.nombre), fila('Fecha', flarga(r.fecha)), fila('Horario', r.inicio + ' a ' + r.fin + ' hs'), ...desglose(r), fila('Cumpleañero/a', r.ninoNombre ? r.ninoNombre + (r.ninoEdad ? ' · cumple ' + r.ninoEdad + ' años' : '') : ''), fila('Invitados', r.personas || ''), fila('Detalles', r.nota),
    fila('Total', money(r.total)), r.sena > 0 ? fila('Seña', money(r.sena)) : '', r.pagado ? fila('Pagado', money(r.pagado)) : '', (pend && r.sena > 0 && !r.pagado && r.total > r.sena ? fila('Saldo después de la seña', money(r.total - r.sena), 'deb') : fila(r.saldo > 0 ? 'Saldo a pagar' : 'Saldo', money(Math.max(0, r.saldo)), r.saldo > 0 ? 'deb' : 'ok'))));
  const t = r.transferencia, aviso = wa(`Hola! Ya hice la transferencia de la seña. Reserva ${r.codigo || r.id}, a nombre de ${r.nombre}, ${flarga(r.fecha)} de ${r.inicio} a ${r.fin} hs.`);
  const ampliar = wa(`Hola! Quiero ampliar mi plan o sumar invitados. Reserva ${r.codigo || r.id}, a nombre de ${r.nombre}, ${flarga(r.fecha)} de ${r.inicio} a ${r.fin} hs.`);
  const pie = pend ? 'Cuando confirmemos el pago, esta página y tu mail van a mostrar la reserva como confirmada. Para volver a verla, entrá a «Mi reserva» y escribí tu código.' : 'El saldo se abona antes del festejo, como te indiquemos. Para cualquier cambio escribinos con tu código.';
  return pagina(4, cab, codigo, pend ? (t ? h('div', { class: 'card' }, h('h3', { style: 'margin-bottom:.4rem' }, 'Transferí la seña de ' + money(t.importe)), t.alias ? copiar('Alias', t.alias) : '', t.cbu ? copiar('CBU / CVU', t.cbu) : '', t.titular ? copiar('Titular', t.titular) : '', t.banco ? h('p', { class: 'muted small' }, 'Banco o billetera: ' + t.banco) : '', t.nota ? h('p', { class: 'small' }, t.nota) : '') : h('div', { class: 'card' }, h('p', null, 'Para confirmar el turno, coordiná el pago de la seña con nosotros.'))) : '',
    pend && t ? bloqueComprobante(r) : '', det,
    pend && aviso ? h('a', { class: 'btn line block', style: 'margin-top:1rem', href: aviso, target: '_blank', rel: 'noopener' }, r.comprobante ? 'Avisar por WhatsApp' : 'Prefiero avisar por WhatsApp') : '',
    ampliar ? h('a', { class: 'btn line block', style: 'margin-top:.7rem', href: ampliar, target: '_blank', rel: 'noopener' }, 'Ampliar mi plan o sumar invitados') : '',
    h('p', { class: 'muted small', style: 'text-align:center;margin-top:.8rem' }, pie), volver);
}
iniciar().catch(e => { $('#app').replaceChildren(h('p', { style: 'text-align:center;padding:30vh 1rem' }, 'No se pudo cargar: ' + e.message)); });
