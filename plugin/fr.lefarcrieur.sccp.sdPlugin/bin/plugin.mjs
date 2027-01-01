// Plugin Stream Deck de SCCP : autonome, il parle directement au jeu avec le moteur « commun »
import { createRequire } from 'node:module'
import { writeFileSync, renameSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { streamDeck, SingletonAction } from '@elgato/streamdeck'
import { touche, information, releve, onde } from './touche.mjs'
import { ONGLETS, STYLES, NOMS, BLEU, VIOLET } from './apparence.mjs'
import { LANGUES, texte, tous } from './textes.mjs'

const require = createRequire(import.meta.url)
const telemetrie = require('../commun/telemetrie.js')
const clavier = require('../commun/clavier.js')
const preferences = require('../commun/preferences.js')
const { nomsJeu, langueJeu } = require('../commun/noms-jeu.js')
const familles = require('../commun/familles.js')

// La liste complète des commandes, construite comme dans l'application
const raccourcis = require('../commun/raccourcis.json')
const boutons = require('../commun/boutons.json').filter(b => !raccourcis.some(r => r.action === b.action))
const COMMANDES = new Map([...boutons, ...raccourcis].map(b => [b.action, b]))

let connecte = false
let allumes = []
let donnees = null
let api = null            // commandes que le jeu accepte par l'API
let noms = {}             // noms tirés de la traduction installée dans le jeu
let langue = 'en'         // touches Information : choisie dans leur panneau
let langueCommandes = 'en' // touches Commande : celle du jeu
let clignote = false
const touches = new Map() // chaque touche posée : { type, action, reglage, arme, minuterie, image }

const estEmote = b => b.page === 'Emotes' || /^emote_/i.test(b.action)
const nomOrigine = b => NOMS[b.action] || (/^emote_/i.test(b.action)
  ? b.action.slice(6).split('_').map(m => m.charAt(0).toUpperCase() + m.slice(1)).join(' ')
  : b.libelle.replace(/\\n/g, ' '))
const nomDe = b => noms[b.action] || nomOrigine(b)
function styleDe (b) {
  const cle = (b.action + ' ' + nomOrigine(b)).toLowerCase()
  if (estEmote(b)) return [null, 'screen', VIOLET]
  // L'icône vient du nom, la couleur de la famille, comme dans SCCP
  const style = STYLES.find(s => s[0].test(cle)) || [null, 'screen', BLEU]
  return [style[0], style[1], familles.couleur(b)]
}
function categorieDe (b) {
  if (estEmote(b)) return 'Emotes'
  if (/salvage/i.test(b.action)) return 'Salvage'
  if (/mining/i.test(b.action)) return 'Mining'
  return ONGLETS[b.page] || 'Autres'
}
const auClavier = b => b.touche !== undefined && !api?.has(b.action)
function raccourciDe (b) {
  const combinaison = clavier.lireTouche(b.action, b.touche)
  if (!combinaison) return texte('nonAssigne', langueCommandes)
  const lisibles = { lshift: 'Shift', rshift: 'Shift D', lalt: 'Alt', ralt: 'AltGr', lctrl: 'Ctrl', rctrl: 'Ctrl D' }
  return combinaison.split('+').map(n => lisibles[n] || n.toUpperCase()).join(' + ')
}

// Seuils d'alerte : ceux réglés dans SCCP s'il les a enregistrés, sinon ceux d'origine
const SEUILS = { active: true, sante: [50, 25, 10], oxygene: [50, 25, 10], carburant: [null, 25, 10], coque: [null, 70, 30] }
const ALERTES = [null, '#f2d94e', '#f28c38', '#f0524a']
const INFOS = {
  boucliers: { couleur: '#5bbbe6', seuils: 'coque', lire: d => { const f = (d.vaisseau?.boucliers || []).filter(n => n !== null); return f.length ? Math.min(...f) : null } },
  coque: { couleur: '#b4c2ce', seuils: 'coque', lire: d => d.vaisseau?.coque },
  hydrogene: { couleur: '#5bbbe6', seuils: 'carburant', lire: d => d.vaisseau?.hydrogene },
  quantum: { couleur: '#ab97ee', seuils: 'carburant', lire: d => d.vaisseau?.quantum },
  sante: { couleur: '#62cf9c', seuils: 'sante', lire: d => d.perso?.sante },
  oxygene: { couleur: '#5bbbe6', seuils: 'oxygene', lire: d => d.perso?.oxygene }
}
function niveau (cle, valeur, reglages) {
  if (reglages.active === false || valeur === null || valeur === undefined) return 0
  const r = reglages[cle]
  if (r?.actif === false) return 0
  const seuils = r?.seuils || SEUILS[cle]
  const p = Math.round(valeur * 100)
  for (let i = 2; i >= 0; i--) {
    if (seuils[i] !== null && (cle === 'coque' ? p < seuils[i] : p <= seuils[i])) return i + 1
  }
  return 0
}

// Relevés : ce que montre le panneau de droite de SCCP, une information par touche
const GRIS = '#c9d2da', TURQUOISE = '#46d3c2', INDIGO = '#8390ff', VERT = '#63d471', ORANGE = '#f28c38', ROUGE = '#f0524a'
const vide = v => v === null || v === undefined
const millier = v => v.toLocaleString('en-US').replace(/,/g, ' ')
const chiffre = (v, unite, couleur, ecrire = millier) => ({ valeur: vide(v) ? null : ecrire(v), unite, couleur })
const duree = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0')
const dernierLieu = d => d.lieu?.noms[d.lieu.noms.length - 1]
// repere : ce qui, en changeant, déclenche un éclat
const RELEVES = {
  lieu: { couleur: GRIS, repere: d => d.lieu && d.lieu.noms.join('/'), lire: (d, tr) => ({
    valeur: d.lieu ? dernierLieu(d) || tr('inconnu') : null, sous: d.lieu?.noms[d.lieu.noms.length - 2] }) },
  juridiction: { couleur: GRIS, repere: d => d.lieu && (d.lieu.juridiction || ''), lire: (d, tr) => ({
    valeur: d.lieu ? d.lieu.juridiction || tr('aucune') : null }) },
  armistice: { couleur: GRIS, repere: d => d.lieu && d.lieu.armistice, lire: (d, tr) => ({
    valeur: d.lieu ? tr(d.lieu.armistice ? 'oui' : 'non') : null, couleur: d.lieu?.armistice ? VERT : GRIS }) },
  air: { couleur: GRIS, repere: d => d.environnement && d.environnement.respirable, lire: (d, tr) => {
    const e = d.environnement
    return { valeur: e ? tr(e.respirable ? 'respirable' : 'nonRespirable') : null, couleur: !e ? GRIS : e.respirable ? VERT : ROUGE,
      sous: vide(e?.temperature) ? '' : e.temperature + ' °C' }
  } },
  temperature: { couleur: GRIS, lire: d => chiffre(d.environnement?.temperature, '°C', GRIS, String) },
  pression: { couleur: GRIS, lire: d => chiffre(d.perso?.pression, 'atm', GRIS, v => v.toFixed(2)) },
  gravite: { couleur: GRIS, lire: d => chiffre(d.perso?.gravite, 'g', GRIS, v => v.toFixed(2)) },
  radiation: { couleur: GRIS, lire: (d, tr) => chiffre(d.environnement?.radiation, '', GRIS, v => v === 0 ? tr('aucune') : String(v)) },
  vitesse: { couleur: TURQUOISE, lire: d => chiffre(d.vaisseau?.vitesse, 'm/s', TURQUOISE) },
  altitude: { couleur: TURQUOISE, lire: d => chiffre(d.vaisseau?.altitude, 'm', TURQUOISE) },
  hauteur: { couleur: TURQUOISE, lire: d => chiffre(d.vaisseau?.radar, 'm', TURQUOISE) },
  montee: { couleur: TURQUOISE, lire: d => chiffre(d.vaisseau?.montee, 'm/s', TURQUOISE) },
  cap: { couleur: TURQUOISE, lire: d => chiffre(d.vaisseau?.cap, '°', TURQUOISE, String) },
  saut: { couleur: INDIGO, repere: d => d.vaisseau?.saut && d.vaisseau.saut.etat + '/' + d.vaisseau.saut.destination, lire: (d, tr) => {
    const q = d.vaisseau?.saut
    if (!q) return { valeur: null }
    return { valeur: !vide(q.secondes) && q.secondes > 0 ? duree(q.secondes) : q.etat ? tr('saut' + q.etat) : null,
      sous: q.destination ? '› ' + q.destination : '' }
  } },
  alertes: { couleur: ORANGE, repere: d => d.vaisseau && JSON.stringify(d.vaisseau.alertes), lire: d => {
    if (!d.vaisseau) return { valeur: null }
    const actives = Object.entries(d.vaisseau.alertes || {}).filter(([, e]) => /^(MAJOR|MINOR)/.test(e || ''))
      .sort((a, b) => a[1].localeCompare(b[1]))   // les graves d'abord
    if (!actives.length) return { valeur: 'OK', couleur: VERT }
    const noms = actives.map(([n]) => n.toUpperCase())
    return { valeur: noms[0], sous: noms.slice(1, 4).join(' '), couleur: actives[0][1].startsWith('MAJOR') ? ROUGE : ORANGE,
      clignote: actives[0][1].endsWith('FLASHING') }
  } }
}

// Animation brève : 5 images en moins d'une demi-seconde, une seule à la fois par touche
const IMAGES = 5
function animer (t) {
  if (t.animation || Date.now() - (t.animee || 0) < 1500) return
  t.animee = Date.now()
  t.pas = 0
  t.animation = setInterval(() => {
    t.pas++
    if (t.pas >= IMAGES) { clearInterval(t.animation); t.animation = null }
    dessiner(t)
  }, 80)
}

function imageReleve (t, cle) {
  const releveur = RELEVES[cle]
  const tr = c => texte(c, langue)
  const lu = donnees ? releveur.lire(donnees, tr) : { valeur: null }
  const repere = connecte && donnees ? releveur.repere?.(donnees) : undefined
  // Premier affichage ou changement de réglage : pas d'éclat
  if (t.cle === cle && !vide(repere) && !vide(t.repere) && repere !== t.repere) animer(t)
  t.cle = cle
  t.repere = repere
  return releve({
    couleur: releveur.couleur, ...lu, nom: tr(cle), eclat: t.animation ? 1 - t.pas / IMAGES : 0,
    eteint: lu.clignote && clignote, pied: connecte ? '' : tr('horsLigne')
  })
}

function imageCommande (t) {
  const b = COMMANDES.get(t.reglage.commande)
  const horsLigne = !connecte
  if (!b) return touche({ libelle: texte('choisir', langueCommandes), icone: 'screen', couleur: '#b4c2ce', horsLigne, pied: horsLigne ? texte('horsLigne', langueCommandes) : '' })
  const [, icone, couleur] = styleDe(b)
  const pied = horsLigne ? texte('horsLigne', langueCommandes)
    : auClavier(b) ? raccourciDe(b)
      : b.confirmer ? texte('maintenir', langueCommandes) : ''
  const allume = connecte && allumes.includes(b.action)
  // L'état a changé en jeu (y compris au clavier ou au joystick) : une onde
  if (connecte && t.allumee !== undefined && t.commande === b.action && t.allumee !== allume) animer(t)
  t.allumee = connecte ? allume : undefined
  t.commande = b.action
  const dessin = touche({ libelle: nomDe(b), icone, couleur, pied, arme: t.arme, allume, horsLigne })
  return t.animation ? onde(dessin, t.pas) : dessin
}

function imageInformation (t) {
  if (RELEVES[t.reglage.info]) return imageReleve(t, t.reglage.info)
  t.cle = null
  const cle = INFOS[t.reglage.info] ? t.reglage.info : 'boucliers'
  const info = INFOS[cle]
  const valeur = donnees ? info.lire(donnees) ?? null : null
  const calme = { boucliers: 'boucliers', hydrogene: 'moteurs', quantum: 'energie' }[cle]
  const n = donnees?.vaisseau?.calme?.[calme] ? 0 : niveau(info.seuils, valeur, preferences.lire('alertes.json'))
  return information({
    nom: texte(cle, langue), valeur, couleur: ALERTES[n] || info.couleur,
    eteint: n === 3 && clignote, pied: connecte ? '' : texte('horsLigne', langue)
  })
}

function dessiner (t) {
  const image = t.type === 'commande' ? imageCommande(t) : imageInformation(t)
  if (image === t.image) return
  t.image = image
  t.action.setImage(image)
}
const redessiner = type => touches.forEach(t => { if (!type || t.type === type) dessiner(t) })

// Les listes des panneaux de réglage sont écrites dans un fichier qu'ils lisent directement
const LISTES = fileURLToPath(new URL('../ui/listes.js', import.meta.url))
function ecrireListes () {
  try {
    const commandes = [...COMMANDES.values()].map(b => ({
      id: b.action, nom: nomDe(b), categorie: categorieDe(b),
      clavier: auClavier(b) ? (clavier.lireTouche(b.action, b.touche) ? raccourciDe(b) : '') : null
    }))
    const contenu = { langue, langueCommandes, langues: LANGUES, textes: Object.fromEntries(Object.keys(LANGUES).map(l => [l, tous(l)])), commandes }
    writeFileSync(LISTES + '.tmp', 'window.LISTES = ' + JSON.stringify(contenu))
    renameSync(LISTES + '.tmp', LISTES)
  } catch (erreur) {
    streamDeck.logger.error('Listes des panneaux non écrites', erreur)
  }
}

async function relireJeu () {
  noms = nomsJeu()
  langueCommandes = langueJeu()
  api = await telemetrie.listerActions()
  redessiner()
  ecrireListes()
}

class Touche extends SingletonAction {
  constructor (type) {
    super()
    this.manifestId = 'fr.lefarcrieur.sccp.' + type
    this.type = type
  }

  onWillAppear (ev) {
    const t = { type: this.type, action: ev.action, reglage: ev.payload.settings }
    touches.set(ev.action.id, t)
    dessiner(t)
  }

  onWillDisappear (ev) {
    clearTimeout(touches.get(ev.action.id)?.minuterie)
    clearInterval(touches.get(ev.action.id)?.animation)
    touches.delete(ev.action.id)
  }

  onDidReceiveSettings (ev) {
    const t = touches.get(ev.action.id)
    if (!t) return
    t.reglage = ev.payload.settings
    dessiner(t)
  }

  onKeyDown (ev) {
    const t = touches.get(ev.action.id)
    const b = t && COMMANDES.get(t.reglage.commande)
    if (this.type !== 'commande') return
    if (!b) return ev.action.showAlert()
    if (!b.confirmer) return this.envoyer(ev.action, b)
    // Commande sensible : il faut maintenir la touche, puis la relâcher quand elle est rouge
    t.minuterie = setTimeout(() => { t.arme = true; dessiner(t) }, 1500)
  }

  onKeyUp (ev) {
    const t = touches.get(ev.action.id)
    if (!t || this.type !== 'commande') return
    clearTimeout(t.minuterie)
    if (!t.arme) return
    t.arme = false
    dessiner(t)
    return this.envoyer(ev.action, COMMANDES.get(t.reglage.commande))
  }

  async envoyer (action, b) {
    api = await telemetrie.listerActions()
    const resultat = auClavier(b)
      ? await clavier.taper(b.action, b.touche, b.maintien, b.double)
      : await telemetrie.declencher(b.action)
    if (resultat !== 'OK' && !resultat.startsWith('touche ')) {
      streamDeck.logger.warn(b.action + ' : ' + resultat)
      await action.showAlert()
    } else {
      const t = touches.get(action.id)
      if (!t) return
      t.animee = 0   // un appui a toujours son onde
      animer(t)
      dessiner(t)
    }
  }
}

streamDeck.actions.registerAction(new Touche('commande'))
streamDeck.actions.registerAction(new Touche('information'))

// Langue choisie dans un panneau de réglage
streamDeck.settings.onDidReceiveGlobalSettings(ev => {
  const choisie = ev.settings.langue
  if (!LANGUES[choisie] || choisie === langue) return
  langue = choisie
  redessiner()
  ecrireListes()
})

streamDeck.connect().then(async () => {
  const choisie = (await streamDeck.settings.getGlobalSettings()).langue
  const duLogiciel = String(streamDeck.info.application.language).slice(0, 2)
  langue = LANGUES[choisie] ? choisie : LANGUES[duLogiciel] ? duLogiciel : 'en'
  noms = nomsJeu()
  langueCommandes = langueJeu()
  redessiner()
  ecrireListes()
  streamDeck.logger.info('SCCP démarré, langue du jeu ' + langueCommandes)

  telemetrie.demarrer(
    etat => {
      const oui = etat.startsWith('Rythme') || etat.startsWith('Connecté')
      if (oui === connecte) return
      connecte = oui
      streamDeck.logger.info(oui ? 'Jeu connecté' : 'Jeu hors ligne')
      redessiner()
      if (oui) relireJeu()
    },
    () => {},
    liste => { allumes = liste; redessiner('commande') },
    d => { donnees = d; redessiner('information') }
  )
  // Fait clignoter les alertes rouges
  setInterval(() => { clignote = !clignote; redessiner('information') }, 600)
})
