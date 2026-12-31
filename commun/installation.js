const fs = require('fs')
const path = require('path')

const preferences = require('./preferences')
const FIN = ['user', 'client', '0', 'Profiles', 'default', 'attributes.xml']

// Accepte le dossier LIVE, StarCitizen ou Roberts Space Industries
function reglagesDans (dossier) {
  for (const milieu of [[], ['LIVE'], ['StarCitizen', 'LIVE']]) {
    const fichier = path.join(dossier, ...milieu, ...FIN)
    if (fs.existsSync(fichier)) return fichier
  }
  return null
}

function trouverReglages () {
  try {
    const choisi = reglagesDans(preferences.lire('config.json').dossierJeu)
    if (choisi) return choisi
  } catch {}

  const parents = ['', 'Program Files', 'Games', 'Jeux']
  const editeurs = ['']
  for (const robert of ['Roberts', 'Robert']) {
    for (const industrie of ['Industries', 'Industrie']) {
      editeurs.push(robert + ' Space ' + industrie)
    }
  }

  for (const lettre of 'CDEFGHIJKLMNOPQRSTUVWXYZ') {
    for (const parent of parents) {
      for (const editeur of editeurs) {
        const trouve = reglagesDans(path.join(lettre + ':\\', parent, editeur, 'StarCitizen'))
        if (trouve) return trouve
      }
    }
  }
  return null
}

function enregistrerDossier (dossier) {
  if (!reglagesDans(dossier)) return false
  preferences.ecrire('config.json', { dossierJeu: dossier })
  return true
}

module.exports = { trouverReglages, enregistrerDossier }