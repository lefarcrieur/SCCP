// Liste complète des boutons, pour l'écran de réglages
const fs = require('fs')
const path = require('path')
const { nomsJeu, textesJeu } = require('../commun/noms-jeu')
const journal = require('./journal-fichier')
const familles = require('../commun/familles')
const preferences = require('../commun/preferences')

const lire = nom => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'commun', nom), 'utf8'))
// Les listes livrées avec SCCP, avec par-dessus les choix du joueur
// tout : avec les commandes portées par les − et +, qui n'ont pas de bouton à elles
function catalogue (tout) {
  const raccourcis = lire('raccourcis.json')
  const boutons = lire('boutons.json').filter(b => !raccourcis.some(r => r.action === b.action))
  const { actifs = {} } = preferences.lire('boutons.json')
  return [...boutons, ...raccourcis, ...lire('console.json')].filter(b => tout || !familles.integree(b.action))
    .map(b => ({ ...b, actif: actifs[b.action] ?? b.actif }))
}

// Active ou désactive un bouton
function basculer (action) {
  const bouton = catalogue().find(b => b.action === action)
  if (!bouton) return false
  const { actifs = {} } = preferences.lire('boutons.json')
  actifs[action] = !bouton.actif
  preferences.ecrire('boutons.json', { actifs })
  return actifs[action]
}

function brancher (ipcMain) {
  ipcMain.handle('noms-jeu', () => nomsJeu())
  ipcMain.handle('textes-jeu', () => textesJeu())
  ipcMain.handle('journal-lire', () => journal.lire())
  ipcMain.handle('journal-ecrire', (_, contenu) => journal.ecrire(contenu))
  ipcMain.handle('alertes-garder', (_, reglages) => preferences.ecrire('alertes.json', reglages))
  ipcMain.handle('catalogue', () => catalogue())
  ipcMain.handle('basculer', (_, action) => basculer(action))
}

module.exports = { brancher, catalogue, basculer }