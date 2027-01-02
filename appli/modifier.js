// Disposition des boutons : où ils sont sur chaque onglet, et le mode MODIFIER
const EMOTES = '__emotes'
let edition = false
let choix = null          // emplacement touché en mode MODIFIER
let autoAvant = true
let tour = 0
let actifs = []           // les boutons affichés, tels que l'application les connaît

function lireDisposition () {
  try { return JSON.parse(localStorage.getItem('disposition')) || {} } catch { return {} }
}
const garderDisposition = d => localStorage.setItem('disposition', JSON.stringify(d))

// Disposition de départ d'un onglet : les boutons dans l'ordre, EMOTES en bas
function parDefaut (nom, boutons) {
  const places = PLACES.map(() => null)
  if (nom === 'On foot' && menuEmotes()) places[21] = EMOTES
  let rang = 0
  for (let i = 0; i < places.length && rang < boutons.length; i++) {
    if (!places[i]) places[i] = boutons[rang++].action
  }
  return places
}

// Met la disposition d'accord avec les boutons affichés (ceux des Réglages)
function accorder (parOnglet, liste) {
  const gardee = lireDisposition()
  const libre = {}
  const enTrop = {}
  if (!Object.keys(gardee).length) {
    for (const [nom, boutons] of Object.entries(parOnglet)) {
      libre[nom] = parDefaut(nom, boutons)
      enTrop[nom] = boutons.filter(b => !libre[nom].includes(b.action)).length
    }
    return { places: libre, enTrop }
  }
  const existe = a => a === EMOTES ? menuEmotes() : liste.some(b => b.action === a)
  for (const nom of new Set([...Object.keys(parOnglet), ...Object.keys(gardee)])) {
    libre[nom] = PLACES.map((_, i) => existe(gardee[nom]?.[i]) ? gardee[nom][i] : null)
  }
  // Un bouton activé dans les Réglages et posé nulle part prend la première place libre de son onglet
  const posee = a => Object.values(libre).some(p => p.includes(a))
  const nouveaux = liste.map(b => [ongletDe(b), b.action])
  if (menuEmotes()) nouveaux.unshift(['On foot', EMOTES])
  for (const [nom, action] of nouveaux) {
    if (posee(action)) continue
    const i = action === EMOTES && !libre[nom][21] ? 21 : libre[nom].indexOf(null)
    if (i >= 0) libre[nom][i] = action
    else enTrop[nom] = (enTrop[nom] || 0) + 1
  }
  garderDisposition(libre)
  return { places: libre, enTrop }
}

function boutonMenuEmotes () {
  const menu = creer('button', '', 'emplacement')
  menu.style.setProperty('--c', VIOLET)
  menu.append(dessin('cmd:emote_wave'), creer('span', 'Emotes', 'nom'))
  menu.onclick = ouvrirEmotes
  return menu
}

function charger () {
  const moi = ++tour
  return Promise.all([sccp.boutons(), sccp.nomsJeu?.()]).then(([liste, noms]) => {
    if (moi !== tour) return
    nomsJeu = noms || {}
    actifs = liste
    for (const n in panneaux) {
      boutonsOnglet[n].remove()
      delete panneaux[n]
      delete boutonsOnglet[n]
    }
    for (const a in temoins) delete temoins[a]
    document.getElementById('pages').replaceChildren()

    const parOnglet = {}
    for (const nom of FIXES) parOnglet[nom] = []
    for (const b of liste) {
      const nom = ongletDe(b)
      if (!parOnglet[nom]) parOnglet[nom] = []
      parOnglet[nom].push(b)
    }
    const { places, enTrop } = accorder(parOnglet, liste)

    for (const nom of Object.keys(places)) {
      ajouterOnglet(nom)
      if (edition) boutonsOnglet[nom].onclick = () => { choix = null; montrer(nom); charger() }
      places[nom].forEach((action, i) => {
        const b = liste.find(x => x.action === action)
        let element
        if (action === EMOTES) element = boutonMenuEmotes()
        else if (b) element = temoins[action] = boutonAction(b)
        else if (edition) element = creer('button', '+', 'emplacement vide')
        else return
        if (edition) {
          element.onpointerdown = element.onpointerup = element.onpointercancel = element.onpointerleave = null
          element.onclick = () => toucher(nom, i, action)
          if (choix?.onglet === nom && choix.place === i) element.classList.add('choisie')
          else if (action) element.classList.add('deplacable')
        }
        panneaux[nom].append(placer(element, i))
      })
      if (!edition && !places[nom].some(Boolean)) {
        const aide = creer('span', tr('Touche MODIFIER pour ajouter des boutons'))
        aide.style.cssText = 'left:200px;top:140px;font-size:22px;color:#8b9199'
        panneaux[nom].append(aide)
      }
      if (enTrop[nom]) {
        const avis = creer('span', tr('{n} bouton(s) actif(s) sans place sur cette page', { n: enTrop[nom] }))
        avis.style.cssText = 'left:1280px;top:690px;font-size:16px;color:#f0826c'
        panneaux[nom].append(avis)
      }
    }
    document.getElementById('onglets').classList.toggle('serre', Object.keys(places).length > 5)
    montrer(panneaux[courant] ? courant : 'On foot')
    if (auto) montrer(situation)
    peindre()
    barreEdition()
  })
}

// ----- Mode MODIFIER -----
const styleModifier = document.createElement('style')
styleModifier.textContent = `
  #scene #onglets { height: 388px }
  #onglets button { gap: 0; font-size: 15px; padding-bottom: 9px }
  #onglets svg { width: 24px; height: 24px }
  #onglets.serre svg { display: none }
  #onglets.edition button::after { display: none }
  #modifier { top: 452px }
  #scene > #modifier.actif { color: #fff; border-color: var(--accent);
    box-shadow: inset 0 0 22px color-mix(in srgb, var(--accent) 22%, transparent) }
  #scene .emplacement.deplacable { border-style: dashed }
  #scene .emplacement.choisie { border-color: #fff; box-shadow: 0 0 24px #ffffff88 }
  #scene #barre-edition { left: 560px; top: 112px; width: 820px; height: 500px; z-index: 3; pointer-events: none }
  #barre-edition span { position: absolute; left: 0; width: 820px; text-align: center; font-size: 19px }
  #barre-edition button { position: absolute; top: 404px; width: 218px; height: 76px; pointer-events: auto }
  #barre-edition .retirer { border-color: #f0826c; color: #f0826c }
  #scene > #choisir { top: 14px; width: 1886px; height: 692px; z-index: 6;
    background: #101215; border: 1.5px solid #353a41; border-radius: 16px }
  #choisir button { position: absolute; border-radius: 4px 16px; overflow: hidden }
  #choisir button.ici { border-color: var(--accent); box-shadow: inset 0 0 22px color-mix(in srgb, var(--accent) 22%, transparent) }
  #choisir span { position: absolute }
  #choisir .commande { width: 374px; height: 112px; font-size: 23px; text-transform: uppercase; line-height: 1.1 }
  #choisir button.famille { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;
    font-size: 14px; line-height: 1.1; padding: 2px; border-bottom-width: 3px }
  #choisir .famille svg { width: 28px; height: 28px }
  #choisir .commande small { display: block; font-size: 14px; color: #8b9199; text-transform: none }`
document.head.append(styleModifier)

const barre = document.createElement('div')
barre.id = 'barre-edition'
barre.hidden = true
const panneauChoix = document.createElement('div')
panneauChoix.id = 'choisir'
panneauChoix.hidden = true
const modifier = document.createElement('button')
modifier.id = 'modifier'
modifier.className = 'rail'
ICONES.crayon = '<path d="M4 20l1-5L16 4l4 4L9 19zM14 6l4 4"/>'
{
  const scene = document.getElementById('scene')
  scene.append(modifier)
  scene.insertBefore(barre, document.getElementById('confirmation'))
  scene.insertBefore(panneauChoix, document.getElementById('confirmation'))
}

function barreEdition () {
  modifier.replaceChildren(dessin('crayon'), tr(edition ? 'TERMINER' : 'MODIFIER'))
  modifier.classList.toggle('actif', edition)
  // Pas de mention AUTO ou MANUEL pendant qu'on modifie
  document.getElementById('onglets').classList.toggle('edition', edition)
  barre.hidden = !edition
  barre.replaceChildren()
  if (!edition) return
  const pris = choix && choix.action
  barre.append(creer('span', tr(pris ? 'Touche l’emplacement de destination' : 'Touche un bouton ou un « + »')))
  if (!pris) return
  const ajouter = (contenu, x, classe, action) => {
    const b = creer('button', contenu, classe)
    b.style.left = x + 'px'
    b.onclick = action
    barre.append(b)
  }
  ajouter(tr('REMPLACER'), 184, '', () => ouvrirChoix(choix.onglet, choix.place))
  ajouter(tr('RETIRER'), 418, 'retirer', () => retirer(choix.onglet, choix.place))
}

function basculerEdition (voulu) {
  if (edition === voulu) return
  edition = voulu
  choix = null
  panneauChoix.hidden = true
  if (edition) {
    autoAvant = auto
    auto = false
    document.getElementById('emotes').hidden = true
  } else {
    auto = autoAvant
  }
  charger()
}
modifier.onclick = () => basculerEdition(!edition)
for (const id of ['ouvrir-reglages', 'voir-historique']) {
  document.getElementById(id).addEventListener('click', () => basculerEdition(false))
}

function toucher (onglet, place, action) {
  if (choix?.action && choix.onglet === onglet) {
    if (choix.place !== place) {
      figer()
      const d = lireDisposition()
      const p = d[onglet]
      ;[p[place], p[choix.place]] = [p[choix.place], p[place]]
      garderDisposition(d)
    }
    choix = null
    charger()
  } else if (action) {
    choix = { onglet, place, action }
    charger()
  } else {
    ouvrirChoix(onglet, place)
  }
}

// La première modification fige la disposition de tous les onglets
function figer () {
  if (Object.keys(lireDisposition()).length) return
  const parOnglet = {}
  for (const nom of FIXES) parOnglet[nom] = []
  for (const b of actifs) (parOnglet[ongletDe(b)] ||= []).push(b)
  const d = {}
  for (const [nom, boutons] of Object.entries(parOnglet)) d[nom] = parDefaut(nom, boutons)
  garderDisposition(d)
}

// Un bouton qui n'est plus posé nulle part devient « Masqué » dans les Réglages
async function masquerSiAbsent (d, action) {
  if (!action || Object.values(d).some(p => p.includes(action))) return
  if (action === EMOTES) localStorage.setItem('menuEmotes', 'non')
  else if (actifs.some(b => b.action === action)) await sccp.basculer(action)
}

async function retirer (onglet, place) {
  figer()
  const d = lireDisposition()
  const ancienne = d[onglet][place]
  d[onglet][place] = null
  garderDisposition(d)
  choix = null
  await masquerSiAbsent(d, ancienne)
  charger()
}

async function poser (onglet, place, action) {
  const d = lireDisposition()
  const p = d[onglet] ||= PLACES.map(() => null)
  const ancienne = p[place]
  const deja = p.indexOf(action)
  if (deja >= 0) p[deja] = null
  p[place] = action
  garderDisposition(d)
  choix = null
  panneauChoix.hidden = true
  if (action === EMOTES) localStorage.setItem('menuEmotes', 'oui')
  else if (!actifs.some(b => b.action === action)) await sccp.basculer(action)
  if (ancienne !== action) await masquerSiAbsent(d, ancienne)
  charger()
}

// ----- Choix d'une commande -----
// Famille proposée à l'ouverture selon l'onglet
const DEPART = { 'On foot': ['personnage'], Flight: ['vol'], Scan: ['metiers', 'Scan'],
  Mining: ['metiers', 'Minage'], Salvage: ['metiers', 'Récupération'] }

async function ouvrirChoix (onglet, place) {
  figer()
  const toutes = await sccp.catalogue()
  toutes.push({ action: EMOTES, libelle: tr('Bouton EMOTES'), page: 'Emotes' })
  let [categorie, sous = ''] = DEPART[onglet] || ['vol']
  let recherche = ''
  let clavier = false
  let numero = 0
  const nom = b => b.action === EMOTES ? tr('Bouton EMOTES') : nomDe(b)
  const categorieDe = b => b.action === EMOTES ? 'emotes' : Familles.groupe(b)
  // Le panneau s'ouvre du côté opposé à l'emplacement touché
  panneauChoix.style.left = (PLACES[place][0] < 1100 ? 660 : 164) + 'px'
  panneauChoix.hidden = false

  function zone (x, y, l, h, contenu, action, classe = '') {
    const b = creer('button', contenu, classe)
    b.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + l + 'px;height:' + h + 'px'
    b.onclick = action
    panneauChoix.append(b)
    return b
  }
  function ecrit (x, y, contenu, taille) {
    const s = creer('span', contenu)
    s.style.cssText = 'left:' + x + 'px;top:' + y + 'px;font-size:' + taille + 'px'
    panneauChoix.append(s)
  }
  const puis = quoi => () => { quoi(); dessiner() }

  function dessiner () {
    panneauChoix.replaceChildren()
    ecrit(30, 26, tr('Quel bouton placer ici ?'), 32)
    zone(1060, 18, 590, 62, recherche ? recherche.toUpperCase() : tr('Rechercher…'),
      puis(() => { clavier = !clavier; numero = 0 }), clavier ? 'ici' : '')
    zone(1670, 18, 180, 62, tr('ANNULER'), () => { panneauChoix.hidden = true })
    Familles.CLASSEMENT.forEach(([cle, titre, icone, couleur], i) => {
      const b = zone(30 + (i % 2) * 124, 100 + Math.floor(i / 2) * 98, 116, 92, '',
        puis(() => { categorie = cle; sous = ''; recherche = ''; numero = 0 }), 'famille')
      const image = dessin(icone)
      image.style.color = couleur
      b.append(image, tr(titre))
      b.style.borderBottomColor = couleur
      if (!recherche && cle === categorie) {
        b.style.borderColor = couleur
        b.style.background = couleur + '26'
      }
    })

    const famille = toutes.filter(b => categorieDe(b) === categorie)
    const liste = (recherche
      ? toutes.filter(b => sansAccent(nom(b) + ' ' + b.action).includes(recherche))
      : famille.filter(b => !sous || Familles.sousGroupe(b) === sous)
    ).sort((a, b) => nom(a).localeCompare(nom(b)))

    const avecSous = !recherche && !clavier
    if (avecSous) {
      const classe = Familles.CLASSEMENT.find(c => c[0] === categorie)
      const noms = ['', ...classe[4].map(s => s[0]), ...(classe[4].length ? ['Divers'] : [])]
        .filter(n => !n || famille.some(b => Familles.sousGroupe(b) === n))
      const large = Math.min(210, Math.floor((1554 - (noms.length - 1) * 8) / noms.length))
      noms.forEach((n, i) => {
        const nombre = n ? famille.filter(b => Familles.sousGroupe(b) === n).length : famille.length
        const b = zone(300 + i * (large + 8), 100, large, 62, tr(n || 'Tout') + '  ' + nombre,
          puis(() => { sous = n; numero = 0 }), n === sous ? 'ici' : '')
        b.style.fontSize = (large < 205 ? 16 : 20) + 'px'
      })
    }

    const haut = avecSous ? 176 : 100
    const parPage = clavier ? 8 : 12
    const pages = Math.max(1, Math.ceil(liste.length / parPage))
    numero = (numero + pages) % pages
    const ici = lireDisposition()[onglet] || []
    liste.slice(numero * parPage, (numero + 1) * parPage).forEach((b, i) => {
      const c = zone(300 + (i % 4) * 390, haut + Math.floor(i / 4) * 125, 374, 112, nom(b),
        () => poser(onglet, place, b.action), 'commande')
      c.style.borderLeft = '8px solid ' + (b.action === EMOTES ? VIOLET : styleDe(b)[2])
      const note = ici.includes(b.action) ? tr('Déjà sur cette page') : b.touche ? tr('Clavier : {t}', { t: touches(b.touche) }) : ''
      if (note) c.append(creer('small', note))
    })
    if (!liste.length) ecrit(300, haut + 30, tr('Aucune commande trouvée.'), 24)

    if (clavier) {
      const taper = t => puis(() => { recherche = t; numero = 0 })
      ;rangeesClavier().map((r, i) => i === 2 ? r + '_' : r).forEach((rangee, r) => {
        [...rangee].forEach((l, i) => zone(300 + i * 120, 424 + r * 84, 110, 76, l.toUpperCase(), taper(recherche + l)))
      })
      zone(1140, 592, 120, 76, '⌫', taper(recherche.slice(0, -1)))
      zone(1520, 424, 180, 76, tr('Espace'), taper(recherche + ' '))
      zone(1520, 508, 180, 76, '◀', puis(() => { numero-- }))
      zone(1700, 508, 150, 76, '▶', puis(() => { numero++ }))
      zone(1520, 592, 330, 76, 'OK', puis(() => { clavier = false; numero = 0 }), 'ici')
    } else if (pages > 1) {
      zone(860, 612, 90, 62, '◀', puis(() => { numero-- }))
      ecrit(1000, 628, tr('Page {p} sur {n}', { p: numero + 1, n: pages }), 24)
      zone(1200, 612, 90, 62, '▶', puis(() => { numero++ }))
    }
  }
  dessiner()
}

// Reconstruit les boutons au démarrage et à chaque changement de langue
auLangue(charger)
