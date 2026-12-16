/* BioChem Data - client side search over every file in the archive.
   No build step: the index is a static JSON file next to this script. */
(function () {
  'use strict';
  var script = document.currentScript || document.querySelector('script[data-root]');
  var root = (script && script.getAttribute('data-root')) || '';
  var dlg = document.getElementById('search-dialog');
  var input = document.getElementById('search-input');
  var list = document.getElementById('search-results');
  var foot = document.getElementById('search-foot');
  var filters = [].slice.call(document.querySelectorAll('.filter'));
  var files = null, loading = false, cat = '', lastFocus = null;

  function load() {
    if (files || loading) return Promise.resolve(files);
    loading = true;
    return fetch(root + 'assets/search-index.json', { cache: 'force-cache' })
      .then(function (r) { return r.json(); })
      .then(function (j) { files = j.files || []; loading = false; return files; })
      .catch(function () { files = []; loading = false; return files; });
  }

  function norm(s) {
    return (s || '').toString().toLowerCase()
      .replace(/[\u064B-\u0652]/g, '')
      .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/_/g, ' ');
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function matches(f, terms) {
    if (cat && f.c !== cat) return false;
    if (!terms.length) return true;
    var hay = norm(f.t + ' ' + f.s + ' ' + f.k);
    for (var i = 0; i < terms.length; i++) if (hay.indexOf(terms[i]) === -1) return false;
    return true;
  }

  function score(f, q) {
    var t = norm(f.t);
    if (!q) return 2;
    if (t.indexOf(q) === 0) return 0;
    if (t.indexOf(q) > -1) return 1;
    return 2;
  }

  function render() {
    var q = norm(input.value.trim());
    var terms = q.split(/\s+/).filter(Boolean);
    var pool = (files || []).filter(function (f) { return matches(f, terms); });
    pool.sort(function (a, b) {
      var d = score(a, q) - score(b, q);
      return d !== 0 ? d : a.t.localeCompare(b.t);
    });
    var shown = pool.slice(0, 60);
    if (!shown.length) {
      list.innerHTML = '<li class="search-empty">' +
        (files === null ? 'Loading the index&hellip;' : 'No file matches that. Try a shorter word, or clear the filter.') + '</li>';
    } else {
      list.innerHTML = shown.map(function (f) {
        var href = root + f.p.split('/').map(encodeURIComponent).join('/');
        return '<li class="result">' +
          '<span class="result-type">' + esc(f.k) + '</span>' +
          '<span class="result-body">' +
            '<a class="result-name" href="' + href + '" target="_blank" rel="noopener">' + esc(f.t) + '</a>' +
            '<span class="result-sub"><a href="' + root + f.u + '">' + esc(f.s) + '</a></span>' +
          '</span>' +
        '</li>';
      }).join('');
    }
    if (files !== null) {
      foot.textContent = pool.length
        ? (pool.length > 60 ? 'Showing the first 60 of ' + pool.length + ' matches' : pool.length + (pool.length === 1 ? ' match' : ' matches'))
        : 'Nothing matched.';
    }
  }

  function open(q) {
    if (!dlg || !dlg.showModal) return;
    lastFocus = document.activeElement;
    if (!dlg.open) dlg.showModal();
    if (q !== undefined && q !== null) input.value = q;
    load().then(render);
    render();
    setTimeout(function () { input.focus(); input.select(); }, 20);
  }

  function close() {
    if (dlg && dlg.open) dlg.close();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function syncHash() {
    var q = input.value.trim();
    var base = location.pathname + location.search;
    if (dlg && dlg.open && q) history.replaceState(null, '', base + '#q=' + encodeURIComponent(q));
    else if (location.hash.indexOf('#q=') === 0) history.replaceState(null, '', base);
  }

  [].slice.call(document.querySelectorAll('[data-search-open]')).forEach(function (b) {
    b.addEventListener('click', function () { open(); });
  });
  [].slice.call(document.querySelectorAll('[data-search-close]')).forEach(function (b) {
    b.addEventListener('click', close);
  });
  filters.forEach(function (b) {
    b.addEventListener('click', function () {
      cat = b.getAttribute('data-cat') || '';
      filters.forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      render();
      input.focus();
    });
  });
  if (input) {
    input.addEventListener('input', function () { render(); syncHash(); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        var first = list.querySelector('.result-name');
        if (first) { window.open(first.href, '_blank', 'noopener'); }
      }
    });
  }
  if (dlg) {
    dlg.addEventListener('close', function () { syncHash(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
  }
  document.addEventListener('keydown', function (e) {
    var tag = (e.target.tagName || '').toLowerCase();
    var typing = tag === 'input' || tag === 'textarea' || e.target.isContentEditable;
    if ((e.key === '/' && !typing) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
      e.preventDefault(); open();
    } else if (e.key === 'Escape' && dlg && dlg.open) {
      close();
    }
  });

  var h = location.hash;
  if (h.indexOf('#q=') === 0) {
    var q = decodeURIComponent(h.slice(3));
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { open(q); });
    else open(q);
  }

  /* Back button: use browser history when the visitor came from this site,
     otherwise follow the parent-page link in the href. */
  [].slice.call(document.querySelectorAll('[data-back]')).forEach(function (el) {
    el.addEventListener('click', function (e) {
      var ref = document.referrer || '';
      var fromHere = ref && ref.indexOf(location.origin) === 0;
      if (fromHere && history.length > 1) { e.preventDefault(); history.back(); }
    });
  });
})();
