/* Production tracker for BIO 005 Physiology and BIO 004 Anatomy. Dr. Sharilyn Rennie.
   Lives in coursebuilder-tools/production-tracker. The page is production-tracker.html.
   Each course has its own board, saved separately in this browser. */
(function () {
  'use strict';
  function slug(t) { return t.toLowerCase().replace(/^the /, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function capSlug(t) { var s = slug('x ' + t).slice(2); return s.charAt(0).toUpperCase() + s.slice(1); }

  var PHYS = 'https://drsrennie-stack.github.io/solano-physiology-Sp27/lessons/';

  /* ---------------- the two courses ---------------- */
  var COURSES = {
    physio: {
      key: 'bio005-tracker-v1', code: 'BIO 005', name: 'BIO 005 Human Physiology', term: 'Spring 2027', unit: 'Module',
      mods: [['1', 'Module 1'], ['2', 'Module 2'], ['3', 'Module 3'], ['4', 'Module 4'], ['5', 'Module 5']],
      label: function (c) { return c.n; },
      path: [['Prework: walkthrough lecture', 'Video, then the walkthrough: predict, run it, fix it'], ['Note sheet and drawing', 'Completed packet, checked every class'], ['Clinical correlations', 'First class: application lecture on new cases'], ['TBL', 'Second class: that week\'s material'], ['Lab', 'Day 1 circuits, day 2 application lecture']],
      stages: [['script', 'Script'], ['draft', 'Draft video'], ['rec', 'Recorded'], ['final', 'Final video made'], ['up', 'Uploaded'], ['walk', 'Walkthrough'], ['sheet', 'Note sheet PDF'], ['plan', 'Class plan and key'], ['pkt', 'In module packet']],
      /* Built lessons live in the physiology repo, so these are full links to its GitHub Pages site. */
      BUILT: {
        L07: { data: PHYS + 'L07-data.js', lesson: PHYS + 'L07-carriers-pumps-and-vesicles.html', studio: PHYS + 'L07-studio.html', sheet: PHYS + 'sheets/L07-notes-sheet.pdf' },
        C004: { data: PHYS + 'C004-data.js', lesson: PHYS + 'C004-feedback-loop-components.html', studio: PHYS + 'C004-studio.html', sheet: PHYS + 'sheets/C004-notes-sheet.pdf' }
      },
      SEED: {
        C004: { script: true, walk: true, sheet: true, plan: true, doc: 'https://claude.ai/artifact/YVWwDyLb6Yvz4KHT5q2iM3' },
        C028: { script: true, draft: true, walk: true }, C030: { script: true, draft: true, walk: true }, C031: { script: true, draft: true, walk: true }, C032: { script: true, draft: true, walk: true }, C033: { script: true, draft: true, walk: true },
        C029: { script: true, draft: true, rec: true, final: true, walk: true, file: 'BIO005-L07-M2-sodium-potassium-pump.mp4' }
      },
      file: function (c, L, mi) {
        if (mi > -1) return 'BIO005-' + c.lessons[0] + '-M' + (mi + 1) + '-' + slug(L.mechanisms[mi].title) + '.mp4';
        return 'BIO005-' + c.lessons[0] + '-' + c.n + '-' + slug(c.name) + '.mp4';
      },
      /* Recording studios: the script with a recorder, one page per video. They live in the physiology repo (lessons/studios). */
      RECORDERS: {
        C028: PHYS + 'studios/Physio-Studio-L07-M1-glut-facilitated-diffusion.html',
        C029: PHYS + 'studios/Physio-Studio-L07-M2-sodium-potassium-pump.html',
        C030: PHYS + 'studios/Physio-Studio-L07-M3-secondary-active-transport.html',
        C031: PHYS + 'studios/Physio-Studio-L07-M4-transport-maximum.html',
        C032: PHYS + 'studios/Physio-Studio-L07-M5-vesicular-transport.html',
        C033: PHYS + 'studios/Physio-Studio-L07-M6-transepithelial-transport.html'
      },
      linksKey: 'VIDEO_LINKS', linksFile: 'video-links.js', linksWhere: 'Upload it to the lessons folder in solano-physiology-Sp27, replacing the old one.'
    },
    anatomy: {
      key: 'bio004-tracker-v1', code: 'BIO 004', name: 'BIO 004 Human Anatomy', term: 'Spring 2027', unit: 'Exam',
      mods: [['1', 'Midterm Exam I'], ['2', 'Midterm Exam II'], ['3', 'Midterm Exam III'], ['4', 'Midterm Exam IV'], ['5', 'Final and Practical V']],
      label: function (c) { return 'Competency ' + c.n; },
      path: [['Watch the video', 'Your cinematic video, 5 to 10 minutes'], ['Fill the note sheet', 'Labels and charts after the video'], ['Draw it from memory', 'Two drawing prompts, notes closed'], ['Find it in lab', 'On the models, Loops and Rounds']],
      BUILT: {},
      SEED: { '1': { script: true, draft: true, rec: true, final: true, file: 'BIO004-Competency-1-Levels-of-structural-organization.mp4' } },
      file: function (c) { return 'BIO004-Competency-' + c.n + '-' + capSlug(c.name) + '.mp4'; },
      linksKey: 'ANATOMY_VIDEO_LINKS', linksFile: 'anatomy-video-links.js', linksWhere: 'Keep it with your anatomy files. No anatomy page reads it yet.'
    }
  };
  var STAGES = [['script', 'Script'], ['draft', 'Draft video'], ['rec', 'Recorded'], ['final', 'Final video made'], ['up', 'Uploaded'], ['ws', 'Worksheet']];
  function stages() { return CUR.stages || STAGES; }
  function builtFor(n, les) { return CUR.BUILT[n] ? [n, CUR.BUILT[n]] : (CUR.BUILT[les.id] ? [les.id, CUR.BUILT[les.id]] : [les.id, null]); }

  var CUR, CK, D, LES, C, S, LD = {}, sel = null, localUrl = null;
  function save() { try { localStorage.setItem(CUR.key, JSON.stringify(S)); } catch (e) { } }
  function st(n) { return S[n] || (S[n] = {}); }
  function h(tag, a, kids) { var e = document.createElement(tag); for (var k in (a || {})) { if (k === 'text') e.textContent = a[k]; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), a[k]); else if (a[k] !== null && a[k] !== undefined && a[k] !== false) e.setAttribute(k, a[k]); } (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); }); return e; }
  function status(n) {
    var s = st(n);
    if (s.up && s.url) return ['Live', 5];
    if (s.final) return ['Made, not uploaded', 4];
    if (s.rec) return ['Recorded', 3];
    if (s.draft) return ['Draft built', 2];
    if (s.script) return ['Script ready', 1];
    return ['Not started', 0];
  }
  function embed(u) {
    if (!u) return '';
    var m = u.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/|youtube\.com\/embed\/)([\w-]{6,})/);
    if (m) return 'https://www.youtube.com/embed/' + m[1];
    m = u.match(/loom\.com\/(?:share|embed)\/([\w-]+)/); if (m) return 'https://www.loom.com/embed/' + m[1];
    m = u.match(/vimeo\.com\/(?:video\/)?(\d+)/); if (m) return 'https://player.vimeo.com/video/' + m[1];
    return u;
  }
  function loadLesson(id) {
    var key = CK + ':' + id;
    if (LD[key] || !CUR.BUILT[id]) return Promise.resolve(LD[key]);
    return new Promise(function (res) {
      var keep = window.LESSON, sc = document.createElement('script'); sc.src = CUR.BUILT[id].data;
      sc.onload = function () { LD[key] = window.LESSON; window.LESSON = keep; res(LD[key]); };
      sc.onerror = function () { res(null); };
      document.head.appendChild(sc);
    });
  }
  function mechFor(n, L) { if (!L) return -1; for (var i = 0; i < L.mechanisms.length; i++) if (L.mechanisms[i].comp.indexOf(n) > -1) return i; return -1; }

  /* ---------------- switch course ---------------- */
  function useCourse(k) {
    CK = k; CUR = COURSES[k]; D = window.TRACK[k];
    try { localStorage.setItem('bio-tracker-course', k); } catch (e) { }
    LES = {}; D.lessons.forEach(function (l) { LES[l.id] = l; });
    C = {}; D.comps.forEach(function (c) { C[c.n] = c; });
    S = null; try { S = JSON.parse(localStorage.getItem(CUR.key)); } catch (e) { }
    if (!S) { S = JSON.parse(JSON.stringify(CUR.SEED)); save(); }
    if (CUR.stages) { var mig = false; Object.keys(S).forEach(function (n) { var x = S[n]; if (x.ws && !x.walk) { x.walk = true; mig = true; } if (CUR.SEED[n]) Object.keys(CUR.SEED[n]).forEach(function (k) { if (x[k] === undefined) { x[k] = CUR.SEED[n][k]; mig = true; } }); }); Object.keys(CUR.SEED).forEach(function (n) { if (!S[n]) { S[n] = JSON.parse(JSON.stringify(CUR.SEED[n])); mig = true; } }); if (mig) save(); }
    document.getElementById('t-physio').setAttribute('aria-pressed', k === 'physio' ? 'true' : 'false');
    document.getElementById('t-anatomy').setAttribute('aria-pressed', k === 'anatomy' ? 'true' : 'false');
    document.getElementById('eb').textContent = CUR.name + '  ·  ' + CUR.term + '  ·  Production tracker';
    document.title = CUR.code + ' production tracker | Dr. Sharilyn Rennie';
    var path = document.getElementById('path'); path.innerHTML = '';
    CUR.path.forEach(function (p, i) { path.appendChild(h('li', {}, [h('b', { text: ('0' + (i + 1)).slice(-2) }), h('span', { text: p[0] }), h('small', { text: p[1] })])); });
    var hr = document.getElementById('headrow'); hr.innerHTML = '';
    [['No.', ''], ['Competency', '']].concat(stages().map(function (p) { return [p[1], 'c']; })).concat([['Status', '']]).forEach(function (x) { hr.appendChild(h('th', { scope: 'col', class: x[1] || null, text: x[0] })); });
    document.getElementById('fmodl').textContent = CUR.unit;
    var fm = document.getElementById('fmod'); fm.innerHTML = '';
    CUR.mods.concat([['all', 'All']]).forEach(function (o) { fm.appendChild(h('option', { value: o[0], text: o[1] })); });
    document.getElementById('vl').textContent = 'Download ' + CUR.linksFile;
    document.getElementById('fq').value = '';
    sel = null; localUrl = null; sizeTop(); draw();
    var first = Object.keys(S).filter(function (n) { return C[n]; }).sort(function (a, b) { return status(b)[1] - status(a)[1]; })[0];
    if (first) pick(first); else document.getElementById('panel').innerHTML = '<p class="empty">Pick a competency number on the left.</p>';
  }

  /* ---------------- the table ---------------- */
  var rows = document.getElementById('rows');
  function inFilter(c) {
    var mod = document.getElementById('fmod').value, ty = document.getElementById('ftype').value, q = document.getElementById('fq').value.trim().toLowerCase();
    var les = LES[c.lessons[0]];
    if (mod !== 'all' && (!les || String(les.module) !== mod)) return false;
    var lec = c.role.indexOf('lecture') > -1;
    if (ty === 'lec' && !lec) return false;
    if (ty === 'lab' && lec) return false;
    if (q && (CUR.label(c) + ' ' + c.n + ' ' + c.name + ' ' + c.topic + ' ' + c.lessons.join(' ') + ' ' + (les ? les.title : '')).toLowerCase().indexOf(q) < 0) return false;
    return true;
  }
  function draw() {
    rows.innerHTML = ''; var counts = [0, 0, 0, 0, 0, 0], total = 0, last = null;
    var list = D.comps.filter(inFilter).sort(function (a, b) {
      var la = LES[a.lessons[0]], lb = LES[b.lessons[0]];
      return (la.taught || '').localeCompare(lb.taught || '') || la.id.localeCompare(lb.id) || (parseInt(a.n.replace(/\D/g, ''), 10) - parseInt(b.n.replace(/\D/g, ''), 10));
    });
    list.forEach(function (c) {
      var les = LES[c.lessons[0]];
      if (c.lessons[0] !== last) {
        last = c.lessons[0];
        rows.appendChild(h('tr', { class: 'lesson' }, [h('td', { colspan: stages().length + 3, text: (les.id.indexOf('LAB-') === 0 ? '' : les.id + '  ·  ') + les.title + '  ·  ' + (les.taught || 'date to set') + (CUR.BUILT[les.id] ? '  ·  walkthrough built' : '') })]));
      }
      var s = st(c.n), stt = status(c.n); counts[stt[1]]++; total++;
      var tr = h('tr', { class: 'row' + (sel === c.n ? ' sel' : ''), 'data-n': c.n });
      tr.appendChild(h('td', {}, [h('button', { class: 'num', type: 'button', text: c.n, 'aria-label': 'Open ' + CUR.label(c) + ', ' + c.name, onclick: function () { pick(c.n); } })]));
      var rec = CUR.RECORDERS && CUR.RECORDERS[c.n];
      tr.appendChild(h('td', {}, [h('span', { class: 'nm', text: c.name }), h('br'), h('span', { class: 'tp', text: c.type + (c.lessons.length > 1 ? '  ·  also ' + c.lessons.slice(1).join(', ') : '') }),
        rec ? h('a', { class: 'recb', href: rec, target: '_blank', rel: 'noopener', 'aria-label': 'Record the video for ' + CUR.label(c) + ' (opens the studio)', text: s.rec ? 'Re-record' : 'Record' }) : null]));
      stages().forEach(function (p) {
        var cb = h('input', { type: 'checkbox', 'aria-label': p[1] + ', ' + CUR.label(c) });
        cb.checked = !!s[p[0]];
        cb.addEventListener('change', function () { st(c.n)[p[0]] = cb.checked; save(); draw(); if (sel === c.n) pick(c.n, true); });
        tr.appendChild(h('td', { class: 'c' }, [cb]));
      });
      tr.appendChild(h('td', {}, [h('span', { class: 'chip s' + stt[1], text: stt[0] })]));
      rows.appendChild(tr);
    });
    document.getElementById('sum').textContent = total + ' competencies  ·  ' + (total - counts[0]) + ' scripted  ·  ' + (counts[3] + counts[4] + counts[5]) + ' recorded  ·  ' + counts[4] + ' made, not uploaded  ·  ' + counts[5] + ' live';
  }

  /* ---------------- the panel ---------------- */
  var panel = document.getElementById('panel');
  async function pick(n, quiet) {
    sel = n; Array.prototype.forEach.call(rows.querySelectorAll('tr.row'), function (r) { r.classList.toggle('sel', r.getAttribute('data-n') === n); });
    var mine = CK, c = C[n], les = LES[c.lessons[0]], bf = builtFor(n, les), B = bf[1], L = await loadLesson(bf[0]);
    if (mine !== CK) return;
    var mi = mechFor(n, L), m = mi > -1 ? L.mechanisms[mi] : null, s = st(n);
    var own = bf[0] === n, q = (!own && mi > -1) ? '?m=' + (mi + 1) : '';
    if (!s.file) { s.file = CUR.file(c, L, own ? -1 : mi); save(); }
    var recorder = CUR.RECORDERS && CUR.RECORDERS[n], studio = recorder || (B ? B.studio + q : s.studio), lesson = B ? B.lesson + q : s.wsurl;
    panel.innerHTML = '';
    panel.appendChild(h('p', { class: 'eyebrow', text: CUR.label(c) + '  ·  ' + (les.id.indexOf('LAB-') === 0 ? '' : les.id + ' ') + les.title }));
    panel.appendChild(h('h2', { text: c.name }));
    panel.appendChild(h('p', { class: 'stmt', text: c.stmt }));
    var meta = [h('span', { text: 'Taught ' + (les.taught || 'date to set') + (les.how ? ' (' + les.how + ')' : '') }), h('span', { text: les.exam || '' })];
    if (c.labdate) meta.push(h('span', { text: 'Lab ' + c.labdate + (c.practical ? ', ' + c.practical : '') }));
    meta.push(h('span', { text: c.type + (c.dok ? '  ·  DOK ' + c.dok : '') + (c.yield ? '  ·  ' + c.yield + ' yield' : '') }));
    meta.push(h('span', { class: 'chip s' + status(n)[1], text: status(n)[0] }));
    panel.appendChild(h('p', { class: 'meta' }, meta));
    if (c.note) panel.appendChild(h('p', { class: 'note', text: c.note }));

    /* video */
    panel.appendChild(h('h3', { text: 'Video' }));
    var player = h('div', { class: 'player' });
    if (s.up && s.url) player.appendChild(h('iframe', { src: embed(s.url), title: 'Video for ' + CUR.label(c), allowfullscreen: '', loading: 'lazy' }));
    else if (localUrl && localUrl.k === CK + n) player.appendChild(h('video', { src: localUrl.url, controls: '' }));
    else player.appendChild(h('p', { text: s.final ? 'Made, not uploaded yet. Pick the file below to watch it here.' : 'No video yet.' }));
    panel.appendChild(player);
    var lf = h('input', { type: 'file', accept: 'video/*', hidden: '', 'aria-label': 'Video file' });
    lf.addEventListener('change', function () { var f = lf.files[0]; if (!f) return; if (localUrl) URL.revokeObjectURL(localUrl.url); localUrl = { k: CK + n, url: URL.createObjectURL(f) }; s.file = f.name; s.final = true; save(); draw(); pick(n, true); });
    panel.appendChild(h('div', { class: 'links' }, [
      studio ? h('a', { class: 'btn', href: studio, target: '_blank', rel: 'noopener', text: recorder ? 'Record: script and recorder' : 'Open the studio' }) : h('span', { class: 'btn ghost', 'aria-disabled': 'true', text: 'Studio: add its link below' }),
      lesson ? h('a', { class: 'btn ghost', href: lesson, target: '_blank', rel: 'noopener', text: CUR.stages ? 'Open the walkthrough' : 'Open the worksheet' }) : h('span', { class: 'btn ghost', 'aria-disabled': 'true', text: CUR.stages ? 'Walkthrough: not built' : 'Worksheet: not built' }),
      B && B.sheet ? h('a', { class: 'btn ghost', href: B.sheet, target: '_blank', rel: 'noopener', text: 'Notes sheet' }) : null,
      s.doc ? h('a', { class: 'btn ghost', href: s.doc, target: '_blank', rel: 'noopener', text: 'Script doc' }) : null,
      h('button', { class: 'btn ghost', type: 'button', text: 'Watch a file from this computer', onclick: function () { lf.click(); } }), lf
    ]));

    /* stages and fields */
    panel.appendChild(h('h3', { text: 'Where it stands' }));
    var ch = h('div', { class: 'checks' });
    stages().forEach(function (p) {
      var id = 'k-' + p[0], cb = h('input', { type: 'checkbox', id: id }); cb.checked = !!s[p[0]];
      cb.addEventListener('change', function () { s[p[0]] = cb.checked; save(); draw(); pick(n, true); });
      ch.appendChild(h('label', { for: id }, [cb, p[1]]));
    });
    panel.appendChild(ch);
    function field(id, label, val, type, onset, ph) {
      var inp = h('input', { type: type || 'text', id: id, placeholder: ph || '' }); inp.value = val || '';
      inp.addEventListener('change', function () { onset(inp.value.trim()); save(); draw(); pick(n, true); });
      return h('div', { class: 'field' }, [h('label', { for: id, text: label }), inp]);
    }
    panel.appendChild(field('f-file', 'Video file name', s.file, 'text', function (v) { s.file = v; }));
    panel.appendChild(field('f-url', 'YouTube link (unlisted). Paste it and it is marked uploaded.', s.url, 'url', function (v) { s.url = v; s.up = !!v; }, 'https://youtu.be/...'));
    if (s.url) {
      var code = h('input', { type: 'text', id: 'f-emb', readonly: '' }); code.value = embed(s.url);
      panel.appendChild(h('div', { class: 'field' }, [h('label', { for: 'f-emb', text: 'Embed link (goes into ' + CUR.linksFile + ' automatically)' }), h('div', { class: 'copy' }, [code, h('button', { class: 'btn ghost', type: 'button', text: 'Copy', onclick: function () { code.select(); try { navigator.clipboard.writeText(code.value); } catch (e) { document.execCommand('copy'); } } })])]));
    }
    if (!B) {
      panel.appendChild(field('f-studio', 'Studio page link', s.studio, 'url', function (v) { s.studio = v; }, 'https://...'));
      panel.appendChild(field('f-ws', CUR.stages ? 'Walkthrough link' : 'Worksheet link', s.wsurl, 'url', function (v) { s.wsurl = v; if (v) s[CUR.stages ? 'walk' : 'ws'] = true; }, 'https://...'));
    }
    panel.appendChild(field('f-notes', 'Notes to self', s.notes, 'text', function (v) { s.notes = v; }));

    /* outline */
    panel.appendChild(h('h3', { text: 'Video outline' }));
    var dl = h('dl', { class: 'steps' }), k = 0;
    function row(t, small, list) { k++; dl.appendChild(h('dt', { text: ('0' + k).slice(-2) })); var dd = h('dd', {}, [h('strong', { text: t }), small ? h('small', { text: small }) : null]); if (list && list.length) dd.appendChild(h('ul', { class: 'out' }, list.map(function (x) { return h('li', { text: x }); }))); dl.appendChild(dd); }
    row('Opener', CUR.label(c) + ', its name, and "You should be able to..."');
    if (CK === 'anatomy') {
      row('Teach', 'One idea per screen: your images, the 3D figure, comparisons. Arrows point at each structure as you name it.');
      if (c.labdate || c.labtopic) row('In lab', 'What to find' + (c.labtopic ? ' in ' + c.labtopic : '') + ', shown on your Loops and Rounds answer images');
    } else if (m) {
      if (m.basics) row('The basic science first', m.basics.title, m.basics.steps.map(function (x) { return x.t; }));
      else row('The basic science first', 'One idea at a time', m.points.map(function (t) { var d = document.createElement('div'); d.innerHTML = t; return d.textContent; }));
      row('Walk through the mechanism', m.title, m.steps.map(function (x) { return x.t; }));
      row('Predict, then run it', m.predict.q);
      row('When this goes wrong in patients', 'Each condition animated', m.patho.map(function (x) { return x.name + (x.scene ? '  (animated)' : ''); }));
    } else {
      row('The basic science first', 'Principle before example: shown, not listed');
      row('Walk through the mechanism', 'Cause and effect, step by step, with arrows and callouts');
      row('Predict, then run it', 'One change, students predict, then watch');
      row('When this goes wrong in patients', 'At least two conditions or drugs, each shown');
    }
    if (c.clin) row('In lab', c.clin);
    row('Practice question 1 (DOK 2)', 'Why the right answer is right, why each wrong answer is wrong');
    row('Practice question 2 (DOK 3)', 'Same pattern, then a study tip');
    if (CK === 'anatomy') row('Note sheet line', 'If the note sheet has a chart for this competency, tell students to fill it in');
    row('Draw it from memory', 'Two different drawing prompts');
    panel.appendChild(dl);

    panel.appendChild(h('h3', { text: CK === 'anatomy' ? 'What students use with the video' : 'Walkthrough students play after the video' }));
    if (CK === 'anatomy') {
      panel.appendChild(h('div', { class: 'card' }, les.materials && les.materials.length ? [h('p', { text: 'Already built for this lesson:' }), h('ul', { class: 'out' }, les.materials.map(function (x) { return h('li', { text: x }); }))] : [h('p', { text: 'No study materials are listed for this lesson yet.' })]));
    } else {
      panel.appendChild(h('div', { class: 'card' }, m ? [
        h('p', { text: 'Uses the same diagrams as the video. Students predict, run it, write what actually happened, then watch each patient condition.' }),
        m.lab ? h('p', { text: 'Hands-on activity: ' + ({ cross: 'send oxygen, sodium and glucose across by the right path', rate: 'raise the outside concentration and find which path stops speeding up', loops: 'the loop explorer, where students pick loops (blood glucose, temperature, blood pressure and heart rate, CO\u2082) and watch all seven parts fill in' }[m.lab] || m.lab) + '.' }) : null
      ] : [h('p', { text: 'Not built yet. It will follow the L07 pattern: the video\'s diagrams, a prediction, a run, a written fix, and the patient conditions.' })]));
    }
    if (CUR.stages) {
      panel.appendChild(h('h3', { text: 'Everything this competency needs' }));
      var need = [['script', 'Video script'], ['final', 'Walkthrough lecture video, recorded'], ['walk', 'Walkthrough: predict, run it, fix it, patient conditions'], ['sheet', 'Note sheet PDF: video items, walkthrough items, two practice questions, two drawings'], ['plan', 'Instructor key and clinical correlations plan (kept out of the public repo)'], ['pkt', 'Note sheet added to the module packet']];
      panel.appendChild(h('ul', { class: 'out' }, need.map(function (x) { return h('li', { text: (s[x[0]] ? 'Done: ' : 'To do: ') + x[1] }); })));
    }
    if (!quiet) panel.scrollTop = 0;
  }

  /* ---------------- export, import, links file ---------------- */
  function download(name, text, type) { var u = URL.createObjectURL(new Blob([text], { type: type })), a = h('a', { href: u, download: name }); document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 10000); }
  document.getElementById('exp').addEventListener('click', function () { download(CUR.code.replace(' ', '').toLowerCase() + '-tracker.json', JSON.stringify(S, null, 2), 'application/json'); });
  var impf = document.getElementById('impf');
  document.getElementById('imp').addEventListener('click', function () { impf.click(); });
  impf.addEventListener('change', function () { var f = impf.files[0]; if (!f) return; f.text().then(function (t) { try { S = JSON.parse(t); save(); draw(); if (sel) pick(sel); document.getElementById('sum').textContent = 'Imported into the ' + CUR.code + ' board.'; } catch (e) { document.getElementById('sum').textContent = 'That file could not be read.'; } impf.value = ''; }); });
  document.getElementById('vl').addEventListener('click', function () {
    var out = {}; Object.keys(S).forEach(function (n) { if (S[n].up && S[n].url) out[n] = embed(S[n].url); });
    download(CUR.linksFile, '/* ' + CUR.name + ' video links, made by the production tracker. Upload it to replace the old file. */\nwindow.' + CUR.linksKey + ' = ' + JSON.stringify(out, null, 2) + ';\n', 'text/javascript');
    document.getElementById('sum').textContent = Object.keys(out).length + ' links saved to ' + CUR.linksFile + '. ' + CUR.linksWhere;
  });
  ['fmod', 'ftype', 'fq'].forEach(function (id) { document.getElementById(id).addEventListener(id === 'fq' ? 'input' : 'change', draw); });
  document.getElementById('t-physio').addEventListener('click', function () { if (CK !== 'physio') useCourse('physio'); });
  document.getElementById('t-anatomy').addEventListener('click', function () { if (CK !== 'anatomy') useCourse('anatomy'); });
  function sizeTop() { document.getElementById('wrap').style.setProperty('--top', (document.querySelector('header').offsetHeight + document.getElementById('bar').offsetHeight) + 'px'); }
  window.addEventListener('resize', sizeTop);
  var start = 'physio'; try { start = localStorage.getItem('bio-tracker-course') || 'physio'; } catch (e) { }
  useCourse(COURSES[start] ? start : 'physio');
})();
