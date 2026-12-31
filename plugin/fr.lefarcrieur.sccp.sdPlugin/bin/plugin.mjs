// Plugin Stream Deck de SCCP : autonome, il parle directement au jeu avec le moteur « commun »
import { createRequire } from 'node:module'
import { writeFileSync, renameSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { streamDeck, SingletonAction } from '@elgato/streamdeck'
import { touche, information } from './touche.mjs'
import { ONGLETS, STYLES, NOMS, BLEU, VIOLET } from './apparence.mjs'
import { LANGUES, texte, tous } from './textes.mjs'

const require = createRequire(import.meta.url)
const telemetrie = require('../commun/telemetrie.js')
const clavier = require('../commun/clavier.js')
const preferences = require('../commun/preferences.js')
const { nomsJeu, langueJeu } = require('../commun/noms-jeu.js')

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
  return estEmote(b) ? [null, 'screen', VIOLET] : STYLES.find(s => s[0].test(cle)) || [null, 'screen', BLEU]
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

function imageCommande (t) {
  const b = COMMANDES.get(t.reglage.commande)
  const horsLigne = !connecte
  if (!b) return touche({ libelle: texte('choisir', langueCommandes), icone: 'screen', couleur: '#b4c2ce', horsLigne, pied: horsLigne ? texte('horsLigne', langueCommandes) : '' })
  const [, icone, couleur] = styleDe(b)
  const pied = horsLigne ? texte('horsLigne', langueCommandes)
    : auClavier(b) ? raccourciDe(b)
      : b.confirmer ? texte('maintenir', langueCommandes) : ''
  return touche({ libelle: nomDe(b), icone, couleur, pied, arme: t.arme, allume: connecte && allumes.includes(b.action), horsLigne })
}

function imageInformation (t) {
  const cle = INFOS[t.reglage.info] ? t.reglage.info : 'boucliers'
  const info = INFOS[cle]
  const valeur = donnees ? info.lire(donnees) ?? null : null
  const n = niveau(info.seuils, valeur, preferences.lire('alertes.json'))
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
      ? await clavier.taper(b.action, b.touche, b.maintien)
      : await telemetrie.declencher(b.action)
    if (resultat !== 'OK' && !resultat.startsWith('touche ')) {
      streamDeck.logger.warn(b.action + ' : ' + resultat)
      await action.showAlert()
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
