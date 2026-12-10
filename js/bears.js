/*
 * THE DANCING BEAR REVUE
 * Hand-assembled, artisanal, procedurally-costumed SVG bears.
 * Each limb is its own group so the CSS choreographer can make it boogie.
 */
(function () {
  'use strict';

  var FURS = {
    brown:  { fur: '#8b5a2b', belly: '#d9a86c', muzzle: '#e8c49a', ear: '#d98c8c' },
    honey:  { fur: '#c98a2e', belly: '#f2d29b', muzzle: '#f7e2bd', ear: '#e79a9a' },
    polar:  { fur: '#f3f1ea', belly: '#ffffff', muzzle: '#ffffff', ear: '#f2b8c6' },
    grizzly:{ fur: '#5b3a22', belly: '#a8754a', muzzle: '#c99c70', ear: '#c97a7a' },
    panda:  { fur: '#f6f6f6', belly: '#ffffff', muzzle: '#ffffff', ear: '#1b1b1b', limbs: '#1b1b1b', patches: true },
    pink:   { fur: '#ff8fc8', belly: '#ffd1ea', muzzle: '#ffe4f2', ear: '#ff4fa8' },
    gold:   { fur: '#e0b23a', belly: '#fff1a8', muzzle: '#fff6cc', ear: '#ff9a3c', shiny: true },
    blue:   { fur: '#4a7bd8', belly: '#aac6ff', muzzle: '#d6e4ff', ear: '#ff8fc8' }
  };

  var CAST = [
    { name: 'Bearnadette', title: 'Headlining Showgirl', fur: 'pink', hat: 'feathers', outfit: 'tutu', prop: 'fan' },
    { name: 'Elvis Bearsley', title: 'The King of Rock ’n’ Bear', fur: 'brown', hat: 'pompadour', outfit: 'jumpsuit', prop: 'mic', glasses: true },
    { name: 'The Great Ursini', title: 'Illusionist Extraordinaire', fur: 'grizzly', hat: 'tophat', outfit: 'cape', prop: 'wand' },
    { name: 'Lucky Lou', title: 'Blackjack Dealer (Polar)', fur: 'polar', hat: 'visor', outfit: 'vest', prop: 'cards' },
    { name: 'Bubbles', title: 'Champagne Chanteuse', fur: 'panda', hat: 'tiara', outfit: 'gown', prop: 'champagne' },
    { name: 'Ol’ Blue Paws', title: 'Lounge Crooner', fur: 'honey', hat: 'fedora', outfit: 'bowtie', prop: 'mic' },
    { name: 'Jackpot Jr.', title: 'Golden Cub (Do Not Touch)', fur: 'gold', hat: 'crown', outfit: 'bowtie', prop: 'coin' }
  ];

  var uid = 0;

  function pick(a) { return a[(Math.random() * a.length) | 0]; }

  function hatSVG(type, f) {
    switch (type) {
      case 'tophat':
        return '<g class="acc"><rect x="41" y="-6" width="38" height="30" rx="3" fill="#111"/><rect x="41" y="14" width="38" height="6" fill="#c8102e"/>' +
          '<rect x="31" y="22" width="58" height="6" rx="3" fill="#111"/><circle cx="72" cy="4" r="2" fill="#fff" opacity=".5"/></g>';
      case 'fedora':
        return '<g class="acc"><path d="M30 28 Q60 18 90 28 Q86 32 60 30 Q34 32 30 28Z" fill="#2b2b44"/>' +
          '<path d="M40 27 Q42 4 60 6 Q78 4 80 27 Z" fill="#33335a"/><path d="M41 21 L79 21 L80 26 L40 26Z" fill="#ffd400"/>' +
          '<path d="M54 8 Q60 14 66 8" stroke="#1c1c33" stroke-width="2" fill="none"/></g>';
      case 'feathers':
        var s = '<g class="acc feathers">';
        var cols = ['#ff2bd6', '#ffffff', '#ffe600', '#00f0ff', '#ff2bd6', '#ffffff', '#ffe600'];
        for (var i = 0; i < 7; i++) {
          var a = -60 + i * 20;
          s += '<ellipse cx="60" cy="-6" rx="7" ry="26" fill="' + cols[i] + '" stroke="#ff9ad5" stroke-width="1" transform="rotate(' + a + ' 60 22)"/>';
        }
        return s + '<path d="M34 26 Q60 10 86 26" stroke="#ffd700" stroke-width="5" fill="none"/>' +
          '<circle cx="60" cy="17" r="6" fill="#00e5ff" stroke="#fff" stroke-width="2"/></g>';
      case 'pompadour':
        return '<g class="acc"><path d="M34 34 Q30 8 58 10 Q86 4 92 22 Q78 16 70 22 Q60 14 50 22 Q40 22 34 34Z" fill="#111"/>' +
          '<path d="M50 14 Q66 8 82 14" stroke="#555" stroke-width="2" fill="none"/>' +
          '<path d="M33 40 L33 58" stroke="#111" stroke-width="5" stroke-linecap="round"/><path d="M87 40 L87 58" stroke="#111" stroke-width="5" stroke-linecap="round"/></g>';
      case 'visor':
        return '<g class="acc"><path d="M32 30 Q60 14 88 30 L84 36 Q60 26 36 36Z" fill="rgba(0,200,90,.75)" stroke="#0a6" stroke-width="1"/>' +
          '<path d="M34 32 Q60 20 86 32" stroke="#fff" stroke-width="2" fill="none" opacity=".5"/></g>';
      case 'tiara':
        return '<g class="acc"><path d="M40 26 L46 12 L52 22 L60 6 L68 22 L74 12 L80 26 Z" fill="#e8e8ff" stroke="#bbb" stroke-width="1"/>' +
          '<circle cx="60" cy="12" r="3.5" fill="#ff2bd6"/><circle cx="46" cy="15" r="2" fill="#00f0ff"/><circle cx="74" cy="15" r="2" fill="#00f0ff"/></g>';
      case 'crown':
        return '<g class="acc"><path d="M38 28 L36 6 L48 18 L60 2 L72 18 L84 6 L82 28 Z" fill="#ffd700" stroke="#b8860b" stroke-width="2"/>' +
          '<circle cx="60" cy="18" r="4" fill="#e0115f"/><circle cx="46" cy="22" r="3" fill="#0f52ba"/><circle cx="74" cy="22" r="3" fill="#50c878"/></g>';
      case 'sombrero':
        return '<g class="acc"><ellipse cx="60" cy="26" rx="46" ry="8" fill="#e5b100" stroke="#a37800" stroke-width="2"/>' +
          '<path d="M44 26 Q46 0 60 2 Q74 0 76 26Z" fill="#e5b100" stroke="#a37800" stroke-width="2"/><path d="M45 20 L75 20" stroke="#c8102e" stroke-width="4"/></g>';
      default: return '';
    }
  }

  function outfitBack(type) {
    if (type === 'cape') return '<path class="cape" d="M30 80 Q14 140 20 168 L100 168 Q106 140 90 80Z" fill="#6a0dad" stroke="#ffd700" stroke-width="2"/>';
    return '';
  }

  function outfitFront(type) {
    switch (type) {
      case 'bowtie':
        return '<g class="acc"><path d="M60 80 L46 72 L46 88Z M60 80 L74 72 L74 88Z" fill="#c8102e"/><circle cx="60" cy="80" r="4" fill="#900"/></g>';
      case 'tutu':
        var pts = '', i;
        for (i = 0; i <= 16; i++) { var x = 24 + i * 4.5; pts += x + ',' + (i % 2 ? 140 : 126) + ' '; }
        return '<g class="acc"><polygon points="24,124 ' + pts + '96,124" fill="#ff9ad5" stroke="#ff2bd6" stroke-width="1.5"/>' +
          '<path d="M30 124 L90 124" stroke="#ffd700" stroke-width="3"/></g>';
      case 'jumpsuit':
        return '<g class="acc"><ellipse cx="60" cy="112" rx="30" ry="34" fill="#fbfbff"/>' +
          '<path d="M38 80 L60 100 L82 80 L92 72 L74 78 L60 92 L46 78 L28 72Z" fill="#ffd700"/>' +
          '<path d="M46 118 L74 118" stroke="#ffd700" stroke-width="5"/><circle cx="60" cy="118" r="5" fill="#ff2bd6" stroke="#ffd700" stroke-width="2"/>' +
          dots(60, 112, 24, 26, '#ffd700', 14) + '</g>';
      case 'vest':
        return '<g class="acc"><path d="M30 86 Q32 130 40 142 L58 142 L58 92 L46 80Z" fill="#7a0016"/><path d="M90 86 Q88 130 80 142 L62 142 L62 92 L74 80Z" fill="#7a0016"/>' +
          '<circle cx="54" cy="110" r="2" fill="#ffd700"/><circle cx="54" cy="124" r="2" fill="#ffd700"/>' +
          '<path d="M60 80 L50 74 L50 86Z M60 80 L70 74 L70 86Z" fill="#111"/></g>';
      case 'gown':
        return '<g class="acc"><path d="M34 92 Q60 82 86 92 L104 170 L16 170Z" fill="#b026ff"/>' + dots(60, 130, 34, 34, '#fff', 30) +
          '<path d="M34 92 Q60 102 86 92" stroke="#ffd700" stroke-width="3" fill="none"/></g>';
      case 'cape':
        return '<g class="acc"><path d="M44 78 L60 92 L76 78" stroke="#ffd700" stroke-width="3" fill="none"/><circle cx="60" cy="90" r="4" fill="#ffd700"/></g>';
      default: return '';
    }
  }

  function dots(cx, cy, rx, ry, c, n) {
    var s = '';
    for (var i = 0; i < n; i++) {
      var a = Math.random() * 6.283, r = Math.sqrt(Math.random());
      s += '<circle class="sequin" cx="' + (cx + Math.cos(a) * rx * r).toFixed(1) + '" cy="' + (cy + Math.sin(a) * ry * r).toFixed(1) + '" r="1.6" fill="' + c + '" style="animation-delay:' + (-Math.random() * 2).toFixed(2) + 's"/>';
    }
    return s;
  }

  function propSVG(type) {
    // drawn relative to the right paw at (91,122)
    switch (type) {
      case 'mic': return '<g class="prop"><rect x="95" y="96" width="4" height="28" fill="#888" transform="rotate(20 97 122)"/><circle cx="103" cy="96" r="7" fill="#222"/><circle cx="101" cy="94" r="2" fill="#666"/></g>';
      case 'wand': return '<g class="prop"><rect x="94" y="88" width="4" height="40" fill="#111" transform="rotate(25 96 122)"/><rect x="108" y="86" width="5" height="9" fill="#fff" transform="rotate(25 96 122)"/></g>';
      case 'cards': return '<g class="prop">' + [-25, -8, 9, 26].map(function (a, i) {
        return '<rect x="94" y="100" width="14" height="20" rx="2" fill="#fff" stroke="#333" transform="rotate(' + a + ' 98 122)"/><text x="98" y="113" font-size="9" fill="' + (i % 2 ? '#c00' : '#111') + '" transform="rotate(' + a + ' 98 122)">' + ['♠', '♥', '♣', '♦'][i] + '</text>';
      }).join('') + '</g>';
      case 'champagne': return '<g class="prop"><path d="M96 92 L108 92 L102 106Z" fill="rgba(255,230,140,.85)" stroke="#fff"/><rect x="101" y="106" width="2" height="12" fill="#fff"/><rect x="97" y="117" width="10" height="2" fill="#fff"/><circle cx="101" cy="88" r="1.5" fill="#fff"/><circle cx="104" cy="84" r="1" fill="#fff"/></g>';
      case 'fan': return '<g class="prop">' + [-50, -30, -10, 10, 30].map(function (a) {
        return '<ellipse cx="100" cy="98" rx="5" ry="20" fill="#fff" stroke="#ff9ad5" transform="rotate(' + a + ' 96 120)"/>';
      }).join('') + '</g>';
      case 'coin': return '<g class="prop"><circle cx="102" cy="112" r="10" fill="#ffd700" stroke="#a86b00" stroke-width="2"/><text x="98" y="117" font-size="13" font-weight="bold" fill="#a86b00">$</text></g>';
      case 'dice': return '<g class="prop"><rect x="94" y="104" width="14" height="14" rx="3" fill="#fff" stroke="#c00" stroke-width="1.5" transform="rotate(15 101 111)"/><circle cx="98" cy="108" r="1.4" fill="#c00"/><circle cx="104" cy="114" r="1.4" fill="#c00"/><circle cx="101" cy="111" r="1.4" fill="#c00"/></g>';
      default: return '';
    }
  }

  function bearSVG(spec) {
    var c = FURS[spec.fur] || FURS.brown;
    var limb = c.limbs || c.fur;
    var id = 'b' + (uid++);
    var shine = c.shiny ? ' filter="url(#' + id + 'shine)"' : '';
    var defs = c.shiny ? '<defs><filter id="' + id + 'shine"><feSpecularLighting surfaceScale="3" specularConstant="1" specularExponent="18" lighting-color="#fff" result="s"><fePointLight x="40" y="20" z="80"/></feSpecularLighting><feComposite in="s" in2="SourceAlpha" operator="in" result="m"/><feComposite in="SourceGraphic" in2="m" operator="arithmetic" k1="0" k2="1" k3=".6" k4="0"/></filter></defs>' : '';
    return '' +
      '<svg viewBox="0 -30 120 210" class="bear-svg" aria-hidden="true">' + defs +
      '<ellipse class="shadow" cx="60" cy="172" rx="38" ry="6" fill="rgba(0,0,0,.35)"/>' +
      '<g class="b-all"' + shine + '>' +
      outfitBack(spec.outfit) +
      // legs
      '<g class="b-leg b-leg-l"><rect x="38" y="124" width="18" height="40" rx="9" fill="' + limb + '"/><ellipse cx="45" cy="165" rx="13" ry="7" fill="' + limb + '"/><ellipse cx="45" cy="166" rx="7" ry="3.5" fill="' + c.belly + '"/></g>' +
      '<g class="b-leg b-leg-r"><rect x="64" y="124" width="18" height="40" rx="9" fill="' + limb + '"/><ellipse cx="75" cy="165" rx="13" ry="7" fill="' + limb + '"/><ellipse cx="75" cy="166" rx="7" ry="3.5" fill="' + c.belly + '"/></g>' +
      // body
      '<g class="b-body"><ellipse cx="60" cy="110" rx="32" ry="36" fill="' + c.fur + '"/>' +
      (c.patches ? '<path d="M30 92 Q60 78 90 92 L90 100 Q60 88 30 100Z" fill="#1b1b1b"/>' : '') +
      '<ellipse cx="60" cy="118" rx="20" ry="22" fill="' + c.belly + '"/>' + outfitFront(spec.outfit) + '</g>' +
      // arms
      '<g class="b-arm b-arm-l"><rect x="22" y="80" width="15" height="44" rx="7.5" fill="' + limb + '"/><circle cx="29.5" cy="122" r="9" fill="' + limb + '"/><circle cx="29.5" cy="124" r="4" fill="' + c.belly + '"/></g>' +
      '<g class="b-arm b-arm-r"><rect x="83" y="80" width="15" height="44" rx="7.5" fill="' + limb + '"/><circle cx="90.5" cy="122" r="9" fill="' + limb + '"/><circle cx="90.5" cy="124" r="4" fill="' + c.belly + '"/>' + propSVG(spec.prop) + '</g>' +
      // head
      '<g class="b-head">' +
      '<circle cx="36" cy="28" r="12" fill="' + (c.patches ? '#1b1b1b' : c.fur) + '"/><circle cx="36" cy="28" r="6" fill="' + c.ear + '"/>' +
      '<circle cx="84" cy="28" r="12" fill="' + (c.patches ? '#1b1b1b' : c.fur) + '"/><circle cx="84" cy="28" r="6" fill="' + c.ear + '"/>' +
      '<circle cx="60" cy="48" r="28" fill="' + c.fur + '"/>' +
      (c.patches ? '<ellipse cx="48" cy="45" rx="7" ry="9" fill="#1b1b1b" transform="rotate(20 48 45)"/><ellipse cx="72" cy="45" rx="7" ry="9" fill="#1b1b1b" transform="rotate(-20 72 45)"/>' : '') +
      '<ellipse cx="60" cy="60" rx="13" ry="10" fill="' + c.muzzle + '"/>' +
      '<ellipse cx="60" cy="54" rx="5.5" ry="3.8" fill="#222"/>' +
      '<path class="mouth" d="M53 62 Q60 69 67 62" stroke="#222" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '<g class="eyes"><circle cx="49" cy="44" r="3.4" fill="#111"/><circle cx="71" cy="44" r="3.4" fill="#111"/><circle cx="50" cy="43" r="1.1" fill="#fff"/><circle cx="72" cy="43" r="1.1" fill="#fff"/></g>' +
      '<circle cx="42" cy="56" r="4" fill="#ff7aa8" opacity=".45"/><circle cx="78" cy="56" r="4" fill="#ff7aa8" opacity=".45"/>' +
      (spec.glasses ? '<g class="acc"><path d="M38 40 L82 40" stroke="#ffd700" stroke-width="2"/><path d="M39 40 Q40 52 49 51 Q57 50 57 40Z M63 40 Q63 50 71 51 Q80 52 81 40Z" fill="#1a1a1a" stroke="#ffd700" stroke-width="1.5"/><path d="M42 43 L47 43" stroke="#fff" stroke-width="1.5" opacity=".6"/></g>' : '') +
      hatSVG(spec.hat, c) +
      '</g>' +
      '</g></svg>';
  }

  function makeBear(spec, index) {
    var el = document.createElement('div');
    el.className = 'bear';
    el.style.setProperty('--i', index);
    el.style.setProperty('--delay', (index * 0.07).toFixed(2) + 's');
    el.innerHTML = '<div class="bear-inner">' + bearSVG(spec) + '</div>' +
      (spec.name ? '<div class="nametag"><b>' + spec.name + '</b><small>' + spec.title + '</small></div>' : '') +
      '<div class="speech"></div>';
    el._spec = spec;
    return el;
  }

  function randomBear() {
    return {
      fur: pick(Object.keys(FURS)),
      hat: pick(['tophat', 'fedora', 'feathers', 'pompadour', 'visor', 'tiara', 'crown', 'sombrero', '']),
      outfit: pick(['bowtie', 'tutu', 'jumpsuit', 'vest', 'gown', 'cape', '']),
      prop: pick(['mic', 'wand', 'cards', 'champagne', 'fan', 'coin', 'dice', '']),
      glasses: Math.random() < 0.3
    };
  }

  var DANCES = {
    number: ['dance-bounce', 'dance-sway', 'dance-shuffle'],
    fizz: ['dance-spin', 'dance-jazzhands'],
    buzz: ['dance-jump', 'dance-shake'],
    fizzbuzz: ['dance-kick'],
    custom: ['dance-moonwalk', 'dance-worm'],
    combo: ['dance-kick', 'dance-spin']
  };
  var ALL_DANCES = [].concat.apply([], Object.keys(DANCES).map(function (k) { return DANCES[k]; })).concat(['dance-bow', 'dance-elvis']);

  function dance(el, kind, forced) {
    var cls = forced || pick(DANCES[kind] || DANCES.number);
    ALL_DANCES.forEach(function (d) { el.classList.remove(d); });
    void el.offsetWidth; // restart the animation, maestro
    el.classList.add(cls);
    return cls;
  }

  function say(el, text, ms) {
    var b = el.querySelector('.speech');
    if (!b) return;
    b.textContent = text;
    b.classList.add('show');
    clearTimeout(b._t);
    b._t = setTimeout(function () { b.classList.remove('show'); }, ms || 1600);
  }

  window.VegasBears = { CAST: CAST, FURS: FURS, makeBear: makeBear, randomBear: randomBear, bearSVG: bearSVG, dance: dance, say: say, DANCES: DANCES };
})();
