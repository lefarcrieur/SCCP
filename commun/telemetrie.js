const fs = require('fs')
const path = require('path')
const grpc = require('@grpc/grpc-js')
const loader = require('@grpc/proto-loader')
const { trouverReglages } = require('./installation')
const voyantsAllumes = require('./voyants')
const lireDonnees = require('./donnees')

const api = grpc.loadPackageDefinition(loader.loadSync('sc/game/telemetry/v1/api.proto', {
  includeDirs: [path.join(__dirname, 'proto')],
  keepCase: true,
  enums: String,
  longs: Number,
  defaults: true
})).sc.game.telemetry.v1

function lirePhrase () {
  if (process.env.SC_TELEMETRY_PASSPHRASE) return process.env.SC_TELEMETRY_PASSPHRASE.trim()
  try {
    const xml = fs.readFileSync(trouverReglages(), 'utf8')
    const trouve = xml.match(/name="GameTelemetryPassphrase"\s+value="([^"]*)"/)
    if (!trouve) return ''
    const entites = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }
    return trouve[1].replace(/&(amp|lt|gt|quot|apos);/g, (_, e) => entites[e]).trim()
  } catch {
    return ''
  }
}

function choisirOnglet (etat) {
  if (!etat) return null
  const position = etat.locomotion
  if (position === 'ACTOR_LOCOMOTION_STATE_ON_FOOT' || position === 'ACTOR_LOCOMOTION_STATE_EVA') return 'On foot'
  if (position !== 'ACTOR_LOCOMOTION_STATE_SEATED') return null
  if (etat.operator_mode === 'ACTOR_OPERATOR_MODE_MINING') return 'Mining'
  if (etat.operator_mode === 'ACTOR_OPERATOR_MODE_SALVAGE') return 'Salvage'
  if (etat.operator_mode === 'ACTOR_OPERATOR_MODE_SCANNING') return 'Scan'
  if (etat.crew_role === 'ACTOR_CREW_ROLE_GUNNER') return 'Weapons'
  return 'Flight'
}

let client
let meta

function demarrer (afficher, situer, allumer, renseigner) {
  client = new api.GameTelemetryService('127.0.0.1:2942', grpc.credentials.createInsecure())
  let refusee
  let derniers = ''

  function signaler (liste) {
    if (liste.join() === derniers) return
    derniers = liste.join()
    allumer(liste)
  }

  // N'envoie les données à l'écran que quand elles changent
  let envoyees = ''
  function transmettre (donnees) {
    const texte = JSON.stringify(donnees)
    if (texte === envoyees) return
    envoyees = texte
    renseigner(donnees)
  }

  function ecouter () {
    const phrase = lirePhrase()
    if (!phrase || phrase === refusee) {
      afficher(phrase ? 'Phrase secrète refusée' : 'Phrase secrète introuvable')
      return setTimeout(ecouter, 3000)
    }
    meta = new grpc.Metadata()
    meta.set('authorization', 'Bearer ' + phrase)

    const flux = client.TelemetryStream({}, meta)
    flux.on('data', trame => {
      const onglet = choisirOnglet(trame.actor?.state)
      if (onglet) situer(onglet)
      signaler(voyantsAllumes(trame))
      transmettre(lireDonnees(trame))
      const coeur = trame.actor?.vitals?.heart_rate
      afficher(coeur === undefined
        ? 'Connecté (en attente du personnage)'
        : 'Rythme cardiaque : ' + Math.round(coeur))
    })
    let fini = false
    function relancer (erreur) {
      if (fini) return
      fini = true
      signaler([])
      transmettre(null)
      if (erreur && erreur.code === grpc.status.UNAUTHENTICATED) refusee = phrase
      else afficher('● HORS LIGNE')
      setTimeout(ecouter, 3000)
    }
    flux.on('error', relancer)
    flux.on('end', () => relancer())
  }
  ecouter()
}

function declencher (action) {
  return new Promise(resolve => {
    if (!meta) return resolve('Jeu non connecté')
    const delai = { deadline: Date.now() + 2000 }
    client.TriggerGameAction({ action_name: action }, meta, delai, (erreur, reponse) => {
      if (erreur) return resolve('Échec : jeu non joignable ou phrase refusée')
      resolve(reponse.status === 'TRIGGER_GAME_ACTION_STATUS_OK' ? 'OK' : 'Refusé par le jeu : ' + reponse.status)
    })
  })
}

let connues
let connuesLe = 0

// Liste des commandes proposées par l'API, gardée 30 secondes
function listerActions () {
  if (connues && Date.now() - connuesLe < 30000) return Promise.resolve(connues)
  const phrase = lirePhrase()
  if (!phrase) return Promise.resolve(null)
  if (!client) client = new api.GameTelemetryService('127.0.0.1:2942', grpc.credentials.createInsecure())
  const entete = new grpc.Metadata()
  entete.set('authorization', 'Bearer ' + phrase)
  return new Promise(resolve => {
    client.ListTriggerableActions({}, entete, { deadline: Date.now() + 1500 }, (erreur, reponse) => {
      if (erreur) return resolve(null)
      connues = new Set(reponse.actions.map(a => a.action_name))
      connuesLe = Date.now()
      resolve(connues)
    })
  })
}

module.exports = { demarrer, declencher, lirePhrase, listerActions }