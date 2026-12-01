/* Secretaria IA · Grupo Loang — landing de Google Ads (secretaria-ia-149)
 *
 * CONFIGURACIÓN (editar solo este bloque):
 * - WEB3FORMS_KEY: clave de Web3Forms. Cambiarla por la clave NUEVA creada con
 *   angelagrondonalopez@gmail.com en cuanto llegue (la actual no llega a su correo).
 * - COPIA_FORMSUBMIT: copia de seguridad de cada solicitud vía FormSubmit (AJAX).
 *   La primera vez FormSubmit manda un correo «Activate» a ese buzón: hay que pulsarlo
 *   una vez. Vacío = sin copia.
 * - ADS_*: etiqueta y conversiones de Google Ads (formulario y clic en teléfono).
 */
(function () {
  'use strict';

  var WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
  var WEB3FORMS_KEY = '5dedf6c3-c29d-44ff-9613-41d0ce4189f7';
  var COPIA_FORMSUBMIT = 'https://formsubmit.co/ajax/angelagrondonalopez@gmail.com';
  var TELEFONO = '+34639792807';
  var ADS_ID = 'AW-18597096565';
  var ADS_CONV_FORM = 'rk7NCKqV7L8dEPXY5KNF';   // «Formulario Secretaria IA» (principal)
  var ADS_CONV_TEL = 'H6OmCK2V7L8dEPXY5KNF';    // «Clic teléfono Secretaria IA» (secundaria)

  function digits(x) { return String(x || '').replace(/\D/g, ''); }
  function telValido(x) { var d = digits(x); return d.length >= 9 && d.length <= 15; }
  function formatTel(d) {
    if (d.length === 9) return d.slice(0, 3) + ' ' + d.slice(3, 6) + ' ' + d.slice(6);
    if (d.indexOf('34') === 0 && d.length === 11) return formatTel(d.slice(2));
    return d;
  }
  function conv(kind) {
    if (typeof gtag !== 'function') return;
    var label = kind === 'tel' ? ADS_CONV_TEL : ADS_CONV_FORM;
    if (label) gtag('event', 'conversion', { send_to: ADS_ID + '/' + label });
  }

  /* Teléfono visible y enlaces tel: */
  (function () {
    var d = digits(TELEFONO);
    if (d.length < 9) return;
    var local = d.indexOf('34') === 0 ? d.slice(2) : d;
    document.body.classList.add('has-phone');
    document.querySelectorAll('[data-tel]').forEach(function (a) { a.setAttribute('href', 'tel:+34' + local); });
    document.querySelectorAll('[data-phone-text], [data-phone-label]').forEach(function (n) { n.textContent = formatTel(local); });
  })();

  /* gclid + UTM para atribuir el lead */
  function fillTracking() {
    var p = new URLSearchParams(location.search), u = [];
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'].forEach(function (k) { if (p.get(k)) u.push(k + '=' + p.get(k)); });
    var g = document.getElementById('f-gclid'), ut = document.getElementById('f-utm');
    if (g) g.value = p.get('gclid') || p.get('gbraid') || p.get('wbraid') || '';
    if (ut) ut.value = u.join('&');
  }
  fillTracking();

  document.querySelectorAll('[data-plan]').forEach(function (b) {
    b.addEventListener('click', function () { var f = document.getElementById('f-plan'); if (f) f.value = b.getAttribute('data-plan') || ''; });
  });
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a[href^="tel:"]')) conv('tel'); });

  function postJSON(url, body, ms) {
    var ctl = ('AbortController' in window) ? new AbortController() : null;
    var tm = setTimeout(function () { if (ctl) ctl.abort(); }, ms || 30000);
    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
      signal: ctl ? ctl.signal : undefined
    }).then(function (r) {
      clearTimeout(tm);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json().catch(function () { return {}; });
    }).then(function (d) {
      if (d && (d.success === false || d.success === 'false')) throw new Error(d.message || 'rechazado');
      return d;
    }, function (e) { clearTimeout(tm); throw e; });
  }

  var form = document.getElementById('leadform');
  if (!form) return;
  var tel = form.elements.telefono;
  if (tel) tel.addEventListener('input', function () { tel.setCustomValidity(''); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (tel) tel.setCustomValidity(tel.value.trim() && !telValido(tel.value) ? 'Escribe un teléfono válido (al menos 9 dígitos).' : '');
    if (!form.checkValidity()) { form.reportValidity(); return; }

    function val(n) { var el = form.elements[n]; return el ? String(el.value || '').trim() : ''; }
    var btn = form.querySelector('button[type=submit]');
    var ok = document.getElementById('okmsg'), err = document.getElementById('errmsg');
    var txtBtn = btn.innerHTML;
    [ok, err].forEach(function (n) { if (n) n.style.display = 'none'; });

    if (val('_honey')) { if (ok) ok.style.display = 'block'; form.reset(); return; } // bot: no se envía ni cuenta

    var empresa = val('sector');
    var asunto = 'Nueva solicitud · ' + (empresa || 'sin nombre') + ' · ' + val('telefono') + ' · Google Ads prueba gratis';
    // Solo los campos que existen en este formulario (empresa + teléfono).
    var datos = {
      'Nombre de la empresa': empresa,
      'Teléfono': val('telefono'),
      'Plan': val('plan') || 'No indicado',
      'Landing': 'Google Ads · Prueba gratis 1 semana + 99 €/mes',
      'Acepta privacidad y llamada': form.elements.privacidad && form.elements.privacidad.checked ? 'Sí' : 'No',
      'Viene de un anuncio (GCLID)': val('gclid') || 'No',
      'UTM': val('utm') || '—',
      'Página': location.href,
      'Fecha': new Date().toLocaleString('es-ES', { timeZone: 'Europe/Madrid' })
    };
    if (val('nombre')) datos['Nombre'] = val('nombre');
    if (val('provincia')) datos['Provincia'] = val('provincia');

    btn.disabled = true;
    btn.innerHTML = 'Enviando… un momento';
    var lento = setTimeout(function () { btn.innerHTML = 'Enviando… puede tardar unos segundos'; }, 8000);

    var w3 = postJSON(WEB3FORMS_ENDPOINT, Object.assign({ access_key: WEB3FORMS_KEY, subject: asunto, from_name: 'Secretaria IA · Grupo Loang' }, datos), 30000);
    var fs = COPIA_FORMSUBMIT
      ? postJSON(COPIA_FORMSUBMIT, Object.assign({ _subject: asunto, _template: 'table', _captcha: 'false' }, datos), 45000)
      : Promise.reject(new Error('sin copia'));

    // Basta con que llegue por UNA de las dos vías.
    var hecho = false, fallos = 0;
    function exito() {
      if (hecho) return; hecho = true;
      clearTimeout(lento);
      conv('form');
      if (ok) ok.style.display = 'block';
      form.reset(); fillTracking();
      btn.disabled = false; btn.innerHTML = txtBtn;
    }
    function fallo(x) {
      if (window.console) console.warn('Envío no completado:', x && x.message);
      if (++fallos < 2 || hecho) return;
      clearTimeout(lento);
      btn.disabled = false; btn.innerHTML = txtBtn;
      if (err) err.style.display = 'block';
    }
    w3.then(exito, fallo);
    fs.then(exito, fallo);
  });
})();

/* Si falta el MP3, se oculta el reproductor */
(function () {
  var a = document.getElementById('audio-presentacion-player');
  if (a) a.addEventListener('error', function () { a.style.display = 'none'; });
})();
(function () {
  var a = document.getElementById('audio-demo-sofia');
  if (!a) return;
  a.addEventListener('error', function () { a.style.display = 'none'; });
  document.querySelectorAll('[data-play-demo]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      var d = document.getElementById('demo');
      if (d && d.scrollIntoView) { e.preventDefault(); d.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      var p = document.getElementById('audio-presentacion-player');
      if (p && !p.paused) p.pause();
      var r = a.play(); if (r && r.catch) r.catch(function () {});
    });
  });
})();
