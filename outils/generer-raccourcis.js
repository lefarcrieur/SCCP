const fs = require('fs')
const path = require('path')

const dansSccp = (...p) => path.join(__dirname, '..', 'commun', ...p)
const lireJson = nom => fs.existsSync(dansSccp(nom)) ? JSON.parse(fs.readFileSync(dansSccp(nom), 'utf8')) : []

if (!fs.existsSync(dansSccp('jeu', 'defaultProfile.xml'))) {
  console.log('Fichier manquant : jeu/defaultProfile.xml')
  process.exit(1)
}
const xml = fs.readFileSync(dansSccp('jeu', 'defaultProfile.xml'), 'utf8').replace(/<!--[\s\S]*?-->/g, '')
if (!xml.includes('<actionmap')) {
  console.log('Ce fichier n\'est pas un XML lisible : exporte-le avec l\'option Decode activée.')
  process.exit(1)
}

// Libellés affichés en jeu (facultatif)
const textes = {}
if (fs.existsSync(dansSccp('jeu', 'global.ini'))) {
  for (const ligne of fs.readFileSync(dansSccp('jeu', 'global.ini'), 'utf8').split(/\r?\n/)) {
    const i = ligne.indexOf('=')
    if (i > 0) textes[ligne.slice(0, i).replace(/^\uFEFF/, '').split(',')[0].toLowerCase()] = ligne.slice(i + 1)
  }
}

const attribut = (balise, nom) => (balise.match(new RegExp('\\s' + nom + '\\s*=\\s*"([^"]*)"', 'i')) || [])[1]

// Durée d'appui pour les commandes à maintenir
const durees = {}
for (const [balise] of xml.matchAll(/<ActivationMode\s[^>]*>/g)) {
  const seuil = Number(attribut(balise, 'pressTriggerThreshold'))
  if (seuil > 0) durees[attribut(balise, 'name')] = Math.round(seuil * 1000) + 200
}

const PAGES = [
  [/power|engineering/, 'Power'], [/weapon|missile|targeting|turret|defensive/, 'Weapons'],
  [/mining/, 'Mining'], [/salvage/, 'Salvage'], [/scan/, 'Scanning'],
  [/player|prone|incapacitated|zero_gravity/, 'Player'], [/spaceship|vehicle|seat|ifcs/, 'Flight']
]

const trouvees = new Map()
const cles = {}   // commande -> clé de son nom, pour relire la traduction installée dans le jeu
for (const carte of xml.matchAll(/<actionmap\s([^>]*)>([\s\S]*?)<\/actionmap>/g)) {
  const nomCarte = attribut(' ' + carte[1], 'name')
  const page = (PAGES.find(([motif]) => motif.test(nomCarte)) || [null, nomCarte])[1]
  for (const action of carte[2].matchAll(/<action\s[^>]*?(\/>|>[\s\S]*?<\/action>)/g)) {
    const tout = action[0]
    const ouverture = tout.slice(0, tout.indexOf('>') + 1)
    const nom = attribut(ouverture, 'name')
    const cle = attribut(ouverture, 'UILabel')
    if (!nom || !cle) continue // commandes internes, sans libellé
    cles[nom] ||= cle.replace('@', '').toLowerCase()
    const enfant = (tout.match(/<keyboard\s[^>]*>/) || [''])[0]
    const touche = (attribut(ouverture, 'keyboard') || attribut(enfant, 'input') || '').trim()
    const deja = trouvees.get(nom)
    if (deja && (deja.touche || !touche)) continue
    const maintien = durees[attribut(enfant, 'activationMode') || attribut(ouverture, 'activationMode')]
    trouvees.set(nom, { libelle: textes[cle.replace('@', '').toLowerCase()] || nom, action: nom, page, touche, maintien })
  }
}

const anciens = lireJson('raccourcis.json')
// Les commandes déjà proposées par l'API restent dans boutons.json
const api = new Set(lireJson('boutons.json').filter(b => b.touche === undefined).map(b => b.action))

const resultat = []
for (const [nom, neuf] of trouvees) {
  const ancien = anciens.find(a => a.action === nom)
  if (!ancien && api.has(nom)) continue
  resultat.push({ ...neuf, ...(ancien && { libelle: ancien.libelle, page: ancien.page, maintien: ancien.maintien || neuf.maintien }), actif: ancien ? ancien.actif : false })
}
resultat.push(...anciens.filter(a => !trouvees.has(a.action)))

fs.writeFileSync(dansSccp('cles.json'), JSON.stringify(cles))
// Empreintes de l'anglais d'origine, pour repérer ce que la traduction installée n'a pas traduit
const empreinte = require('../commun/empreinte')
const empreintes = {}
for (const cle of Object.values(cles)) if (textes[cle]) empreintes[cle] = empreinte(textes[cle].trim())
fs.writeFileSync(dansSccp('empreintes.json'), JSON.stringify(empreintes))
fs.writeFileSync(dansSccp('raccourcis.json'), '[\n' + resultat.map(r => '  ' + JSON.stringify(r)).join(',\n') + '\n]\n')
console.log(resultat.length + ' raccourcis écrits, dont ' + resultat.filter(r => r.actif).length + ' actifs')