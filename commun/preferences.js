// Préférences du joueur, rangées dans %APPDATA%\sccp et jamais dans le programme :
// une mise à jour ne les efface pas, et le plugin Stream Deck pourra les lire.
const fs = require('fs')
const path = require('path')
const os = require('os')

const dossier = () => path.join(process.env.APPDATA || path.join(os.homedir(), '.config'), 'sccp')

function lire (nom) {
  try {
    return JSON.parse(fs.readFileSync(path.join(dossier(), nom), 'utf8')) || {}
  } catch {
    return {}
  }
}

function ecrire (nom, contenu) {
  const fichier = path.join(dossier(), nom)
  fs.mkdirSync(dossier(), { recursive: true })
  fs.writeFileSync(fichier + '.tmp', JSON.stringify(contenu, null, 2))
  fs.renameSync(fichier + '.tmp', fichier)
}

module.exports = { lire, ecrire }
