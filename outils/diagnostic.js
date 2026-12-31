// Diagnostic des traductions : lecture seule, n'affiche aucun contenu des réglages du jeu
const fs = require('fs')
const path = require('path')
const { trouverReglages } = require('../commun/installation')
const commun = path.join(__dirname, '..', 'commun')

function lireIni (fichier) {
  const textes = {}
  for (const ligne of fs.readFileSync(fichier, 'utf8').split(/\r?\n/)) {
    const i = ligne.indexOf('=')
    if (i > 0) textes[ligne.slice(0, i).replace(/^\uFEFF/, '').split(',')[0].trim().toLowerCase()] = ligne.slice(i + 1).trim()
  }
  return textes
}
const existe = (...p) => fs.existsSync(path.join(...p))

let jeu = path.dirname(trouverReglages())
while (path.dirname(jeu) !== jeu && path.basename(jeu).toLowerCase() !== 'user') jeu = path.dirname(jeu)
jeu = path.dirname(jeu)

console.log('1. cles.json :', existe(commun, 'cles.json') ? 'oui' : 'NON (lancer generer-raccourcis.js)')
console.log('2. Dossier du jeu :', jeu)
console.log('3. user.cfg :', existe(jeu, 'user.cfg') ? 'oui' : 'NON')
let langue
try { langue = fs.readFileSync(path.join(jeu, 'user.cfg'), 'utf8').match(/^[ \t]*g_language[ \t]*=[ \t]*([a-z_()]+)/im)?.[1] } catch {}
console.log('4. g_language :', langue || 'introuvable')
const dossier = path.join(jeu, 'data', 'Localization')
console.log('5. Langues installées :', existe(dossier) ? fs.readdirSync(dossier).join(', ') : 'aucune')
const fichier = langue && path.join(dossier, langue, 'global.ini')
const traduit = fichier && fs.existsSync(fichier) ? lireIni(fichier) : {}
console.log('6. Textes traduits lus :', Object.keys(traduit).length)
const origine = existe(commun, 'jeu', 'global.ini') ? lireIni(path.join(commun, 'jeu', 'global.ini')) : {}
console.log('7. Textes anglais (jeu/global.ini) :', Object.keys(origine).length)

console.log('\n--- Boutons ---')
let cles = {}
try { cles = JSON.parse(fs.readFileSync(path.join(commun, 'cles.json'), 'utf8')) } catch {}
for (const action of ['toggle_flashlight', 'mobiglas', 'v_starmap', 'visor_wipe']) {
  const cle = cles[action]
  console.log(action, '|', cle || 'pas de clé', '|', origine[cle] || '-', '|', traduit[cle] || '-')
}

console.log('\n--- Bloc de droite (3 correspondances au maximum) ---')
for (const mot of ['Environment', 'Atmosphere', 'Breathable', 'Pressure', 'Gravity', 'Radiation',
  'Jurisdiction', 'Intoxication', 'Sober', 'Wallet', 'CrimeStat', 'Armistice Zone']) {
  const trouves = Object.keys(origine).filter(c => origine[c].toLowerCase() === mot.toLowerCase()).slice(0, 3)
  console.log(mot, '->', trouves.map(c => c + ' = ' + (traduit[c] || '-')).join(' ; ') || 'aucune')
}
