// Prépare le plugin : y copie le moteur « commun » et installe ce dont il a besoin.
// À relancer après chaque modification de commun.
const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

const plugin = path.join(__dirname, 'fr.lefarcrieur.sccp.sdPlugin')
const commun = path.join(plugin, 'commun')

fs.rmSync(commun, { recursive: true, force: true })
fs.cpSync(path.join(__dirname, '..', 'commun'), commun, {
  recursive: true,
  filter: f => !['jeu', 'config.local.json'].includes(path.basename(f))
})
console.log('Moteur copié. Installation des dépendances...')
execSync('npm install --omit=dev --no-fund --no-audit', { cwd: plugin, stdio: 'inherit' })
console.log('\nPlugin prêt.')
