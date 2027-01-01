// Fabrique le fichier à double-cliquer qui installe le plugin : dist/plugin/fr.lefarcrieur.sccp.streamDeckPlugin
// À lancer sur Windows : le fichier embarque les composants de la machine qui le fabrique.
const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

require('./preparer')

const NOM = 'fr.lefarcrieur.sccp.sdPlugin'
const source = path.join(__dirname, NOM)
const sortie = path.join(__dirname, '..', 'dist', 'plugin')
const copie = path.join(sortie, 'preparation', NOM)

// Ce qui appartient à votre PC (journaux, listes avec vos raccourcis) ne doit jamais partir dans le fichier
const EXCLUS = /^(logs|listes\.js(\.tmp)?|package-lock\.json|(lampe|casque|phares)(-touche)?(@2x)?\.png)$/

fs.rmSync(sortie, { recursive: true, force: true })
fs.cpSync(source, copie, { recursive: true, filter: f => !EXCLUS.test(path.basename(f)) })
// Les licences accompagnent aussi le plugin distribué seul
for (const nom of ['LICENSE', 'THIRD-PARTY-NOTICES.md']) fs.copyFileSync(path.join(__dirname, '..', nom), path.join(copie, nom))
execSync(`streamdeck pack "${copie}" -o "${sortie}" -f --no-file-list`, { stdio: 'inherit' })
fs.rmSync(path.join(sortie, 'preparation'), { recursive: true, force: true })
fs.copyFileSync(path.join(__dirname, 'LISEZMOI.txt'), path.join(sortie, 'LISEZMOI.txt'))
// SCCP compare ce numéro avec celui du plugin déjà installé
fs.writeFileSync(path.join(sortie, 'version.txt'), JSON.parse(fs.readFileSync(path.join(source, 'manifest.json'), 'utf8').replace(/^\uFEFF/, '')).Version)
console.log('\nFichier prêt dans : ' + sortie)
