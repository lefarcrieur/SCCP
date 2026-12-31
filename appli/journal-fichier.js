// Enregistre le journal de bord dans le dossier de données de SCCP (%APPDATA%), jamais dans le projet
const fs = require('fs')
const path = require('path')
const { app } = require('electron')

const fichier = () => path.join(app.getPath('userData'), 'journal.json')

function lire () {
  try {
    return JSON.parse(fs.readFileSync(fichier(), 'utf8'))
  } catch (erreur) {
    // Un fichier abîmé est mis de côté plutôt qu'écrasé
    if (erreur.code !== 'ENOENT') try { fs.renameSync(fichier(), fichier() + '.abime') } catch {}
    return null
  }
}

function ecrire (journal) {
  const provisoire = fichier() + '.tmp'
  fs.writeFileSync(provisoire, JSON.stringify(journal))
  fs.renameSync(provisoire, fichier())
}

module.exports = { lire, ecrire }
