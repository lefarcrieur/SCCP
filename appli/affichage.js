// Choix de l'écran et du mode d'affichage
const preferences = require('../commun/preferences')
const cle = e => e.bounds.x + ',' + e.bounds.y
const pixels = e => [Math.round(e.size.width * e.scaleFactor), Math.round(e.size.height * e.scaleFactor)]

function estXeneon (e) {
  const [largeur, hauteur] = pixels(e)
  return largeur === 2560 && hauteur === 720
}

// Choix enregistré, sinon : Xeneon, puis écran secondaire, puis écran principal
function choix (screen) {
  const memoire = preferences.lire('affichage.json')
  const ecrans = screen.getAllDisplays()
  const principal = screen.getPrimaryDisplay()
  const ecran = ecrans.find(e => cle(e) === memoire.ecran) ||
                ecrans.find(estXeneon) ||
                ecrans.find(e => e.id !== principal.id) ||
                principal
  const pleinEcran = memoire.pleinEcran ?? estXeneon(ecran)
  return { ecrans, ecran, pleinEcran }
}

function options (screen) {
  const { ecran, pleinEcran } = choix(screen)
  if (pleinEcran && !process.argv.includes('--fenetre')) return { ...ecran.bounds, frame: false }
  const zone = ecran.workArea
  const width = Math.min(1280, zone.width)
  const height = Math.min(360, zone.height)
  return {
    x: zone.x + Math.round((zone.width - width) / 2),
    y: zone.y + Math.round((zone.height - height) / 2),
    width,
    height,
    useContentSize: true
  }
}

// Liste des écrans, pour la page Affichage des réglages
function liste (screen) {
  const { ecrans, ecran, pleinEcran } = choix(screen)
  const principal = screen.getPrimaryDisplay()
  return {
    pleinEcran: pleinEcran && !process.argv.includes('--fenetre'),
    ecrans: ecrans.map(e => ({
      cle: cle(e),
      largeur: pixels(e)[0],
      hauteur: pixels(e)[1],
      principal: e.id === principal.id,
      xeneon: estXeneon(e),
      actif: e.id === ecran.id
    }))
  }
}

// quoi : { ecran }, { pleinEcran }, 'ecran' (écran suivant) ou 'mode'
function changer (quoi, screen) {
  let { ecrans, ecran, pleinEcran } = choix(screen)
  if (quoi === 'ecran') ecran = ecrans[(ecrans.indexOf(ecran) + 1) % ecrans.length]
  if (quoi === 'mode') pleinEcran = !pleinEcran
  if (quoi?.ecran) ecran = ecrans.find(e => cle(e) === quoi.ecran) || ecran
  if (typeof quoi?.pleinEcran === 'boolean') pleinEcran = quoi.pleinEcran
  preferences.ecrire('affichage.json', { ecran: cle(ecran), pleinEcran })
}

module.exports = { options, liste, changer }
