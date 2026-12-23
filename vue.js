/* Couronne — affichage. */
(function () {
  'use strict';
  var J = window.Jeu, AN = J.AN;
  function A(a) { return window.Noyau.act(a); } function Se(s) { return window.Noyau.sel(s); }
  function carte(k, x, at) { var t = at ? 'button' : 'div'; return '<' + t + ' class="c an ' + k + ' ' + (x || '') + '"' + (at || '') + '><span class="em">' + AN[k].e + '</span><span class="p">' + AN[k].n + '</span></' + t + '>'; }
  function rend(c) {
    var G = c.G, R = c.R, me = c.me, S = c.S, o = '', t = '', ac = '', mine = '', msg, pv = R.phase === 'pouvoir' && c.actif, k = R.carte;
    function rangee(p) {
      return '<div class="rangee">' + (R.rang[p].map(function (x, i) {
        var at = '', on = S.q === p && S.i === i;
        if (pv && k === 'sin' && p !== me) at = A({ t: 'singe', q: p, i: i });
        if (pv && k === 'cro') at = A({ t: 'croc', q: p, i: i, d: R.pile[0].length <= R.pile[1].length ? 0 : 1 });
        if (pv && k === 'cra' && R.rang[p].length > 1) at = S.q === p && !on ? A({ t: 'crabe', q: p, i: S.i, j: i }) : Se('i:' + p + ':' + i);
        return carte(x, (at ? 'can ' : '') + (on ? 'on ' : '') + (R.der && R.der[0] === p && R.der[1] === i ? 'neuf' : ''), at);
      }).join('') || '<div class="c vide"></div>') + '</div>';
    }
    function cour(p) { var n = G.totals[p]; return n ? (n > 1 ? '👑' : '½ 👑') : '–'; }
    G.seats.forEach(function (s, p) { if (p !== me) o += '<div class="opp large' + (R.turn === p ? ' turn' : '') + '"><div class="nm"><span>' + c.nom(p) + '</span><em>' + cour(p) + '</em></div>' + rangee(p) + '</div>'; });
    if (R.phase !== 'over') {
      var pio = c.actif && R.phase === 'piocher';
      t = '<div class="rang piles">' + [0, 1].map(function (d) { var h = (S.per ? S.k : pio) && R.pile[d].length; return '<div class="pose"><button class="c dos' + (h ? ' can' : '') + '"' + (h ? A(S.per ? { t: 'perro', d: d, k: S.k } : { t: 'pio', d: d }) : ' disabled') + ' aria-label="Pile ' + (d + 1) + '">?</button><small>' + R.pile[d].length + ' cartes</small></div>'; }).join('') + (k && (R.phase === 'carte' || R.phase === 'gain') ? '<div class="pose">' + carte(k, 'neuf') + '<small>piochée</small></div>' : '') + '</div>';
      if (k) t += '<div class="encart"><small>' + AN[k].n + ' : ' + AN[k].d + '</small></div>';
    }
    if (R.phase === 'over') msg = 'Manche terminée';
    else if (!c.actif) msg = 'Au tour de ' + c.nom(R.turn) + '…';
    else if (R.phase === 'piocher') msg = R.refus ? 'Pioche encore : cette fois, tu dois la garder' : 'Choisis une pile';
    else if (R.phase === 'carte' || R.phase === 'gain') msg = 'De quel côté de ta rangée ?';
    else msg = { cra: S.q == null ? 'Quelle carte déplaces-tu ?' : 'Touche la place où elle doit aller', cro: 'Quelle carte renvoies-tu ?', sin: 'Contre quelle carte adverse ?', per: S.k ? AN[S.k].n + ' : sur quelle pile ?' : 'Quel animal annonces-tu ?' }[k];
    if (me >= 0) {
      mine = '<div class="titreMain">Ta rangée · ' + cour(me) + '</div>' + rangee(me);
      if (c.actif) {
        if (R.phase === 'carte' || R.phase === 'gain') ac = '<button class="btn sun"' + A({ t: 'pose', c: 'g' }) + '>← À gauche</button><button class="btn sun"' + A({ t: 'pose', c: 'd' }) + '>À droite →</button>' + (R.phase === 'carte' && !R.refus ? '<button class="btn ghost"' + A({ t: 'refuse', d: 0 }) + '>Refuser et repiocher</button>' : '');
        if (pv) ac = (k === 'per' ? '<div class="annonces">' + J.K.map(function (x) { return '<button class="an-b' + (S.k === x ? ' on' : '') + '" aria-label="' + AN[x].n + '"' + Se('k:' + x) + '>' + AN[x].e + '</button>'; }).join('') + '</div>' : '') + '<button class="btn ghost"' + A({ t: 'passe' }) + '>Ne pas utiliser le pouvoir</button>';
      }
    }
    return { sous: 'Deux demi-couronnes pour gagner', opps: o, table: t, msg: msg, mine: mine, actions: ac,
      bilan: R.phase === 'over' ? '<p>' + (R.gagnant === me ? 'Tu formes' : c.nom(R.gagnant) + ' forme') + ' une alliance : ' + { quatre: 'quatre animaux identiques', pieuvre: 'la pieuvre et trois paires', lion: 'le lion et sept animaux différents' }[R.alliance] + '.</p>' + rangee(R.gagnant) : '' };
  }
  window.Vue = { rend: rend, sel: function (S, s) { var x = s.split(':'); if (x[0] === 'k') { S.k = x[1]; S.per = 1; } else if (S.q === +x[1] && S.i === +x[2]) { S.q = S.i = null; } else { S.q = +x[1]; S.i = +x[2]; } },
    hero: function () { return ['lio', 'lio', 'cam', 'lio'].map(function (x) { return carte(x); }).join(''); },
    regles: '<h4>But</h4><p>Former une alliance dans ta rangée pour gagner une demi-couronne. Deux demi-couronnes font la victoire. Si les trois demi-couronnes sont déjà distribuées, la manche suivante donne la couronne entière.</p><h4>Les alliances</h4><ul><li>4 animaux identiques côte à côte ;</li><li>avec une pieuvre : 3 paires différentes ;</li><li>avec un lion : 7 animaux différents.</li></ul><h4>À ton tour</h4><p>Révèle la carte du dessus d\'une pile. Garde-la, à gauche ou à droite de ta rangée, puis utilise son pouvoir si tu veux. Ou refuse-la : elle repart sous une pile et tu dois garder la suivante.</p><h4>Les animaux (8 de chaque)</h4><ul>' + J.K.map(function (k) { return '<li>' + AN[k].e + ' <b>' + AN[k].n + '</b> : ' + AN[k].d + '</li>'; }).join('') + '</ul>' };
})();
