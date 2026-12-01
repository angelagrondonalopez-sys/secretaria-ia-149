/* Secretaria IA · Grupo Loang — landing de Google Ads (secretaria-ia-149)
 *
 * CONFIGURACIÓN (editar solo este bloque):
 * - WEB3FORMS_KEY: clave de Web3Forms (cuenta angelagrondonalopez@gmail.com).
 * - ADS_*: etiqueta y conversiones de Google Ads (formulario y clic en teléfono).
 *
 * El formulario solo se envía por Web3Forms. Si el envío falla (red, bloqueador
 * o extensión), se muestra un error en español con el teléfono de contacto.
 */
(function () {
  'use strict';

  var WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
  var WEB3FORMS_KEY = '5dedf6c3-c29d-44ff-9613-41d0ce4189f7';
  var TELEFONO = '+34639792807';
  var ADS_ID = 'AW-18597096565';
  var ADS_CONV_FORM = 'rk7NCKqV7L8dEPXY5KNF';   // «Formulario Secretaria IA» (principal)
  var ADS_CONV_TEL = 'H6OmCK2V7L8dEPXY5KNF';    // «Clic teléfono Secretaria IA» (secundaria)

  function digits(x) { return String(x || '').replace(/\D/g, ''); }
  function telValido(x) { var d = digits(x); return d.length >= 9 && d.length <= 15; }
  function formatTel(d) {
    d = digits(d);
    if (d.indexOf('34') === 0 && d.length === 11) d = d.slice(2);
    if (d.length === 9) return d.slice(0, 3) + ' ' + d.slice(3, 6) + ' ' + d.slice(6);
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

  /* Lleva al formulario (#form, sitelink de Ads) y deja el foco en el primer campo.
     Sin esto, en el móvil el formulario ya está casi a la vista y el botón parece que no hace nada;
     además la cabecera fija tapa el título y el campo no recibe el foco. */
  function irAlFormulario() {
    var card = document.getElementById('form') || document.getElementById('leadform');
    var first = document.getElementById('f-sector');
    if (card && card.scrollIntoView) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 400);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-go-form], a[href="#form"]');
    if (!a) return;
    e.preventDefault();
    if (history.replaceState) history.replaceState(null, '', '#form');
    else location.hash = 'form';
    irAlFormulario();
  });
  if (location.hash === '#form') {
    setTimeout(irAlFormulario, 50);
  }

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
  var sector = form.elements.sector;
  var priv = form.elements.privacidad;

  function hint(id, msg) {
    var h = document.getElementById(id);
    if (!h) return;
    h.textContent = msg || '';
    if (msg) h.hidden = false;
    else { h.hidden = true; h.textContent = ''; }
  }
  function clearHints() {
    hint('err-sector', '');
    hint('err-tel', '');
    hint('err-priv', '');
    [sector, tel].forEach(function (el) {
      if (!el) return;
      el.classList.remove('is-invalid');
      el.removeAttribute('aria-invalid');
    });
    var legal = form.querySelector('.legal-c');
    if (legal) legal.classList.remove('is-invalid');
    if (priv) priv.removeAttribute('aria-invalid');
    if (tel) tel.setCustomValidity('');
  }
  function showFieldErrors() {
    clearHints();
    var ok = true;
    var first = null;
    if (sector && !String(sector.value || '').trim()) {
      hint('err-sector', 'Escribe el nombre de tu empresa.');
      sector.classList.add('is-invalid');
      sector.setAttribute('aria-invalid', 'true');
      first = first || sector;
      ok = false;
    }
    if (tel) {
      var t = String(tel.value || '').trim();
      if (!t) {
        hint('err-tel', 'Escribe tu teléfono.');
        tel.classList.add('is-invalid');
        tel.setAttribute('aria-invalid', 'true');
        first = first || tel;
        ok = false;
      } else if (!telValido(t)) {
        hint('err-tel', 'Escribe un teléfono válido (al menos 9 dígitos).');
        tel.classList.add('is-invalid');
        tel.setAttribute('aria-invalid', 'true');
        first = first || tel;
        ok = false;
      }
    }
    if (priv && !priv.checked) {
      hint('err-priv', 'Marca la casilla para aceptar la política de privacidad y que te llamemos.');
      var legal = form.querySelector('.legal-c');
      if (legal) legal.classList.add('is-invalid');
      priv.setAttribute('aria-invalid', 'true');
      first = first || priv;
      ok = false;
    }
    if (first && first.focus) first.focus({ preventScroll: true });
    if (first && first.scrollIntoView) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return ok;
  }
  if (tel) tel.addEventListener('input', function () { hint('err-tel', ''); tel.classList.remove('is-invalid'); tel.setCustomValidity(''); });
  if (sector) sector.addEventListener('input', function () { hint('err-sector', ''); sector.classList.remove('is-invalid'); });
  if (priv) priv.addEventListener('change', function () {
    hint('err-priv', '');
    var legal = form.querySelector('.legal-c');
    if (legal) legal.classList.remove('is-invalid');
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!showFieldErrors()) return;

    function val(n) { var el = form.elements[n]; return el ? String(el.value || '').trim() : ''; }
    var btn = form.querySelector('button[type=submit]');
    var err = document.getElementById('errmsg');
    var panel = document.getElementById('form-panel');
    var done = document.getElementById('form-ok');
    var txtBtn = btn.innerHTML;
    if (err) err.style.display = 'none';
    clearHints();

    if (val('_honey')) {
      if (panel) panel.hidden = true;
      if (done) done.hidden = false;
      form.reset();
      return;
    }

    var empresa = val('sector');
    var telefonoEscrito = val('telefono');
    var asunto = 'Nueva solicitud · ' + (empresa || 'sin nombre') + ' · ' + telefonoEscrito + ' · Google Ads prueba gratis';
    var datos = {
      'Nombre de la empresa': empresa,
      'Teléfono': telefonoEscrito,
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
    var lento = setTimeout(function () { btn.innerHTML = 'Enviando… puede tardar unos segundos'; }, 4000);

    postJSON(WEB3FORMS_ENDPOINT, Object.assign({
      access_key: WEB3FORMS_KEY,
      subject: asunto,
      from_name: 'Secretaria IA · Grupo Loang'
    }, datos), 30000).then(function () {
      clearTimeout(lento);
      conv('form');
      form.reset();
      fillTracking();
      btn.disabled = false;
      btn.innerHTML = txtBtn;
      var telOk = document.getElementById('form-ok-tel');
      if (telOk) telOk.textContent = formatTel(telefonoEscrito) || telefonoEscrito;
      if (panel) panel.hidden = true;
      if (done) {
        done.hidden = false;
        if (done.scrollIntoView) done.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, function (x) {
      clearTimeout(lento);
      btn.disabled = false;
      btn.innerHTML = txtBtn;
      if (window.console) console.warn('Envío no completado:', x && x.message);
      if (err) {
        var blocked = x && (x.name === 'TypeError' || /failed to fetch|networkerror|load failed|blocked/i.test(String(x.message || x)));
        var aborted = x && (x.name === 'AbortError' || /aborted/i.test(String(x.message || x)));
        if (blocked) {
          err.innerHTML = 'No hemos podido enviar tus datos. Puede que un bloqueador, una VPN o una extensión esté impidiendo el envío. Desactívala para esta página o llámanos al <a data-tel href="tel:+34639792807">639 792 807</a>.';
        } else if (aborted) {
          err.innerHTML = 'La conexión ha tardado demasiado. Llámanos al <a data-tel href="tel:+34639792807">639 792 807</a> o inténtalo de nuevo en un momento.';
        } else {
          err.innerHTML = 'No hemos podido enviar tus datos. Llámanos al <a data-tel href="tel:+34639792807">639 792 807</a> o inténtalo de nuevo en un momento.';
        }
        err.style.display = 'block';
        if (err.scrollIntoView) err.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  });
})();

/* Si falta el MP3 de presentación, se oculta el reproductor */
(function () {
  var a = document.getElementById('audio-presentacion-player');
  if (a) a.addEventListener('error', function () { a.style.display = 'none'; });
})();


/* Modal: llamada de ejemplo en vídeo */
(function () {
  var modal = document.getElementById('video-modal');
  var video = document.getElementById('video-ejemplo');
  var openers = document.querySelectorAll('[data-open-video]');
  if (!modal || !video || !openers.length) return;
  var lastFocus = null;

  function openModal() {
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add('video-open');
    var closeBtn = modal.querySelector('.video-modal-close');
    if (closeBtn) closeBtn.focus();
    var play = video.play();
    if (play && play.catch) play.catch(function () {});
  }
  function closeModal() {
    if (modal.hidden) return;
    video.pause();
    try { video.currentTime = 0; } catch (e) {}
    modal.hidden = true;
    document.body.classList.remove('video-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  openers.forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      openModal();
    });
  });
  modal.addEventListener('click', function (e) {
    if (e.target && e.target.closest && e.target.closest('[data-close-video]')) {
      e.preventDefault();
      closeModal();
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });
})();
