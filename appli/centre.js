// Centre de l'écran et panneau de droite : personnage à pied, vaisseau dans les autres onglets
;(() => {
  const NS = 'http://www.w3.org/2000/svg'
  const scene = document.getElementById('scene')
  const CX = 970
  const CY = 366
  const BLEU = '#5bbbe6', ORANGE = '#e8b45c', MAUVE = '#ab97ee', VERT = '#62cf9c', ROUGE = '#f0826c', GRIS = '#8d989e'

  const style = document.createElement('style')
  style.textContent = `
    #tableau { position: absolute; left: 0; top: 0; width: 2560px; height: 720px; overflow: visible;
      pointer-events: none; fill: #dfe5e8; stroke: none; letter-spacing: .06em }
    #tableau text { stroke: none }
    #scene[data-vue="pied"] #tableau .vol, #scene[data-vue="vol"]:not([data-attente]) #tableau .pied,
    #scene[data-attente] #tableau .vol { display: none }
    #tableau .clignote { animation: clignote .8s steps(2, start) infinite }
    @keyframes clignote { to { opacity: .25 } }

    /* Animations légères */
    #tableau .arc { transition: stroke-dasharray .6s ease, stroke .3s }
    #tableau .barre { transition: width .6s ease }
    #tableau .pied, #tableau .vol, #pages > div:not([hidden]),
    #emotes:not([hidden]), #historique:not([hidden]), #choisir:not([hidden]) { animation: apparait .25s ease-out }
    @keyframes apparait { from { opacity: 0 } }
    /* La règle ne s'applique qu'à la vue affichée : les jauges se remplissent à chaque fois qu'elle apparaît */
    #scene[data-vue="pied"] #tableau .pied .arc,
    #scene[data-vue="vol"]:not([data-attente]) #tableau .vol .arc { animation: remplir-arc .9s ease-out }
    @keyframes remplir-arc { from { stroke-dasharray: 0 200 } }
    #scene[data-vue="pied"] #tableau .pied .barre,
    #scene[data-vue="vol"]:not([data-attente]) #tableau .vol .barre { animation: remplir-barre .9s ease-out }
    @keyframes remplir-barre { from { width: 0 } }
    #tableau .coeur { transform-box: fill-box; transform-origin: center; animation: battement 1s ease-in-out infinite }
    @keyframes battement { 15% { transform: scale(1.18) } 30% { transform: none } }
    #tableau .bas { animation: alerte 1.2s ease-in-out infinite }
    @keyframes alerte { 50% { opacity: .35 } }
    /* Respecte le réglage Windows « Effets d'animation » */
    @media (prefers-reduced-motion: reduce) { #scene * { animation: none !important; transition: none !important } }`
  document.head.append(style)

  function el (parent, balise, attributs = {}, contenu) {
    const e = document.createElementNS(NS, balise)
    for (const [nom, valeur] of Object.entries(attributs)) e.setAttribute(nom, valeur)
    if (contenu !== undefined) e.textContent = contenu
    parent.append(e)
    return e
  }
  const texte = (parent, x, y, contenu, taille = 20, couleur = '#dfe5e8', ancre = 'start', espace) =>
    el(parent, 'text', { x, y, 'font-size': taille, fill: couleur, 'text-anchor': ancre,
      ...(espace ? { 'letter-spacing': espace } : {}) }, contenu)
  // Libellés repris de la traduction du jeu quand elle est installée, en anglais sinon
  let jeu = {}
  const enJeu = mot => jeu[mot] ?? mot
  const libelles = []
  function libelle (noeud, mot) {
    libelles.push([noeud, mot])
    return noeud
  }
  // Libellé fixe : écrit en majuscules, puis remplacé par la traduction dès qu'elle est lue
  const fixe = (noeud, mot) => { noeud.textContent = mot.toUpperCase(); return libelle(noeud, mot) }
  const titre = (parent, x, y, contenu) => texte(parent, x, y, contenu, 15, 'var(--accent)', 'start', 4)
  const trait = (parent, y) => el(parent, 'line', { x1: 1822, x2: 2514, y1: y, y2: y, stroke: '#ffffff14' })

  function arc (parent, angle0, angle1, couleur, opacite = 1) {
    const chemin = el(parent, 'path', { fill: 'none', stroke: couleur, 'stroke-width': 12, 'stroke-linecap': 'round',
      opacity: opacite })
    tracer(chemin, angle0, angle1)
    return chemin
  }
  function tracer (chemin, angle0, angle1) {
    const point = a => (CX + 218 * Math.cos(a * Math.PI / 180)).toFixed(1) + ' ' +
      (CY + 218 * Math.sin(a * Math.PI / 180)).toFixed(1)
    chemin.setAttribute('d', 'M' + point(angle0) + 'A218 218 0 0 1 ' + point(angle1))
  }

  // Un quart de cercle qui se remplit selon une valeur entre 0 et 1
  function jauge (parent, depart, couleur) {
    arc(parent, depart + 3, depart + 87, '#ffffff', 0.08)
    const plein = arc(parent, depart + 3, depart + 87, couleur)
    plein.setAttribute('pathLength', 100)
    plein.setAttribute('class', 'arc')
    plein.style.strokeDasharray = '0 200'
    return (valeur, teinte = couleur) => {
      plein.style.visibility = valeur > 0 ? 'visible' : 'hidden'
      plein.style.strokeDasharray = Math.min(1, Math.max(0, valeur)) * 100 + ' 200'
      plein.setAttribute('stroke', teinte)
      plein.style.filter = 'drop-shadow(0 0 6px ' + teinte + ')'
    }
  }

  // Une barre avec son nom à gauche et sa valeur à droite
  function barre (parent, x, y, largeur, nom, couleur) {
    const etiquette = texte(parent, x, y, nom, 17, GRIS)
    fixe(etiquette, nom)
    const valeur = texte(parent, x + largeur, y, '—', 19, '#dfe5e8', 'end')
    el(parent, 'rect', { x, y: y + 9, width: largeur, height: 7, rx: 3, fill: '#ffffff14' })
    const plein = el(parent, 'rect', { x, y: y + 9, width: 0, height: 7, rx: 3, fill: couleur, class: 'barre' })
    return (ratio, ecrit, teinte) => {
      plein.setAttribute('fill', teinte || couleur)
      valeur.setAttribute('fill', teinte || '#dfe5e8')
      plein.style.width = largeur * Math.min(1, Math.max(0, ratio || 0)) + 'px'
      valeur.textContent = ecrit
    }
  }

  const ICONE = {
    coeur: '<path d="M12 20C5 15 3 11 3 8a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 3-2 7-9 12z"/>',
    thermo: '<path d="M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0zM12 9v8"/>',
    sante: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
    faim: '<path d="M6 3v6a2.5 2.5 0 0 0 5 0V3M8.5 3v18M17 21V3c-3 2-4 6-3 10h3"/>',
    soif: '<path d="M12 3C9 8 6 11 6 15a6 6 0 0 0 12 0c0-4-3-7-6-12z"/>'
  }
  function icone (parent, x, y, couleur, dessin) {
    const g = el(parent, 'g', { transform: `translate(${x - 22} ${y - 22}) scale(1.83)` })
    g.style.cssText = `fill:none;stroke:${couleur};stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;` +
      `filter:drop-shadow(0 0 5px ${couleur})`
    g.innerHTML = dessin
    return g
  }

  const svg = el(scene, 'svg', { id: 'tableau' })
  scene.insertBefore(svg, document.getElementById('pages'))
  // Cadre du panneau de droite
  el(svg, 'rect', { x: 1790, y: 14, width: 756, height: 692, rx: 16, fill: '#14171b', stroke: '#353a41', 'stroke-width': 1.5 })
  const pied = el(svg, 'g', { class: 'pied' })
  const vol = el(svg, 'g', { class: 'vol' })
  for (const vue of [pied, vol]) {
    for (const r of [236, 196]) el(vue, 'circle', { cx: CX, cy: CY, r, fill: 'none', stroke: '#ffffff12' })
  }

  // ----- Personnage -----
  el(pied, 'ellipse', { cx: CX, cy: CY + 180, rx: 92, ry: 13, fill: '#5bbbe622', stroke: '#5bbbe688' })
  el(pied, 'ellipse', { cx: CX, cy: CY + 180, rx: 56, ry: 7, fill: 'none', stroke: '#5bbbe6aa' })
  el(pied, 'image', { href: 'perso.png', x: CX - 138, y: CY - 182, width: 276, height: 350 })
    .style.filter = 'drop-shadow(0 0 10px #5bbbe677)'

  // Santé, oxygène, faim, soif : un quart de cercle, une icône et un pourcentage chacun
  const vitales = [
    ['sante', 225, VERT, 758, 170, false],
    ['oxygene', 315, BLEU, 1182, 170, true],
    ['faim', 45, '#4fd1c5', 1182, 566, true],
    ['soif', 135, MAUVE, 758, 566, false]
  ].map(([cle, depart, couleur, x, y, droite]) => {
    const remplir = jauge(pied, depart, couleur)
    if (cle === 'oxygene') texte(pied, x, y + 9, 'O₂', 28, couleur, 'middle').style.fontWeight = 700
    else icone(pied, x, y, couleur, ICONE[cle])
    const valeur = texte(pied, droite ? x + 34 : x - 34, y + 9, '—', 26, couleur, droite ? 'start' : 'end')
    return { cle, couleur, remplir, valeur }
  })

  const symboleCoeur = icone(pied, 690, CY - 30, '#dfe5e8', ICONE.coeur)
  // Le mouvement est sur un groupe intérieur, pour ne pas écraser la position de l'icône
  const battant = el(symboleCoeur, 'g', { class: 'coeur' })
  battant.append(...[...symboleCoeur.children].filter(e => e !== battant))
  const coeur = texte(pied, 690, CY + 34, '—', 40, '#dfe5e8', 'middle')
  texte(pied, 690, CY + 58, 'bpm', 16, GRIS, 'middle')
  icone(pied, 1252, CY - 30, '#dfe5e8', ICONE.thermo)
  const temperature = texte(pied, 1252, CY + 34, '—', 40, '#dfe5e8', 'middle')
  texte(pied, 1252, CY + 58, '°C', 16, GRIS, 'middle')

  // ----- Panneau de droite à pied -----
  libelle(titre(pied, 1810, 42, 'ENVIRONMENT'), 'Environment')
  const lieuNom = texte(pied, 1822, 96, '—', 34)
  const lieuChemin = texte(pied, 1822, 130, '', 18, GRIS)
  const armistice = libelle(texte(pied, 2514, 130, 'ARMISTICE ZONE', 20, VERT, 'end'), 'Armistice Zone')
  libelle(titre(pied, 1822, 200, 'ATMOSPHERE'), 'Atmosphere')
  const air = texte(pied, 1822, 242, '—', 30)
  const dehors = texte(pied, 2184, 242, '—', 30)
  const pression = barre(pied, 1822, 286, 330, 'Pressure', BLEU)
  const gravite = barre(pied, 2184, 286, 330, 'Gravity', MAUVE)
  const radiation = texte(pied, 2514, 340, '—', 19, '#dfe5e8', 'end')
  libelle(texte(pied, 1822, 340, 'RADIATION', 17, GRIS), 'Radiation')
  trait(pied, 376)
  libelle(titre(pied, 1822, 414, 'JURISDICTION'), 'Jurisdiction')
  const juridiction = texte(pied, 1822, 456, '—', 30)
  libelle(titre(pied, 2184, 414, 'INTOXICATION'), 'Intoxication')
  const ivresse = texte(pied, 2184, 456, '—', 30)

  // ----- Vaisseau -----
  // Silhouettes originales, une par type de véhicule (vues de dessus, centrées sur 0,0)
  const miroir = d => d + '<g transform="scale(-1 1)">' + d + '</g>'
  const SILHOUETTES = {
    SPACESHIP: miroir('<path d="M0 -128L16 -96L24 -40L96 24L100 56L36 44L30 70L52 96V110L14 100L10 112H0"/>') +
      '<path d="M0 -92L9 -62L0 -48L-9 -62zM-13 -20H13L18 62H-18z" fill="none" opacity=".6"/>',
    GROUND: miroir('<path d="M0 -112H30L48 -86V96L34 112H0"/><rect x="54" y="-92" width="28" height="50" rx="9"/>' +
      '<rect x="54" y="-24" width="28" height="50" rx="9"/><rect x="54" y="44" width="28" height="50" rx="9"/>') +
      '<path d="M-28 -72H28L34 -40H-34zM-28 -4H28V80H-28z" fill="none" opacity=".6"/>',
    GRAVLEV: miroir('<path d="M0 -124L14 -88L18 -30L34 -8V70L18 96L12 118H0"/><ellipse cx="64" cy="-44" rx="22" ry="34"/>' +
      '<ellipse cx="64" cy="58" rx="22" ry="34"/><path d="M18 -44H42M34 58H42"/>') +
      '<path d="M-10 -40H10L14 40H-14z" fill="none" opacity=".6"/>',
    BOAT: miroir('<path d="M0 -130C40 -86 56 -40 56 14L48 106H0"/>') +
      '<path d="M-30 -30H30L34 46H-34zM-20 -12H20M0 62V92" fill="none" opacity=".6"/>'
  }
  // Familles de vaisseaux spatiaux, toujours avec des formes originales (pas les vrais modèles)
  SILHOUETTES.CHASSEUR = miroir('<path d="M0 -130L10 -84L14 -20L84 46L88 78L30 58L22 66L30 108L12 100L8 114H0"/>' +
    '<path d="M84 46V6" />') + '<path d="M0 -76L8 -42L0 -26L-8 -42z" fill="none" opacity=".6"/>'
  SILHOUETTES.LOURD = miroir('<path d="M0 -112L22 -82L28 -30L52 -46H74L80 -6L104 22V74L74 66L68 96H46L40 64L24 72L18 112H0"/>' +
    '<path d="M62 -46V-96M92 14V-24"/>') + '<path d="M-10 -70H10L14 -36H-14zM-12 -8H12V60H-12z" fill="none" opacity=".6"/>'
  SILHOUETTES.MINEUR = miroir('<path d="M0 -56H28L44 -30H62L76 -12V66L50 80L44 108H16L12 88H0"/>' +
    '<path d="M36 -44L52 -84L30 -112M30 -112L22 -128M30 -112L44 -126"/><circle cx="56" cy="30" r="22"/>') +
    '<path d="M-16 -40H16L22 -10H-22zM0 -56V-128" fill="none" opacity=".6"/>'
  SILHOUETTES.RECUPERATEUR = miroir('<path d="M0 -40H30L36 -118H62L74 -76V70L52 104H20L14 82H0"/>' +
    '<path d="M36 -96L14 -84M36 -70L14 -62"/>') + '<path d="M-20 -22H20V44H-20zM-62 -10H-40V54H-62zM40 -10H62V54H40z" fill="none" opacity=".6"/>'
  SILHOUETTES.EXPLORATEUR = miroir('<path d="M0 -126C26 -116 34 -96 34 -74L28 -40L40 -20L100 6L104 30L42 30L40 66L58 90V112L20 102L14 118H0"/>') +
    '<circle cx="0" cy="-78" r="17" fill="none" opacity=".6"/><path d="M-20 -26H20L24 62H-24zM0 -26V62" fill="none" opacity=".6"/>'

  const fin = d => '<path d="' + d + '" fill="none" opacity=".6"/>'
  Object.assign(SILHOUETTES, {
    CAPITAL: miroir('<path d="M0 -130L14 -100L20 -40L36 -24V40L52 52V104L34 100V122H18L14 108H0"/><path d="M36 -4H50V24H36"/>') +
      fin('M-8 -80H8L10 -30H-10zM-20 0H20M-20 30H20M-20 60H20M0 -20V90'),
    BOMBARDIER: miroir('<path d="M0 -96L18 -70L30 -30L112 36V62L62 52L48 78L20 62L14 92H0"/>') +
      fin('M-10 -62H10L14 -36H-14zM-34 0V44M-18 -6V46M34 0V44M18 -6V46'),
    COURSE: miroir('<path d="M0 -132L7 -70L10 10L44 70L42 94L14 70L18 108H4L0 96"/><path d="M10 -20L30 -6V18L12 24"/>') +
      fin('M0 -70L5 -34L0 -18L-5 -34zM0 0V80'),
    MEDICAL: miroir('<path d="M0 -110L30 -92L42 -50V-20L88 8V40L42 34V82L58 100V112H18L12 98H0"/>') +
      fin('M-9 -34H9V-16H27V2H9V20H-9V2H-27V-16H-9z'),
    RAVITAILLEUR: miroir('<path d="M0 -122L20 -100L24 -68H10V84H24L30 118H12L8 104H0"/><ellipse cx="46" cy="-30" rx="26" ry="36"/>' +
      '<ellipse cx="46" cy="48" rx="26" ry="36"/><path d="M10 -30H20M10 48H20"/>') + fin('M-8 -96H8L10 -80H-10z'),
    PASSAGERS: miroir('<path d="M0 -132C24 -112 30 -76 30 -40V34L66 66L68 86L30 80V100L42 118H12L8 108H0"/>') +
      fin('M-18 -70H18M-22 -48H22M-22 -26H22M-22 -4H22M-22 18H22M-22 40H22M0 -116V-84'),
    POLYVALENT: miroir('<path d="M0 -108L16 -76L22 -20L76 18L80 52L28 44L30 80L48 96V106L12 98L8 108H0"/>') +
      fin('M0 -76L10 -44L0 -28L-10 -44zM-10 -4H10V50H-10z'),
    CARGO_LEGER: miroir('<path d="M0 -106H26L44 -74V-30L70 -18V44L44 52V84L56 106H20L12 94H0"/>') +
      fin('M-16 -86H16L24 -62H-24zM-30 -28H30V60H-30zM0 -28V60M-30 16H30'),
    CARGO_LOURD: miroir('<path d="M0 -130H18L24 -104L14 -92H8V92H14L30 112V126H8L0 118"/><rect x="14" y="-86" width="44" height="38"/>' +
      '<rect x="14" y="-42" width="44" height="38"/><rect x="14" y="2" width="44" height="38"/><rect x="14" y="46" width="44" height="38"/>') +
      fin('M0 -88V90'),
    INTERDICTION: miroir('<path d="M0 -100L20 -70L26 -16L60 -40L96 -92L104 -52L86 20L44 46L40 92H16L12 76H0"/>') +
      '<circle cx="0" cy="6" r="22" fill="none" opacity=".6"/><circle cx="0" cy="6" r="9" fill="none" opacity=".6"/>' + fin('M0 -80V-44'),
    RECONNAISSANCE: miroir('<path d="M0 -92L22 -60L26 40L58 70V90L22 78L16 100H0"/><path d="M26 -10H50"/>') +
      '<ellipse cx="0" cy="-10" rx="70" ry="26" fill="none" opacity=".6"/><circle cx="0" cy="-10" r="12" fill="none"/>' + fin('M0 -92V-128'),
    LEGER: miroir('<path d="M0 -72L20 -46L24 6L52 28V50L24 44L20 66H8L4 56H0"/>') + fin('M-11 -40H11L14 -10H-14z'),
    BUGGY: miroir('<path d="M0 -70H24L34 -44V54L22 72H0"/><rect x="42" y="-72" width="28" height="46" rx="10"/>' +
      '<rect x="42" y="28" width="28" height="46" rx="10"/><path d="M34 -48H42M34 50H42"/>') + fin('M-22 -36H22V30H-22zM0 -36V30'),
    BLINDE: miroir('<path d="M0 -104H34L46 -84V92L34 108H0"/><rect x="52" y="-96" width="30" height="196" rx="12"/>') +
      '<circle cx="0" cy="8" r="32" fill="#5bbbe622"/><path d="M-6 -24V-128H6V-24" />' + fin('M-34 60H34M-34 76H34'),
    MINEUR_SOL: miroir('<path d="M0 -40H30L38 -22V70L24 88H0"/><rect x="44" y="-30" width="26" height="46" rx="9"/>' +
      '<rect x="44" y="38" width="26" height="46" rx="9"/>') + '<path d="M-8 -40L-14 -82L-4 -116H4L14 -82L8 -40M0 -116V-132"/>' +
      fin('M-20 -10H20V44H-20z'),
    MOTO: miroir('<path d="M0 -112L10 -78L12 -30L34 -18L30 6L12 2L14 52L30 78L26 100L8 90L6 112H0"/>') +
      fin('M-10 -20H10L8 40H-8zM-34 -58H34')
  })

  // L'ordre compte : la première ligne qui reconnaît le nom l'emporte, les cas précis d'abord
  const FAMILLES = [
    ['MEDICAL', /\b(apollo|cutlass red|c8r)\b/],
    ['INTERDICTION', /\b(mantis|cutlass blue|zeus( \w+)? mr)\b/],
    ['RECONNAISSANCE', /\b(herald|tracker|terrapin)\b/],
    ['BOMBARDIER', /\b(eclipse|retaliator|gladiator|a2|a1 spirit)\b/],
    ['RAVITAILLEUR', /\b(starfarer|vulcan)\b/],
    ['PASSAGERS', /\b(genesis|890|600i|phoenix|e1 spirit)\b/],
    ['COURSE', /\b(razor|350r|m50|p 72|pirate racer)\b/],
    ['LEGER', /\b(merlin|archimedes|pisces|p 52|mpuv|fury)\b/],
    ['CAPITAL', /\b(idris|polaris|javelin|kraken|perseus)\b/],
    ['MINEUR', /\b(prospector|mole|orion)\b/],
    ['RECUPERATEUR', /\b(vulture|reclaimer|fortune|salvation)\b/],
    ['EXPLORATEUR', /\b(carrack|corsair|aquila|odyssey|315p|400i|galaxy)\b/],
    ['CARGO_LOURD', /\b(hull [b-e]|caterpillar|hercules|c2|m2|ironclad|railen)\b/],
    ['CARGO_LEGER', /\b(hull a|freelancer|cutlass|raft|taurus|constellation|starlancer|nomad|spirit|zeus|syulen)\b/],
    ['LOURD', /\b(vanguard|hurricane|ares|scorpius|lightning|f8c?|redeemer|hammerhead|paladin|guardian|andromeda)\b/],
    ['POLYVALENT', /\b(aurora|mustang|avenger|100i|125a|135c|intrepid)\b/],
    ['CHASSEUR', /\b(arrow|gladius|hornet|sabre|buccaneer|blade|talon|hawk|khartu|wolf|meteor|san ?tok|stinger|prowler|reliant)\b/]
  ]
  const AU_SOL = [
    ['MINEUR_SOL', /\broc\b/],
    ['BLINDE', /\b(nova|centurion|spartan|ballista|storm|atls)\b/],
    ['MOTO', /\b(nox|dragonfly|x1|pulse|ranger)\b/],
    ['BUGGY', /\b(cyclone|ptv|greycat|buggy|lynx|mule|mtc|stv)\b/]
  ]
  function formeDe (v) {
    const nom = ((v?.nom || '') + ' ' + (v?.classe || '')).toLowerCase().replace(/[_-]/g, ' ')
    const type = v?.type && SILHOUETTES[v.type] ? v.type : 'SPACESHIP'
    const table = type === 'SPACESHIP' ? FAMILLES : type === 'BOAT' ? [] : AU_SOL
    return table.find(f => f[1].test(nom))?.[0] || type
  }

  const silhouette = el(vol, 'g', { transform: `translate(${CX} ${CY})`, fill: '#5bbbe614', stroke: BLEU,
    'stroke-width': 2, 'stroke-linejoin': 'round' })
  silhouette.style.filter = 'drop-shadow(0 0 7px #5bbbe6aa)'
  // Pendant qu'on s'installe ou qu'on se lève, le jeu n'envoie pas toujours le véhicule :
  // on garde alors la forme en place au lieu d'afficher la silhouette générique
  let vehiculeConnu = false
  function effacerSilhouette () {
    delete silhouette.dataset.type
    silhouette.replaceChildren()
  }
  function dessinerSilhouette (v) {
    vehiculeConnu = !!(v?.nom || v?.classe)
    if (vehiculeConnu) delete scene.dataset.attente
    if (!vehiculeConnu) {
      // À pied, on l'efface pour ne pas montrer l'ancien vaisseau en montant dans le suivant
      if (scene.dataset.vue === 'pied') effacerSilhouette()
      return
    }
    const forme = formeDe(v)
    if (silhouette.dataset.type === forme) return
    silhouette.dataset.type = forme
    silhouette.innerHTML = SILHOUETTES[forme]
  }
  // En montant, le personnage reste affiché tant que le véhicule n'est pas détecté
  let vuePrecedente = 'pied'
  new MutationObserver(() => {
    const vue = scene.dataset.vue
    if (vue === vuePrecedente) return
    vuePrecedente = vue
    if (vue === 'pied') {
      delete scene.dataset.attente
      if (!vehiculeConnu) effacerSilhouette()
    } else if (!vehiculeConnu) scene.dataset.attente = 'oui'
  }).observe(scene, { attributes: true, attributeFilter: ['data-vue'] })

  // Boucliers : avant en haut, droite, arrière en bas, gauche
  const faces = [225, 315, 45, 135].map(depart => jauge(vol, depart, BLEU))
  const nomsFaces = [[710, 133], [1230, 133], [1230, 608], [710, 608]]
    .map(([x, y]) => texte(vol, x, y, '', 24, BLEU, 'middle'))
  fixe(texte(vol, 670, CY - 30, 'SPEED', 16, GRIS, 'middle', 4), 'Speed')
  const vitesse = texte(vol, 670, CY + 16, '—', 46, '#dfe5e8', 'middle')
  texte(vol, 670, CY + 46, 'm/s', 16, GRIS, 'middle')
  fixe(texte(vol, 1270, CY - 44, 'DECOY', 16, GRIS, 'middle', 4), 'Decoy')
  const decoy = texte(vol, 1270, CY - 4, '—', 36, '#dfe5e8', 'middle')
  fixe(texte(vol, 1270, CY + 38, 'NOISE', 16, GRIS, 'middle', 4), 'Noise')
  const noise = texte(vol, 1270, CY + 78, '—', 36, '#dfe5e8', 'middle')

  // ----- Panneau de droite en vol -----
  fixe(titre(vol, 1810, 42, 'SHIP'), 'Ship')
  const coque = texte(vol, 2514, 82, '', 22, VERT, 'end')
  const nomVaisseau = texte(vol, 1822, 82, '—', 30)
  const position = texte(vol, 1822, 114, '', 18, GRIS)
  const zone = fixe(texte(vol, 2514, 114, 'ARMISTICE', 18, VERT, 'end'), 'Armistice')
  const hydrogene = barre(vol, 1822, 156, 330, 'Hydrogen', BLEU)
  const carburant = barre(vol, 2184, 156, 330, 'Quantum fuel', MAUVE)
  const boost = barre(vol, 1822, 206, 330, 'Boost', ORANGE)
  const force = barre(vol, 2184, 206, 330, 'G-force', VERT)
  trait(vol, 244)
  const instruments = [['altitude', 'Altitude'], ['radar', 'Above ground'], ['montee', 'Vert. speed'], ['cap', 'Heading']]
    .map(([cle, nom], i) => {
      fixe(texte(vol, 1822 + i * 175, 278, nom, 15, GRIS), nom)
      return [cle, texte(vol, 1822 + i * 175, 312, '—', 28)]
    })
  trait(vol, 336)
  fixe(titre(vol, 1822, 372, 'QUANTUM TRAVEL'), 'Quantum travel')
  const destination = texte(vol, 1822, 412, '—', 30)
  const arrivee = texte(vol, 2514, 412, '', 24, GRIS, 'end')
  const saut = barre(vol, 1822, 444, 692, 'Spool', MAUVE)
  trait(vol, 476)
  fixe(titre(vol, 1822, 510, 'ALERTS'), 'Alerts')
  const ALERTES = ['pwr', 'wpn', 'thr', 'shld', 'cool', 'qdrv', 'radr', 'prox', 'hit', 'misl']
  const voyantsAlerte = ALERTES.map((cle, i) => {
    const x = 1822 + (i % 5) * 140
    const y = 524 + Math.floor(i / 5) * 40
    const g = el(vol, 'g')
    const fond = el(g, 'rect', { x, y, width: 130, height: 32, rx: 7 })
    const nom = texte(g, x + 65, y + 22, cle.toUpperCase(), 16, GRIS, 'middle')
    return { cle, g, fond, nom }
  })

  // ----- Portefeuille et CrimeStat, communs aux deux vues -----
  trait(svg, 620)
  libelle(titre(svg, 1822, 650, 'WALLET'), 'Wallet')
  const solde = texte(svg, 1822, 690, '—', 34)
  libelle(titre(svg, 2294, 650, 'CRIMESTAT'), 'CrimeStat')
  const etoiles = [0, 1, 2, 3, 4].map(i => el(svg, 'rect', { x: 2294 + i * 45, y: 674, width: 38, height: 14, rx: 4 }))

  // ----- Bandeau du contrat, commun aux deux vues -----
  const objectif = texte(svg, 360, 56, '—', 30)
  const suite = texte(svg, 360, 72, '', 24)
  const donneur = texte(svg, 360, 90, '', 17, GRIS)
  const chrono = texte(svg, 1520, 56, '', 34, '#dfe5e8', 'end')
  const legendeChrono = fixe(texte(svg, 1520, 88, 'TIME LEFT', 14, GRIS, 'end'), 'Time left')
  const avancement = el(svg, 'g')
  const compte = texte(svg, 1645, 88, '', 14, GRIS, 'middle')
  let echeance = null

  function decompter () {
    legendeChrono.style.display = echeance ? '' : 'none'
    if (!echeance) { chrono.textContent = ''; return }
    const s = Math.max(0, Math.round((echeance - Date.now()) / 1000))
    const heures = Math.floor(s / 3600)
    chrono.textContent = (heures ? heures + ':' : '') + duree(s % 3600)
    chrono.setAttribute('fill', s < 300 ? ROUGE : '#dfe5e8')
  }
  setInterval(() => { if (echeance) decompter() }, 1000)

  // Écrit un texte et ne le coupe que s'il dépasse vraiment la largeur disponible
  function caser (noeud, contenu, largeur) {
    noeud.textContent = contenu
    let n = contenu.length
    while (n > 0 && noeud.getComputedTextLength() > largeur) noeud.textContent = contenu.slice(0, --n).trimEnd() + '…'
  }

  // L'objectif tient sur une ligne en grand, sinon sur deux lignes un peu plus petites
  function ecrireObjectif (contenu, largeur) {
    objectif.setAttribute('font-size', 30)
    objectif.setAttribute('y', 56)
    donneur.setAttribute('y', 90)
    suite.textContent = ''
    objectif.textContent = contenu
    if (objectif.getComputedTextLength() <= largeur) return
    objectif.setAttribute('font-size', 24)
    objectif.setAttribute('y', 46)
    donneur.setAttribute('y', 96)
    const mots = contenu.split(' ')
    let n = mots.length
    do objectif.textContent = mots.slice(0, --n).join(' ')
    while (n > 1 && objectif.getComputedTextLength() > largeur)
    caser(suite, mots.slice(n).join(' '), largeur)
  }

  // ----- Historique des contrats suivis depuis le lancement (rien n'est enregistré sur le disque) -----
  const PAR_PAGE = 5
  let historique = []
  let actuel = null
  let pageHistorique = 0
  let onglet = 'sessions'

  style.textContent += `
    #voir-historique { left: 164px; top: 14px; width: 1610px; height: 92px; background: none; border: 0; border-radius: 16px }
    #scene > #historique { left: 164px; top: 14px; width: 2382px; height: 692px; z-index: 5;
      background: #101215; border: 1.5px solid #353a41; border-radius: 16px }
    #historique button { position: absolute; border-radius: 4px 16px }
    #historique span { position: absolute; white-space: nowrap; overflow: hidden; text-overflow: ellipsis }
    #historique .carte { left: 30px; width: 2322px; height: 100px; border: 1.5px solid #353a41; border-radius: 4px 18px;
      background: linear-gradient(180deg, #1c1f24, #0e1013) }
    #historique .carte.suivie { border-color: var(--accent);
      box-shadow: inset 0 0 22px color-mix(in srgb, var(--accent) 20%, transparent) }`

  const panneau = document.createElement('div')
  panneau.id = 'historique'
  panneau.hidden = true
  const ouvrir = document.createElement('button')
  ouvrir.id = 'voir-historique'
  scene.insertBefore(ouvrir, document.getElementById('pages'))
  scene.insertBefore(panneau, document.getElementById('confirmation'))
  const lienHistorique = texte(svg, 185, 78, '', 14, GRIS, 'start', 2)
  auLangue(() => { lienHistorique.textContent = tr('JOURNAL ▾') })

  function element (parent, balise, contenu, css, classe) {
    const e = document.createElement(balise)
    e.textContent = contenu
    e.style.cssText = css
    if (classe) e.className = classe
    parent.append(e)
    return e
  }
  const bouton = (contenu, css, action) => { element(panneau, 'button', contenu, css).onclick = action }

  // « Deliver 3/5 boxes » et « Deliver 4/5 boxes » sont le même objectif qui avance
  const sansCompteur = t => t.replace(/\d+\s*\/\s*\d+/g, '')

  function memoriser (c) {
    const avant = actuel
    actuel = null
    if (c?.suivi && (c.titre || c.objectif)) {
      actuel = [c.titre, c.donneur, c.fin].join('|')
      const ancien = historique.find(h => h.cle === actuel)
      const objectifs = (ancien?.objectifs || []).filter(o => !c.objectif || sansCompteur(o) !== sansCompteur(c.objectif))
      if (c.objectif) objectifs.unshift(c.objectif)
      const fiche = { cle: actuel, titre: c.titre, donneur: c.donneur, faits: c.faits, total: c.total, fin: c.fin,
        objectifs: objectifs.slice(0, 4),
        vu: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) }
      // Le plus récemment suivi en haut, 20 contrats au maximum
      historique = [fiche, ...historique.filter(h => h.cle !== actuel)].slice(0, 20)
    }
    if (!panneau.hidden && onglet === 'contrats' && (c?.suivi || avant)) dessinerHistorique()
  }

  function dessinerHistorique () {
    panneau.replaceChildren()
    element(panneau, 'span', tr('Journal de bord'), 'left:30px;top:26px;font-size:30px;width:400px')
    ;[['sessions', 'SESSIONS', 440], ['contrats', 'CONTRATS', 690]].forEach(([code, nom, x]) => {
      const b = element(panneau, 'button', tr(nom), 'left:' + x + 'px;top:20px;width:230px;height:66px')
      if (code === onglet) b.style.cssText += ';border-color:var(--accent);box-shadow:inset 0 0 22px color-mix(in srgb, var(--accent) 35%, transparent)'
      b.onclick = () => { onglet = code; dessinerHistorique() }
    })
    bouton(tr('FERMER'), 'left:2170px;top:20px;width:180px;height:66px', () => { panneau.hidden = true })
    if (onglet === 'sessions') return Journal.dessiner(panneau, dessinerHistorique)
    element(panneau, 'span', tr('Depuis le lancement de SCCP. L’état affiché est le dernier connu.'),
      'left:950px;top:40px;font-size:17px;width:970px;color:' + GRIS)
    bouton(tr('EFFACER'), 'left:1950px;top:20px;width:200px;height:66px', () => {
      historique = historique.filter(h => h.cle === actuel)
      pageHistorique = 0
      dessinerHistorique()
    })
    const pages = Math.max(1, Math.ceil(historique.length / PAR_PAGE))
    pageHistorique = (pageHistorique + pages) % pages
    if (!historique.length) {
      element(panneau, 'span', tr('Aucun contrat suivi pour le moment.'), 'left:30px;top:130px;font-size:26px;color:' + GRIS)
    }
    historique.slice(pageHistorique * PAR_PAGE, (pageHistorique + 1) * PAR_PAGE).forEach((h, rang) => {
      const carte = element(panneau, 'div', '', 'top:' + (102 + rang * 106) + 'px', 'carte' + (h.cle === actuel ? ' suivie' : ''))
      element(carte, 'span', h.titre || enJeu('Contract'), 'left:24px;top:8px;width:1900px;font-size:26px')
      element(carte, 'span', h.donneur || '', 'left:24px;top:42px;width:1900px;font-size:17px;color:' + GRIS)
      element(carte, 'span', h.objectifs.join('   ·   '), 'left:24px;top:67px;width:1900px;font-size:19px')
      element(carte, 'span', h.total ? h.faits + ' / ' + h.total + ' ' + enJeu('Objectives').toUpperCase() : '', 'right:24px;top:14px;font-size:22px')
      element(carte, 'span', h.cle === actuel ? tr('SUIVI EN CE MOMENT') : tr('Vu à {h}', { h: h.vu }),
        'right:24px;top:58px;font-size:17px;color:' + (h.cle === actuel ? 'var(--accent)' : GRIS))
    })
    if (pages > 1) {
      bouton('◀', 'left:960px;top:636px;width:90px;height:48px', () => { pageHistorique--; dessinerHistorique() })
      element(panneau, 'span', tr('Page {p} sur {n}', { p: pageHistorique + 1, n: pages }), 'left:1110px;top:646px;font-size:24px')
      bouton('▶', 'left:1330px;top:636px;width:90px;height:48px', () => { pageHistorique++; dessinerHistorique() })
    }
  }

  ouvrir.onclick = () => { pageHistorique = 0; onglet = 'sessions'; Journal.ouvert(); panneau.hidden = false; dessinerHistorique() }
  auLangue(() => { if (!panneau.hidden) dessinerHistorique() })
  setInterval(() => { if (!panneau.hidden && onglet === 'sessions') dessinerHistorique() }, 10000)
  // Toucher le menu de gauche referme l'historique
  for (const id of ['onglets', 'ouvrir-reglages', 'quitter']) {
    document.getElementById(id).addEventListener('click', () => { panneau.hidden = true })
  }

  function contrat (c) {
    memoriser(c)
    // La place libre s'arrête avant le chrono, ou avant la barre d'avancement
    const place = c?.fin ? 1020 : 1160
    ecrireObjectif(!c ? '—' : !c.suivi ? enJeu('No tracked contract') : c.objectif || c.titre || enJeu('Contract'), place)
    objectif.setAttribute('fill', c?.suivi ? '#dfe5e8' : GRIS)
    caser(donneur, [c?.donneur, c?.objectif && c?.titre].filter(Boolean).join('  ·  '), place)
    echeance = c?.fin || null
    decompter()
    avancement.replaceChildren()
    const total = c?.total || 0
    compte.textContent = total ? c.faits + ' / ' + total + ' ' + enJeu('Objectives').toUpperCase() : ''
    if (!total) return
    // Un segment par objectif, ou une seule barre au-delà de 10
    const morceaux = total <= 10 ? total : 1
    const largeur = (190 - (morceaux - 1) * 8) / morceaux
    for (let i = 0; i < morceaux; i++) {
      const x = 1550 + i * (largeur + 8)
      el(avancement, 'rect', { x, y: 44, width: largeur, height: 10, rx: 4, fill: '#ffffff1c' })
      const part = morceaux === 1 ? c.faits / total : (i < c.faits ? 1 : 0)
      if (part > 0) el(avancement, 'rect', { x, y: 44, width: largeur * part, height: 10, rx: 4, fill: 'var(--accent)' })
    }
  }

  const vide = v => v === null || v === undefined
  const avec = (v, ecrire) => vide(v) ? '—' : ecrire(v)
  const pourcent = v => avec(v, n => Math.round(n * 100) + ' %')
  const millier = v => avec(v, n => n.toLocaleString('en-US').replace(/,/g, ' '))
  const duree = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0')
  const distance = m => m >= 1e9 ? (m / 1e9).toFixed(1) + ' Gm' : m >= 1e6 ? (m / 1e6).toFixed(1) + ' Mm' : Math.round(m / 1000) + ' km'
  // Raccourcit un nom trop long pour sa place
  const court = (t, n) => t.length > n ? t.slice(0, n - 1) + '…' : t

  const IVRESSE = [['Sober', VERT], ['Mild', ORANGE], ['Intoxicated', ORANGE], ['Overdose', ROUGE]]
  const SAUT = { OFF: 'Drive off', IDLE: 'No destination', ALIGNING: 'Aligning', TRAVELING: 'Traveling', COOLDOWN: 'Cooling down' }

  let dernieres = null
  function afficher (d) {
    dernieres = d
    contrat(d?.contrat)
    const p = d?.perso
    for (const { cle, couleur, remplir, valeur } of vitales) {
      const v = p?.[cle]
      const n = Alertes.niveau(cle, v)
      const teinte = Alertes.COULEURS[n] || couleur
      remplir(v || 0, teinte)
      valeur.textContent = pourcent(v)
      valeur.setAttribute('fill', teinte)
      valeur.classList.toggle('bas', n === 3)
    }
    coeur.textContent = avec(p?.coeur, String)
    // Le cœur bat au rythme affiché
    const rythme = p?.coeur > 0 ? (60 / p.coeur).toFixed(2) + 's' : ''
    if (battant.dataset.rythme !== rythme) {
      battant.dataset.rythme = rythme
      battant.style.animation = rythme ? '' : 'none'
      battant.style.animationDuration = rythme
    }
    temperature.textContent = avec(p?.temperature, t => t.toFixed(1))
    const i = IVRESSE[p?.ivresse]
    ivresse.textContent = i ? enJeu(i[0]) : '—'
    ivresse.setAttribute('fill', i ? i[1] : '#dfe5e8')

    const noms = d?.lieu?.noms || []
    lieuNom.textContent = court(noms[noms.length - 1] || (d?.lieu ? enJeu('Unknown location') : '—'), 40)
    lieuChemin.textContent = court(noms.slice(0, -1).join(' › '), 48)
    armistice.style.display = zone.style.display = d?.lieu?.armistice ? '' : 'none'
    juridiction.textContent = d?.lieu ? court(d.lieu.juridiction || enJeu('None'), 22) : '—'

    const e = d?.environnement
    air.textContent = e ? enJeu(e.respirable ? 'Breathable' : 'Not breathable') : '—'
    air.setAttribute('fill', !e ? '#dfe5e8' : e.respirable ? VERT : ROUGE)
    dehors.textContent = avec(e?.temperature, t => t + ' °C')
    pression((p?.pression || 0) / 2, avec(p?.pression, v => v.toFixed(2) + ' atm'))
    gravite((p?.gravite || 0) / 2, avec(p?.gravite, v => v.toFixed(2) + ' g'))
    radiation.textContent = avec(e?.radiation, v => v === 0 ? enJeu('None') : String(v))

    const v = d?.vaisseau
    dessinerSilhouette(v)
    nomVaisseau.textContent = court(v?.nom || '—', 36)
    coque.textContent = avec(v?.coque, c => enJeu('Hull').toUpperCase() + ' ' + pourcent(c))
    coque.setAttribute('fill', Alertes.COULEURS[Alertes.niveau('coque', v?.coque)] || VERT)
    position.textContent = court(noms.slice(-3).join(' › '), 56)
    vitesse.textContent = avec(v?.vitesse, String)
    const reservoir = n => Alertes.COULEURS[Alertes.niveau('carburant', n)]
    hydrogene(v?.hydrogene, pourcent(v?.hydrogene), reservoir(v?.hydrogene))
    carburant(v?.quantum, pourcent(v?.quantum), reservoir(v?.quantum))
    boost(v?.boost, pourcent(v?.boost))
    force(Math.abs(v?.g || 0) / 8, avec(v?.g, n => n.toFixed(1) + ' g'))
    const unites = { altitude: ' m', radar: ' m', montee: ' m/s', cap: '°' }
    for (const [cle, champ] of instruments) champ.textContent = avec(v?.[cle], n => millier(n) + unites[cle])

    // 4 faces, 2 faces (avant et arrière) ou une seule bulle
    const f = v?.boucliers || []
    const quatre = f.length === 4
    const valeurs = quatre ? [f[0], f[3], f[1], f[2]] : f.length === 2 ? [f[0], null, f[1], null]
      : f.length === 1 ? [f[0], f[0], f[0], f[0]] : [null, null, null, null]
    const noms4 = quatre ? ['Front', 'Right', 'Rear', 'Left'] : f.length === 2 ? ['Front', '', 'Rear', ''] : ['Shield', '', '', '']
    valeurs.forEach((n, rang) => {
      const couleur = Alertes.COULEURS[Alertes.niveau('coque', n)] || BLEU
      faces[rang](n || 0, couleur)
      nomsFaces[rang].textContent = noms4[rang] && !vide(n) ? enJeu(noms4[rang]).toUpperCase() + ' ' + pourcent(n) : ''
      nomsFaces[rang].setAttribute('fill', couleur)
    })
    decoy.textContent = avec(d?.leurres?.decoy, String)
    noise.textContent = avec(d?.leurres?.noise, String)

    const q = v?.saut
    destination.textContent = q ? court(q.destination ? '→ ' + q.destination : (SAUT[q.etat] ? enJeu(SAUT[q.etat]) : '—'), 34) : '—'
    arrivee.textContent = [!vide(q?.secondes) && enJeu('ETA') + ' ' + duree(q.secondes), !vide(q?.metres) && distance(q.metres)]
      .filter(Boolean).join('  ·  ')
    const enAlignement = q?.etat === 'ALIGNING'
    saut(enAlignement ? q.charge : 0, enAlignement ? pourcent(q.charge) + ' · ' + enJeu('Calibration').toUpperCase() + ' ' + pourcent(q.calibrage) : '—')

    for (const { cle, g, fond, nom } of voyantsAlerte) {
      const etat = v?.alertes?.[cle] || ''
      const couleur = etat.startsWith('MAJOR') ? ROUGE : etat.startsWith('MINOR') ? ORANGE : null
      fond.setAttribute('fill', couleur ? couleur + '33' : 'none')
      fond.setAttribute('stroke', couleur || '#ffffff22')
      fond.setAttribute('stroke-dasharray', etat === 'OFF' ? '5 4' : 'none')
      nom.setAttribute('fill', couleur || (etat === 'NOMINAL' ? '#dfe5e8' : '#5d666d'))
      g.classList.toggle('clignote', etat.endsWith('FLASHING'))
    }

    solde.textContent = vide(d?.uec) ? '—' : millier(d.uec) + ' aUEC'
    etoiles.forEach((r, rang) => r.setAttribute('fill', rang < (d?.crimestat || 0) ? ROUGE : '#ffffff1c'))
  }

  if (!scene.dataset.vue) scene.dataset.vue = 'pied'
  afficher(null)
  sccp.surDonnees(afficher)
  Alertes.surChangement(() => afficher(dernieres))
  sccp.textesJeu?.().then(textes => {
    jeu = textes || {}
    for (const [noeud, mot] of libelles) noeud.textContent = enJeu(mot).toUpperCase()
    afficher(dernieres)
  })
})()
