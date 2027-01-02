// Fabrique les packs d'icônes Stream Deck (français et anglais) dans le dossier icones/.
// Usage : npm run icones
const { app, BrowserWindow } = require('electron')
const fs = require('node:fs')
const path = require('node:path')
const zlib = require('node:zlib')
const { pathToFileURL } = require('node:url')

const racine = path.join(__dirname, '..')
const plugin = path.join(racine, 'plugin', 'fr.lefarcrieur.sccp.sdPlugin')
const commun = f => require(path.join(racine, 'commun', f))
const module_ = f => import(pathToFileURL(path.join(plugin, 'bin', f)).href)

const PAGES = [['On foot', 'helmet', '#e8b45c'], ['Flight', 'map', '#46d3c2'], ['Scan', 'scan', '#ab97ee'], ['Mining', 'pick', '#f2d94e'],
  ['Salvage', 'recycle', '#63d471'], ['Other', 'screen', '#b4c2ce'], ['Emotes', 'cmd:emote_wave', '#8390ff'],
  [['Réglages', 'Settings'], 'cog', '#b4c2ce'], [['Vue', 'View'], 'oeil', '#5bbbe6']]
const FAMILLES = { vol: ['Vol', 'Flight'], navigation: ['Navigation', 'Navigation'], combat: ['Combat', 'Combat'], defense: ['Défense', 'Defence'],
  energie: ['Énergie', 'Power'], metiers: ['Métiers', 'Jobs'], acces: ['Accès et sièges', 'Access and seats'], personnage: ['Personnage', 'Character'],
  interface: ['Interface', 'Interface'], communication: ['Radio et social', 'Radio and social'], emotes: ['Emotes', 'Emotes'] }
const COULEURS_INFOS = { '#5bbbe6': 'boucliers bouclierAvant bouclierArriere bouclierGauche bouclierDroit hydrogene oxygene', '#b4c2ce': 'coque',
  '#ab97ee': 'quantum soif', '#62cf9c': 'sante', '#46d3c2': 'faim vitesse altitude hauteur montee cap forceG leurres brouillage', '#e8b45c': 'boost',
  '#8390ff': 'preparation calibrage saut destination distance', '#f28c38': 'alertes' }

// Les informations proposées par le plugin, lues dans son code
function informations () {
  const code = fs.readFileSync(path.join(plugin, 'bin', 'plugin.mjs'), 'utf8').replace(/\r/g, '')
  return ['INFOS', 'RELEVES'].flatMap(nom => {
    const bloc = code.split(`const ${nom} = {`)[1].split('\n}')[0]
    return [...bloc.matchAll(/^ {2}(\w+):/gm)].map(m => m[1])
  })
}

// Archive ZIP simple (les PNG sont déjà compressés)
function zip (fichiers) {
  const corps = [], index = []
  let position = 0
  for (const [nom, donnees] of fichiers) {
    const n = Buffer.from(nom)
    const commune = Buffer.alloc(26)
    commune.writeUInt16LE(20, 0)
    commune.writeUInt16LE(0x0800, 2)
    commune.writeUInt16LE(0x21, 8)
    commune.writeUInt32LE(zlib.crc32(donnees), 10)
    commune.writeUInt32LE(donnees.length, 14)
    commune.writeUInt32LE(donnees.length, 18)
    commune.writeUInt16LE(n.length, 22)
    const entree = Buffer.alloc(46)
    entree.writeUInt32LE(0x02014b50, 0)
    entree.writeUInt16LE(20, 4)
    commune.copy(entree, 6)
    entree.writeUInt32LE(position, 42)
    index.push(entree, n)
    const debut = Buffer.from([0x50, 0x4b, 3, 4])
    corps.push(debut, commune, n, donnees)
    position += 4 + 26 + n.length + donnees.length
  }
  const table = Buffer.concat(index)
  const fin = Buffer.alloc(22)
  fin.writeUInt32LE(0x06054b50, 0)
  fin.writeUInt16LE(fichiers.length, 8)
  fin.writeUInt16LE(fichiers.length, 10)
  fin.writeUInt32LE(table.length, 12)
  fin.writeUInt32LE(position, 16)
  return Buffer.concat([...corps, table, fin])
}

async function fabriquer () {
  const { touche, releve, DESSINS } = await module_('touche.mjs')
  const { STYLES, NOMS, ICONES, BLEU, VIOLET } = await module_('apparence.mjs')
  const { tous } = await module_('textes.mjs')
  ICONES.oeil = '<path d="M2 12c3-5 6-7 10-7s7 2 10 7c-3 5-6 7-10 7s-7-2-10-7z"/><circle cx="12" cy="12" r="3"/>'

  const fenetre = new BrowserWindow({ show: false })
  await fenetre.loadURL('data:text/html,<meta charset="utf-8">')
  const png = async (dessin, taille = 144) => {
    const url = await fenetre.webContents.executeJavaScript(`new Promise((ok, non) => {
      const i = new Image()
      i.onload = () => { const c = document.createElement('canvas'); c.width = c.height = ${taille}
        c.getContext('2d').drawImage(i, 0, 0, ${taille}, ${taille}); ok(c.toDataURL('image/png')) }
      i.onerror = () => non(new Error('dessin illisible'))
      i.src = ${JSON.stringify(dessin)} })`)
    return Buffer.from(url.split(',')[1], 'base64')
  }

  const familles = commun('familles.js'), raccourcis = commun('raccourcis.json'), fr = commun('noms-fr.json')
  const en = require('./noms-en.json')
  const boutons = commun('boutons.json').filter(b => !raccourcis.some(r => r.action === b.action))
  const commandes = [...new Map([...boutons, ...raccourcis, ...commun('console.json')].map(b => [b.action, b])).values()]
  const emote = b => b.page === 'Emotes' || /^emote_/i.test(b.action)
  const origine = b => NOMS[b.action] || (/^emote_/i.test(b.action)
    ? b.action.slice(6).split('_').map(m => m[0].toUpperCase() + m.slice(1)).join(' ')
    : b.libelle.replace(/\\n/g, ' '))
  const version = require(path.join(racine, 'package.json')).version
  const sortie = path.join(racine, 'icones')
  fs.mkdirSync(sortie, { recursive: true })

  for (const [rang, langue] of ['fr', 'en'].entries()) {
    const liste = [], fichiers = []
    const dossier = `fr.lefarcrieur.sccp.${langue}.sdIconPack/`
    const ajouter = async (fichier, name, tags, dessin) => {
      fichiers.push([dossier + 'icons/' + fichier, await png(dessin)])
      liste.push({ path: fichier, name, tags: ['SCCP', ...tags] })
    }

    for (const [nom, icone, couleur] of PAGES) {
      const libelle = Array.isArray(nom) ? nom[rang] : nom
      for (const allume of [false, true]) {
        await ajouter(`nav_${liste.length}.png`, libelle + (allume ? [' (plein)', ' (filled)'][rang] : ''), ['Navigation'],
          touche({ libelle, icone, couleur, allume }))
      }
    }

    const textes = tous(langue)
    for (const id of informations()) {
      const couleur = Object.keys(COULEURS_INFOS).find(c => COULEURS_INFOS[c].split(' ').includes(id)) || '#c9d2da'
      await ajouter(`info_${id}.png`, 'Info - ' + textes[id], ['Information'], releve({ nom: textes[id], valeur: ' ', couleur }))
    }

    const triees = commandes.map(b => {
      const nom = langue === 'fr' ? fr[b.action] || origine(b) : en[b.action] || origine(b).trim()
      const cle = (b.action + ' ' + origine(b)).toLowerCase()
      const [icone, couleur] = emote(b)
        ? ['screen', VIOLET]
        : [(STYLES.find(s => s[0].test(cle)) || [0, 'screen', BLEU])[1], familles.couleur(b)]
      return { b, nom, icone: DESSINS[b.action] ? 'cmd:' + b.action : icone, couleur, famille: FAMILLES[familles.groupe(b)][rang] }
    }).sort((a, z) => a.famille.localeCompare(z.famille) || a.nom.localeCompare(z.nom))
    for (const { b, nom, icone, couleur, famille } of triees) {
      for (const allume of [false, true]) {
        await ajouter(`${b.action.replace(/[^A-Za-z0-9_-]/g, '_')}_${allume ? 'on' : 'off'}.png`,
          nom + (allume ? [' (activé)', ' (on)'][rang] : ''),
          [famille, allume ? ['Activé', 'On'][rang] : ['Désactivé', 'Off'][rang], b.action],
          touche({ libelle: nom, icone, couleur, allume }))
      }
    }

    const texte = objet => Buffer.from(JSON.stringify(objet, null, 1))
    fichiers.push(
      [dossier + 'icons.json', texte(liste)],
      [dossier + 'manifest.json', texte({
        Name: 'SCCP ' + langue.toUpperCase(),
        Version: version,
        Description: ['Touches SCCP pour Star Citizen. Projet non officiel, ni approuvé ni soutenu par RSI ou Cloud Imperium Games.',
          'SCCP keys for Star Citizen. Unofficial project, neither endorsed nor supported by RSI or Cloud Imperium Games.'][rang],
        Author: 'Lefarcrieur',
        URL: 'https://github.com/lefarcrieur/SCCP',
        Icon: 'icon.png',
        License: 'license.txt'
      })],
      [dossier + 'icon.png', await png(touche({ libelle: langue.toUpperCase(), icone: 'map', couleur: BLEU, allume: true }), 56)],
      [dossier + 'license.txt', fs.readFileSync(path.join(racine, 'LICENSE'))])

    const nomPack = `SCCP-${langue.toUpperCase()}.streamDeckIconPack`
    fs.writeFileSync(path.join(sortie, nomPack), zip(fichiers))
    console.log(`${nomPack} : ${liste.length} icônes`)
  }
}

app.whenReady().then(fabriquer).then(() => app.exit(0), erreur => { console.error(erreur); app.exit(1) })
