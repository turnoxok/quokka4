/* Promo BPN (Quokka): flyer animado que se abre al entrar a la web (mientras carga el 3D).
   Se cierra con la X, «Ahora no», tocando afuera o con Esc. Sale una vez por visita (sessionStorage). Lo carga tema.js solo en la portada. */
(function () {
  try { if (sessionStorage.getItem('promoBPN')) return; } catch (e) {}
  var R = './assets/promo/', reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var css = '' +
    '.pbpn{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:18px;background:rgba(6,22,48,.62);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);opacity:0;transition:opacity .35s ease;font-family:Montserrat,system-ui,sans-serif}' +
    '.pbpn.on{opacity:1}.pbpn.off{opacity:0;pointer-events:none}' +
    '.pbpn__c{position:relative;width:min(400px,100%);max-height:calc(100dvh - 36px);overflow:hidden auto;border-radius:28px;color:#fff;text-align:center;padding:22px 22px 20px;' +
      'background:radial-gradient(120% 80% at 100% 0%,#22b3ea 0%,rgba(34,179,234,0) 55%),linear-gradient(160deg,#0396d1 0%,#0067a8 52%,#0b3f7c 100%);' +
      'box-shadow:0 30px 80px -20px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.25);transform:translateY(40px) scale(.86);opacity:0;transition:transform .7s cubic-bezier(.2,1.4,.35,1),opacity .4s ease}' +
    '.pbpn.on .pbpn__c{transform:none;opacity:1}.pbpn.off .pbpn__c{transform:translateY(30px) scale(.92);opacity:0;transition-duration:.3s}' +
    '.pbpn__x{position:absolute;top:12px;right:12px;width:38px;height:38px;border-radius:50%;border:0;background:rgba(255,255,255,.18);color:#fff;font-size:22px;line-height:1;cursor:pointer;z-index:3;transition:background .2s,transform .2s}' +
    '.pbpn__x:hover{background:rgba(255,255,255,.3);transform:rotate(90deg)}' +
    '.pbpn__top{display:flex;align-items:center;justify-content:center;gap:10px;margin:2px 0 4px}' +
    '.pbpn__logo{height:30px;filter:brightness(0) invert(1)}' +
    '.pbpn__chip{display:inline-block;padding:5px 12px;border-radius:999px;background:#ffd23f;color:#0b3f7c;font-weight:800;font-size:12px;letter-spacing:.06em;text-transform:uppercase;animation:pbpnLate 1.8s ease-in-out infinite}' +
    '.pbpn h2{margin:10px 0 2px;font-size:26px;line-height:1.08;font-weight:800;letter-spacing:-.01em}' +
    '.pbpn h2 span{display:block;color:#ffd23f}' +
    '.pbpn__sub{margin:6px 0 0;font-size:14px;opacity:.9}' +
    '.pbpn__cards{position:relative;height:168px;margin:14px auto 8px;max-width:330px}' +
    '.pbpn__card{position:absolute;left:50%;top:50%;width:200px;border-radius:12px;box-shadow:0 18px 30px -12px rgba(0,0,0,.55);overflow:hidden;opacity:0;transform:translate(-50%,-50%) scale(.6) rotate(0)}' +
    '.pbpn__card img{display:block;width:100%}' +
    '.pbpn__card::after{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.55) 50%,transparent 65%);transform:translateX(-120%);animation:pbpnBrillo 3.2s ease-in-out 1.6s infinite}' +
    '.pbpn.on .pbpn__card{animation:pbpnEntra .9s cubic-bezier(.2,1.3,.4,1) forwards,pbpnFlota 4.5s ease-in-out 1.2s infinite}' +
    '.pbpn.on .pbpn__card.c1{--r:-16deg;--x:-76%;--y:-44%;animation-delay:.25s,1.2s}' +
    '.pbpn.on .pbpn__card.c2{--r:15deg;--x:-24%;--y:-48%;animation-delay:.4s,1.6s}' +
    '.pbpn.on .pbpn__card.c3{--r:-2deg;--x:-50%;--y:-56%;z-index:2;animation-delay:.55s,2s;width:218px}' +
    '.pbpn__ops{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:6px 0 14px}' +
    '.pbpn__op{background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.22);border-radius:18px;padding:12px 8px 10px;opacity:0;transform:translateY(14px)}' +
    '.pbpn.on .pbpn__op{animation:pbpnSube .6s cubic-bezier(.2,1.2,.4,1) forwards}.pbpn.on .pbpn__op:nth-child(1){animation-delay:.8s}.pbpn.on .pbpn__op:nth-child(2){animation-delay:.95s}' +
    '.pbpn__n{display:block;font-size:46px;font-weight:900;line-height:1;color:#ffd23f;text-shadow:0 4px 18px rgba(255,210,63,.35)}' +
    '.pbpn__q{display:block;font-weight:800;font-size:13px;margin-top:2px}' +
    '.pbpn__t{display:block;font-size:12px;opacity:.88;margin-top:4px;line-height:1.25}' +
    '.pbpn__go{display:block;width:100%;padding:15px;border:0;border-radius:16px;background:#fff;color:#0067a8;font:800 16px/1 Montserrat,system-ui,sans-serif;text-decoration:none;cursor:pointer;box-shadow:0 10px 24px -10px rgba(0,0,0,.5);position:relative;overflow:hidden}' +
    '.pbpn__go::after{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 35%,rgba(0,150,210,.18) 50%,transparent 65%);transform:translateX(-120%);animation:pbpnBrillo 2.6s ease-in-out 2s infinite}' +
    '.pbpn__no{margin-top:10px;background:none;border:0;color:#fff;opacity:.85;font:600 14px Montserrat,system-ui,sans-serif;cursor:pointer;text-decoration:underline;text-underline-offset:3px}' +
    '.pbpn__leg{margin:8px 0 0;font-size:10.5px;opacity:.7;line-height:1.3}' +
    '.pbpn__chispa{position:absolute;width:6px;height:6px;border-radius:50%;background:#fff;opacity:0;animation:pbpnChispa 3.6s ease-in-out infinite}' +
    '@keyframes pbpnEntra{to{opacity:1;transform:translate(var(--x),var(--y)) scale(1) rotate(var(--r))}}' +
    '@keyframes pbpnFlota{0%,100%{transform:translate(var(--x),var(--y)) rotate(var(--r))}50%{transform:translate(var(--x),calc(var(--y) - 6%)) rotate(calc(var(--r) + 2deg))}}' +
    '@keyframes pbpnBrillo{0%{transform:translateX(-120%)}55%,100%{transform:translateX(120%)}}' +
    '@keyframes pbpnSube{to{opacity:1;transform:none}}' +
    '@keyframes pbpnLate{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}' +
    '@keyframes pbpnChispa{0%{opacity:0;transform:translateY(10px) scale(.4)}30%{opacity:.9}100%{opacity:0;transform:translateY(-60px) scale(1)}}' +
    '@media (max-height:640px){.pbpn__cards{height:130px}.pbpn__card{width:160px}.pbpn.on .pbpn__card.c3{width:176px}.pbpn h2{font-size:22px}}' +
    '@media (prefers-reduced-motion:reduce){.pbpn *,.pbpn *::after{animation:none!important}.pbpn.on .pbpn__card,.pbpn.on .pbpn__op{opacity:1;transform:translate(var(--x,0),var(--y,0)) rotate(var(--r,0))}.pbpn.on .pbpn__op{transform:none}}';
  function el(t, a, kids) { var e = document.createElement(t); for (var k in a || {}) { if (k === 'text') e.textContent = a[k]; else e.setAttribute(k, a[k]); } (kids || []).forEach(function (c) { if (c) e.appendChild(c); }); return e; }
  function abrir() {
    if (document.querySelector('.pbpn')) return;
    var st = el('style', { text: css }); document.head.appendChild(st);
    var chispas = []; for (var i = 0; i < 9; i++) { var c = el('i', { class: 'pbpn__chispa', style: 'left:' + (8 + Math.random() * 84) + '%;top:' + (30 + Math.random() * 60) + '%;animation-delay:' + (Math.random() * 3.6).toFixed(2) + 's' }); chispas.push(c); }
    var op = function (n, cuotas, txt) { return el('div', { class: 'pbpn__op' }, [el('span', { class: 'pbpn__n', text: n }), el('span', { class: 'pbpn__q', text: cuotas }), el('span', { class: 'pbpn__t', text: txt })]); };
    var cerrarBtn = el('button', { class: 'pbpn__x', type: 'button', 'aria-label': 'Cerrar promo', text: '×' });
    var go = el('a', { class: 'pbpn__go', href: './reservar/', text: 'Reservar mi fecha' });
    var no = el('button', { class: 'pbpn__no', type: 'button', text: 'Ahora no' });
    var caja = el('div', { class: 'pbpn__c', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Promo BPN: cuotas sin interés' }, chispas.concat([cerrarBtn,
      el('div', { class: 'pbpn__top' }, [el('img', { class: 'pbpn__logo', src: R + 'bpn.svg', alt: 'BPN' }), el('span', { class: 'pbpn__chip', text: 'Promo martes' })]),
      el('h2', null, [document.createTextNode('Festejá en Quokka'), el('span', { text: 'en cuotas sin interés' })]),
      el('p', { class: 'pbpn__sub', text: 'Pagando con tarjetas BPN' }),
      el('div', { class: 'pbpn__cards', 'aria-hidden': 'true' }, [
        el('div', { class: 'pbpn__card c1' }, [el('img', { src: R + 'visa.webp', alt: '' })]),
        el('div', { class: 'pbpn__card c2' }, [el('img', { src: R + 'master.webp', alt: '' })]),
        el('div', { class: 'pbpn__card c3' }, [el('img', { src: R + 'confiable.webp', alt: '' })])]),
      el('div', { class: 'pbpn__ops' }, [op('6', 'cuotas sin interés', 'con tarjeta Confiable'), op('3', 'cuotas sin interés', 'con Visa y Mastercard BPN')]),
      go, no,
      el('p', { class: 'pbpn__leg', text: 'Promo de los martes con tarjetas de crédito del Banco Provincia del Neuquén. Elegí la opción en el último paso de la reserva y te mandamos el link de pago por WhatsApp.' })]));
    var capa = el('div', { class: 'pbpn' }, [caja]);
    document.body.appendChild(capa);
    requestAnimationFrame(function () { requestAnimationFrame(function () { capa.classList.add('on'); }); });
    try { sessionStorage.setItem('promoBPN', '1'); } catch (e) {}
    var cerrar = function () { capa.classList.remove('on'); capa.classList.add('off'); document.removeEventListener('keydown', tecla); setTimeout(function () { capa.remove(); st.remove(); }, 380); };
    var tecla = function (e) { if (e.key === 'Escape') cerrar(); };
    cerrarBtn.onclick = cerrar; no.onclick = cerrar; capa.addEventListener('click', function (e) { if (e.target === capa) cerrar(); }); document.addEventListener('keydown', tecla);
    /* los números cuentan hasta 6 y 3 */
    if (!reduce) caja.querySelectorAll('.pbpn__n').forEach(function (n, k) { var fin = +n.textContent, t0 = 0; n.textContent = '0'; setTimeout(function () { var paso = function (t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / 700); n.textContent = String(Math.round(fin * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(paso); }; requestAnimationFrame(paso); }, 900 + k * 150); });
    setTimeout(function () { try { cerrarBtn.focus({ preventScroll: true }); } catch (e) {} }, 700);
  }
  if (document.body) setTimeout(abrir, 350); else document.addEventListener('DOMContentLoaded', function () { setTimeout(abrir, 350); });
})();
