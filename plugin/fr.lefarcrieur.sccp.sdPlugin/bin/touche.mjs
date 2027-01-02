// Dessine une touche dans le style des boutons de SCCP.
// Le logiciel Stream Deck ne gère qu'un SVG simple : pas de CSS ni de flou, et le texte est converti en tracés.
import { readFileSync } from 'node:fs'
import opentype from 'opentype.js'
import { ICONES } from './apparence.mjs'
import { createRequire } from 'node:module'
import { existsSync } from 'node:fs'

// Dessins des commandes : la copie du plugin, ou à défaut le dossier commun du projet
const dessinsPlugin = new URL('../commun/icones.js', import.meta.url)
export const DESSINS = createRequire(import.meta.url)(existsSync(dessinsPlugin) ? '../commun/icones.js' : '../../../commun/icones.js')

const { parse } = opentype

const police = nom => {
  const octets = readFileSync(new URL('../polices/rajdhani-' + nom + '-normal.woff', import.meta.url))
  return parse(octets.buffer.slice(octets.byteOffset, octets.byteOffset + octets.byteLength))
}
const GRAS = [police('latin-700'), police('latin-ext-700')]
const DEMI = [police('latin-600'), police('latin-ext-600')]
const FIN = [police('latin-500'), police('latin-ext-500')]

// Un texte centré, lettre par lettre pour garder l'espacement de SCCP
function texte (chaine, y, taille, couleur, polices = GRAS) {
  const lettres = [...chaine].map(c => {
    const p = polices.find(f => f.charToGlyphIndex(c) > 0) || polices[0]
    const g = p.charToGlyph(c)
    return { g, largeur: g.advanceWidth * taille / p.unitsPerEm }
  })
  const ecart = taille * 0.06
  const total = lettres.reduce((s, l) => s + l.largeur + ecart, -ecart)
  const echelle = total > 118 ? 118 / total : 1
  let x = 72 - total * echelle / 2
  return lettres.map(l => {
    const d = l.g.getPath(x, y, taille * echelle).toPathData(1)
    x += (l.largeur + ecart) * echelle
    return d ? `<path d="${d}" fill="${couleur}"/>` : ''
  }).join('')
}

const largeur = (chaine, taille) => [...chaine].reduce((s, c) => {
  const p = GRAS.find(f => f.charToGlyphIndex(c) > 0) || GRAS[0]
  return s + p.charToGlyph(c).advanceWidth * taille / p.unitsPerEm + taille * 0.06
}, 0)

// Coupe un nom en trois lignes au plus, en réduisant les lettres s'il est long
function couper (nom) {
  for (const taille of [23, 19, 16]) {
    const lignes = []
    for (const mot of nom.toUpperCase().split(/\s+/)) {
      const essai = lignes.length ? lignes[lignes.length - 1] + ' ' + mot : mot
      if (lignes.length && largeur(essai, taille) <= 116) lignes[lignes.length - 1] = essai
      else lignes.push(mot)
    }
    if (lignes.length <= 3) return { lignes, taille }
    if (taille === 16) return { lignes: [...lignes.slice(0, 2), lignes[2] + '…'], taille }
  }
}

const image = corps => 'data:image/svg+xml;base64,' + Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" viewBox="0 0 144 144">${corps}</svg>`).toString('base64')

// Le fond commun à toutes les touches
function fond (contour, haut, bas, opaciteHaut, opaciteBas, reflet = 0.7) {
  return `<defs><linearGradient id="f" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="${haut}" stop-opacity="${opaciteHaut}"/><stop offset="1" stop-color="${bas}" stop-opacity="${opaciteBas}"/></linearGradient></defs>
<rect width="144" height="144" fill="#07090b"/>
<rect x="4" y="4" width="136" height="136" rx="21" fill="#0c0e11"/>
<rect x="4" y="4" width="136" height="136" rx="21" fill="url(#f)"/>
<rect x="8" y="8" width="128" height="128" rx="18" fill="none" stroke="${contour}" stroke-width="7" stroke-opacity="0.12"/>
<rect x="4" y="4" width="136" height="136" rx="21" fill="none" stroke="${contour}" stroke-width="2.5" stroke-opacity="0.8"/>
<rect x="26" y="1" width="92" height="7" rx="3.5" fill="#ffffff" fill-opacity="0.14"/>
<rect x="26" y="3" width="92" height="2.5" rx="1" fill="#ffffff" fill-opacity="${reflet}"/>`
}

// Bouton allumé : rempli de sa propre couleur, avec un cadre de la même couleur autour
const SOMBRE = '#0b0d10'
const foncer = couleur => '#' + [1, 3, 5].map(i => Math.round(parseInt(couleur.slice(i, i + 2), 16) * 0.78).toString(16).padStart(2, '0')).join('')
const plein = couleur => `<defs><linearGradient id="f" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="${couleur}"/><stop offset="1" stop-color="${foncer(couleur)}"/></linearGradient></defs>
<rect width="144" height="144" fill="#07090b"/>
<rect x="3" y="3" width="138" height="138" rx="22" fill="#0c0e11" stroke="${couleur}" stroke-width="4"/>
<rect x="10" y="10" width="124" height="124" rx="16" fill="url(#f)"/>
<rect x="30" y="10" width="84" height="2.5" rx="1" fill="#ffffff" fill-opacity="0.75"/>`

export function touche ({ libelle, icone, couleur, pied = '', allume, arme, horsLigne, valeurs }) {
  const teinte = horsLigne ? '#5c646c' : couleur
  const corps = arme ? fond('#ffbbbb', '#cc3333', '#8f2020', 1, 1)
    : allume ? plein(teinte)
      : fond(teinte, teinte, teinte, 0.22, 0.07, horsLigne ? 0.25 : 0.7)
  const { lignes, taille } = couper(libelle)
  const serre = lignes.length > 2
  const encre = arme ? '#ffffff' : allume ? SOMBRE : teinte
  const commande = icone.startsWith('cmd:')
  // Dans les pastilles, FOND reprend la couleur du bouton
  const motif = commande
    ? DESSINS[icone.slice(4)].replace('{a}', valeurs?.[0]).replace('{b}', valeurs?.[1]).replaceAll('FOND', arme ? '#cc3333' : allume ? teinte : '#14171b')
    : ICONES[icone]
  const trait = (epaisseur, opacite) =>
    `<g transform="${serre ? 'translate(54 13) scale(1.5)' : lignes.length > 1 && pied ? 'translate(50.4 14) scale(1.8)' : 'translate(46 18) scale(2.15)'}" fill="none" color="${encre}" stroke="${encre}" stroke-width="${epaisseur}" stroke-opacity="${opacite}" stroke-linecap="round" stroke-linejoin="round">${motif}</g>`
  const depart = pied ? (serre ? 108 : 101) : 112
  const interligne = taille - 2
  // Les dessins de commande ont des aplats : pas de halo, qui les doublerait
  const motifs = commande ? trait(allume && !arme ? 1.9 : 1.7, 1) : allume && !arme ? trait(1.9, 1) : trait(4, 0.18) + trait(1.6, 1)
  return image(corps + motifs +
    lignes.map((l, i) => texte(l, depart - (lignes.length - 1 - i) * interligne, taille, allume && !arme ? SOMBRE : horsLigne ? '#8b9199' : '#eef2f5')).join('') +
    (pied ? texte(pied, 129, 16, horsLigne ? '#f0826c' : arme ? '#ffe4e4' : allume ? SOMBRE : '#aab4b9', DEMI) : ''))
}

// Touche d'information : un nom, une valeur en chiffres fins et une jauge
export function information ({ nom, valeur, couleur, eteint, pied = '' }) {
  const pourcent = valeur === null || valeur === undefined ? null : Math.round(valeur * 100)
  const teinte = pourcent === null ? '#5c646c' : couleur
  const chiffres = pourcent === null ? '—' : String(pourcent)
  return image(fond(teinte, teinte, teinte, eteint ? 0.05 : 0.3, 0.05, pourcent === null ? 0.25 : 0.7) +
    texte(nom.toUpperCase(), 40, 19, '#aab4b9', DEMI) +
    texte(pourcent === null ? chiffres : chiffres + ' %', 93, 46, eteint ? '#8b9199' : '#ffffff', FIN) +
    `<rect x="24" y="107" width="96" height="6" rx="3" fill="#ffffff" fill-opacity="0.12"/>` +
    (pourcent > 0 ? `<rect x="24" y="107" width="${Math.min(96, Math.max(6, pourcent * 0.96))}" height="6" rx="3" fill="${teinte}"/>` : '') +
    (pied ? texte(pied, 131, 15, '#f0826c', DEMI) : ''))
}

// Touche d'information à texte : un nom, une valeur, une unité ou une précision.
// eclat va de 1 (vient de changer) à 0
export function releve ({ nom, valeur, unite = '', sous = '', couleur, couleurSous, eclat = 0, eteint, pied = '' }) {
  const vide = valeur === null || valeur === undefined || valeur === ''
  const teinte = vide ? '#5c646c' : couleur
  let lignes = [vide ? '—' : String(valeur)]
  const mots = lignes[0].split(' ')
  // Un nom de lieu trop long passe sur deux lignes
  if (mots.length > 1 && !/^-?\d/.test(lignes[0]) && largeur(lignes[0], 34) > 128) {
    const coupe = Math.ceil(mots.length / 2)
    lignes = [mots.slice(0, coupe).join(' '), mots.slice(coupe).join(' ')]
  }
  const dessous = unite || sous
  const chiffres = lignes.length > 1
    ? lignes.map((l, i) => texte(l, 70 + i * 28, 28, '#ffffff', DEMI)).join('')
    : texte(lignes[0], (dessous ? 85 : 95) + eclat * 5, 40 + eclat * 7, eteint ? '#8b9199' : '#ffffff', FIN)
  return image(fond(teinte, teinte, teinte, eteint ? 0.05 : 0.09 + eclat * 0.35, 0.05, vide ? 0.25 : 0.7) +
    (eclat ? `<rect x="5" y="5" width="134" height="134" rx="20" fill="none" stroke="${teinte}" stroke-width="${2 + eclat * 6}"/>` : '') +
    texte(nom.toUpperCase(), 36, 18, '#aab4b9', DEMI) + chiffres +
    (unite ? texte(unite, 107, 17, '#aab4b9', DEMI) : '') +
    (pied ? texte(pied, 130, 15, '#f0826c', DEMI) : sous ? texte(sous, 127, 17, couleurSous || teinte, DEMI) : ''))
}

// Onde qui part du centre, posée sur une touche : k va de 0 à 4
export function onde (dessin, k) {
  const svg = Buffer.from(dessin.split(',')[1], 'base64').toString()
  return 'data:image/svg+xml;base64,' + Buffer.from(svg.replace('</svg>',
    `<circle cx="72" cy="72" r="${20 + k * 20}" fill="none" stroke="#ffffff" stroke-width="${7 - k}" stroke-opacity="${0.85 - k * 0.17}"/></svg>`)).toString('base64')
}
