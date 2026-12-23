/* Couronne — moteur pur. Aligner quatre animaux identiques ; chaque animal a un pouvoir. */
(function (root, f) { var x = f(); if (typeof module !== 'undefined' && module.exports) module.exports = x; else root.Jeu = x; })(this, function () {
  'use strict';
  function rnd(n) { return Math.floor(Math.random() * n); }
  function melange(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function serie(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  var AN = { cam: { e: '🦎', n: 'Caméléon', d: 'Joker : il compte comme l\'animal de ton choix. Deux caméléons dans la même rangée repartent tous les deux.' }, cra: { e: '🦀', n: 'Crabe', d: 'Déplace une carte dans n\'importe quelle rangée.' },
    ber: { e: '🐚', n: 'Bernard-l\'ermite', d: 'Si tu as un crabe ou un caméléon, tu rejoues.' }, cro: { e: '🐊', n: 'Crocodile', d: 'Renvoie une carte de n\'importe quelle rangée sous une pile.' }, sin: { e: '🐒', n: 'Singe', d: 'Échange ce singe contre une carte adverse.' },
    per: { e: '🦜', n: 'Perroquet', d: 'Devine le prochain animal d\'une pile : si c\'est juste, tu le gardes.' }, lio: { e: '🦁', n: 'Lion', d: 'Avec lui, 7 animaux différents dans ta rangée font gagner.' }, pou: { e: '🐙', n: 'Pieuvre', d: 'Avec elle, 3 paires différentes font gagner.' } };
  var K = Object.keys(AN);
  function newRound(G) {
    var d = []; K.forEach(function (k) { for (var i = 0; i < 8; i++) d.push(k); }); melange(d);
    var t = G.mem.prem == null ? rnd(G.n) : (G.mem.prem + 1) % G.n; G.mem.prem = t;
    G.R = { phase: 'piocher', turn: t, pile: [d.slice(0, 32), d.slice(32)], rang: G.seats.map(function () { return []; }), carte: null, refus: 0, der: null, tours: 0 };
  }
  function attend(G) { return G.R.phase === 'over' ? [] : [G.R.turn]; }
  function paires(r) {      // nombre maximal de paires d'animaux différents, sans réutiliser une carte
    function rec(i, vus) { if (i >= r.length - 1) return 0; var m = rec(i + 1, vus), a = r[i], b = r[i + 1], k = a === b && a !== 'cam' ? a : a === 'cam' ? b : b === 'cam' ? a : null; if (k && k !== 'cam' && vus.indexOf(k) < 0) m = Math.max(m, 1 + rec(i + 2, vus.concat(k))); return m; }
    return rec(0, []);
  }
  function distinct(r) { return r.filter(function (k, i) { return r.indexOf(k) === i; }).length; }
  function quatre(r) { var m = 0; for (var i = 0; i + 4 <= r.length; i++) K.forEach(function (k) { if (k !== 'cam') m = Math.max(m, r.slice(i, i + 4).filter(function (x) { return x === k || x === 'cam'; }).length); }); return m; }
  function alliance(r) { if (quatre(r) === 4) return 'quatre'; if (r.indexOf('pou') >= 0 && paires(r) >= 3) return 'pieuvre'; if (r.indexOf('lio') >= 0 && distinct(r) >= 7) return 'lion'; return null; }
  function sous(R, d, k) { R.pile[d].unshift(k); }
  function nom(G, p) { return G.seats[p].name.replace(/[<&]/g, ''); }
  function verifie(G) {
    var R = G.R, i, p, a;
    R.rang.forEach(function (r, q) { if (r.filter(function (k) { return k === 'cam'; }).length >= 2) { R.rang[q] = r.filter(function (k) { return k !== 'cam'; }); sous(R, 0, 'cam'); sous(R, 1, 'cam'); G.note += ' Deux caméléons chez ' + nom(G, q) + ' : ils s\'en vont.'; } });
    for (i = 0; i < G.n; i++) {
      p = (R.turn + i) % G.n; a = alliance(R.rang[p]);
      if (a) {
        var dem = G.totals.reduce(function (x, y) { return x + y; }, 0), g = G.seats.map(function (s, q) { return q === p ? (dem >= 3 ? 2 : 1) : 0; });
        R.phase = 'over'; R.gagnant = p; R.alliance = a; G.rounds.push(g); G.totals = G.totals.map(function (t, q) { return t + g[q]; }); G.over = G.totals[p] >= 2; return true;
      }
    }
    return false;
  }
  function suite(G) { var R = G.R; if (R.phase === 'over' || verifie(G)) return; if (R.rejoue) R.rejoue = 0; else { R.turn = (R.turn + 1) % G.n; R.tours++; } R.phase = 'piocher'; R.carte = null; R.refus = 0; R.der = null;
    if (R.pile[0].length + R.pile[1].length < 2) { R.rang.forEach(function (r, q) { while (r.length > 3) sous(R, q % 2, r.shift()); }); G.note += ' Les piles sont presque vides : chacun ne garde que ses 3 dernières cartes.'; } }
  function pouvoir(G) {      // après la pose : ouvre la phase du pouvoir s'il y a un choix à faire
    var R = G.R, p = R.turn, k = R.carte; if (verifie(G)) return;
    if (k === 'ber' && R.rang[p].some(function (x) { return x === 'cra' || x === 'cam'; })) { R.rejoue = 1; G.note = nom(G, p) + ' rejoue grâce au bernard-l\'ermite.'; suite(G); return; }
    if (k === 'cra' && R.rang.some(function (r) { return r.length > 1; }) || k === 'cro' || k === 'sin' && R.rang.some(function (r, q) { return q !== p && r.length; }) || k === 'per' && R.pile[0].length + R.pile[1].length) { R.phase = 'pouvoir'; return; }
    suite(G);
  }
  function act(G, p, a) {
    var R = G.R, r = R.rang[p], x, z;
    if (!a) return false;
    if (R.phase === 'piocher' && a.t === 'pio') { if (!R.pile[a.d] || !R.pile[a.d].length) return false; R.carte = R.pile[a.d].pop(); R.phase = 'carte'; if (!R.refus) G.note = ''; return true; }
    if (R.phase === 'carte' && a.t === 'refuse') { if (R.refus || (a.d !== 0 && a.d !== 1)) return false; sous(R, a.d, R.carte); G.note = nom(G, p) + ' refuse : ' + AN[R.carte].n + '.'; R.carte = null; R.refus = 1; R.phase = 'piocher'; return true; }
    if ((R.phase === 'carte' || R.phase === 'gain') && a.t === 'pose') {
      if (a.c === 'g') { r.unshift(R.carte); R.pos = 0; } else if (a.c === 'd') { r.push(R.carte); R.pos = r.length - 1; } else return false;
      R.der = [p, R.pos]; if (R.phase === 'gain') { suite(G); return true; }
      G.note = nom(G, p) + ' pose : ' + AN[R.carte].n + '.'; pouvoir(G); return true;
    }
    if (R.phase !== 'pouvoir') return false;
    if (a.t === 'passe') { suite(G); return true; }
    if (R.carte === 'cra' && a.t === 'crabe') { x = R.rang[a.q]; if (!x || !x[a.i] || !x[a.j] || a.i === a.j) return false; z = x.splice(a.i, 1)[0]; x.splice(a.j, 0, z); G.note = nom(G, p) + ' déplace une carte chez ' + nom(G, a.q) + '.'; suite(G); return true; }
    if (R.carte === 'cro' && a.t === 'croc') { x = R.rang[a.q]; if (!x || !x[a.i] || (a.d !== 0 && a.d !== 1)) return false; z = x.splice(a.i, 1)[0]; sous(R, a.d, z); G.note = nom(G, p) + ' croque : ' + AN[z].n + ' de ' + nom(G, a.q) + '.'; suite(G); return true; }
    if (R.carte === 'sin' && a.t === 'singe') { x = R.rang[a.q]; if (a.q === p || !x || !x[a.i]) return false; z = x[a.i]; x[a.i] = 'sin'; r[R.pos] = z; G.note = nom(G, p) + ' échange son singe contre : ' + AN[z].n + ' de ' + nom(G, a.q) + '.'; suite(G); return true; }
    if (R.carte === 'per' && a.t === 'perro') {
      if (!R.pile[a.d] || !R.pile[a.d].length || !AN[a.k]) return false;
      z = R.pile[a.d].pop(); if (z === a.k) { G.note = nom(G, p) + ' devine juste : ' + AN[z].n + ' !'; R.carte = z; R.phase = 'gain'; return true; }
      sous(R, a.d, z); G.note = nom(G, p) + ' annonce ' + AN[a.k].n + ', raté : ' + AN[z].n + '.'; suite(G); return true;
    }
    return false;
  }
  /* ---------- Ordinateur ---------- */
  function valeur(r) {
    if (r.filter(function (k) { return k === 'cam'; }).length > 1) r = r.filter(function (k) { return k !== 'cam'; });
    if (alliance(r)) return 100;
    var q = quatre(r.length < 4 ? r.concat(['', '', '', '']) : ['', ''].concat(r, ['', ''])), pr = paires(r), d = distinct(r), v = [0, 0, 2.5, 9][q] || 0, i;
    for (i = 0; i < r.length; i++) K.forEach(function (k) { if (r.slice(i, i + 5).filter(function (x) { return x === k || x === 'cam'; }).length >= 4) v = Math.max(v, 8); });
    return v + (pr >= 3 ? 6 : pr * 1.2) + (r.indexOf('pou') >= 0 ? .6 + pr * 1.4 : 0) + (d >= 6 ? 4 : d >= 5 ? 1.5 : d * .15) + (r.indexOf('lio') >= 0 ? .4 + Math.max(0, d - 3) * 1.2 : 0) + (r.indexOf('cam') >= 0 ? 1.8 : 0);
  }
  function note(G, p, rg) { var m = 0; rg.forEach(function (r, q) { if (q !== p) m = Math.max(m, valeur(r)); }); return valeur(rg[p]) - m * .7; }
  function copie(rg) { return rg.map(function (r) { return r.slice(); }); }
  function options(G, p) {      // toutes les suites possibles d'un pouvoir, notées
    var R = G.R, o = [{ a: { t: 'passe' }, v: note(G, p, R.rang) }];
    R.rang.forEach(function (r, q) { r.forEach(function (k, i) {
      var c;
      if (R.carte === 'cra') r.forEach(function (y, j) { if (i !== j) { c = copie(R.rang); c[q].splice(j, 0, c[q].splice(i, 1)[0]); o.push({ a: { t: 'crabe', q: q, i: i, j: j }, v: note(G, p, c) }); } });
      if (R.carte === 'cro') { c = copie(R.rang); c[q].splice(i, 1); o.push({ a: { t: 'croc', q: q, i: i, d: rnd(2) }, v: note(G, p, c) }); }
      if (R.carte === 'sin' && q !== p) { c = copie(R.rang); c[q][i] = 'sin'; c[p][R.pos] = k; o.push({ a: { t: 'singe', q: q, i: i }, v: note(G, p, c) }); }
    }); });
    return o;
  }
  function max(o) { return o.reduce(function (a, b) { return b.v > a.v ? b : a; }); }
  /* Niveau fort : les meilleurs coups sont essayés sur des piles mélangées au hasard. */
  function bot(G, p) {
    var R = G.R; if (G.seats[p].bot < 3 || R.phase === 'piocher' || R.carte === 'per' && R.phase === 'pouvoir') return simple(G, p);
    var l = simple(G, p, true).sort(function (a, b) { return b.v - a.v; }).slice(0, 4), pts = l.map(function () { return 0; }), base = JSON.stringify(G), i;
    if (l.length < 2) return l[0].a;
    for (i = 0; i < 10; i++) {
      var d = melange(R.pile[0].concat(R.pile[1])), n0 = R.pile[0].length;
      l.forEach(function (x, k) {
        var g = JSON.parse(base), n = 0; g.R.pile = [d.slice(0, n0), d.slice(n0)]; g.seats.forEach(function (z) { z.bot = 1; });
        act(g, p, x.a); while (g.R.phase !== 'over' && n++ < 6 * g.n) act(g, g.R.turn, simple(g, g.R.turn));
        pts[k] += g.R.phase === 'over' ? (g.R.gagnant === p ? 1 : 0) : .33;
      });
    }
    pts = pts.map(function (v, k) { return v - k * .3; }); return l[pts.indexOf(Math.max.apply(null, pts))].a;
  }
  function simple(G, p, liste) {
    var R = G.R, niv = G.seats[p].bot, br = niv === 1 ? 5 : niv === 2 ? 1.2 : .1;
    function bruit(o) { if (liste) return o; o.forEach(function (x) { if (x.v < 90) x.v += Math.random() * br; }); return max(o).a; }
    if (R.phase === 'piocher') { var d = rnd(2); return { t: 'pio', d: R.pile[d].length ? d : 1 - d }; }
    if (R.phase === 'carte' || R.phase === 'gain') {
      var o = ['g', 'd'].map(function (c) {
        var g = { n: G.n, seats: G.seats, R: { rang: copie(R.rang), carte: R.carte, pos: 0 } }, r = g.R.rang[p]; if (c === 'g') r.unshift(R.carte); else { r.push(R.carte); g.R.pos = r.length - 1; }
        return { a: { t: 'pose', c: c }, v: (niv > 1 && R.phase === 'carte' ? max(options(g, p)).v : note(g, p, g.R.rang)) + (R.carte === 'ber' && r.some(function (x) { return x === 'cra' || x === 'cam'; }) ? 1.5 : 0) + (R.carte === 'per' ? .4 : 0) };
      });
      if (R.phase === 'carte' && !R.refus) o.push({ a: { t: 'refuse', d: rnd(2) }, v: note(G, p, R.rang) + (niv === 1 ? -1 : 1.1) });
      return bruit(o);
    }
    if (R.carte === 'per') {
      var vis = {}; K.forEach(function (k) { vis[k] = 8; }); R.rang.forEach(function (r) { r.forEach(function (k) { vis[k]--; }); });
      var b = K.map(function (k) { return { a: k, v: vis[k] + valeur(R.rang[p].concat(k)) * .3 }; }); d = rnd(2); return { t: 'perro', d: R.pile[d].length ? d : 1 - d, k: bruit(b) };
    }
    return bruit(options(G, p));
  }
  return { id: 'couronne', nom: 'Couronne', format: 1, AN: AN, K: K, bots: function (m) { return m === 'solo' ? [1, 2, 3, 4] : [0, 1, 2, 3]; }, botsDefaut: function (m) { return m === 'solo' ? 2 : 1; },
    texteSolo: '2 à 5 joueurs, trois niveaux', texteOnline: 'À deux, avec des ordinateurs en plus si tu veux', options: [], delai: function (G) { return G.R.phase === 'piocher' ? 700 : 1400; },
    newRound: newRound, attend: attend, act: act, bot: bot, alliance: alliance, paires: paires,
    winners: function (G) { var m = Math.max.apply(null, G.totals); return serie(G.n).filter(function (p) { return G.totals[p] === m; }); } };
});
