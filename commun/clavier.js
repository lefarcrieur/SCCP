const fs = require('fs')
const path = require('path')
const koffi = require('koffi')
const { trouverReglages } = require('./installation')

const user32 = koffi.load('user32.dll')
const kernel32 = koffi.load('kernel32.dll')

const MOUSEINPUT = koffi.struct('MOUSEINPUT', { dx: 'int32', dy: 'int32', mouseData: 'uint32', dwFlags: 'uint32', time: 'uint32', dwExtraInfo: 'uintptr_t' })
const KEYBDINPUT = koffi.struct('KEYBDINPUT', { wVk: 'uint16', wScan: 'uint16', dwFlags: 'uint32', time: 'uint32', dwExtraInfo: 'uintptr_t' })
const INPUT = koffi.struct('INPUT', { type: 'uint32', u: koffi.union({ mi: MOUSEINPUT, ki: KEYBDINPUT }) })

const SendInput = user32.func('uint32 __stdcall SendInput(uint32 nombre, INPUT *entrees, int taille)')
const GetForegroundWindow = user32.func('void * __stdcall GetForegroundWindow()')
const GetWindowThreadProcessId = user32.func('uint32 __stdcall GetWindowThreadProcessId(void *fenetre, _Out_ uint32 *pid)')
const OpenProcess = kernel32.func('void * __stdcall OpenProcess(uint32 droits, bool heriter, uint32 pid)')
const QueryFullProcessImageNameW = kernel32.func('bool __stdcall QueryFullProcessImageNameW(void *processus, uint32 options, void *nom, _Inout_ uint32 *taille)')
const CloseHandle = kernel32.func('bool __stdcall CloseHandle(void *objet)')

// Codes des touches (position physique, noms du jeu). « true » = touche étendue
const TOUCHES = { escape: 1, minus: 12, equals: 13, backspace: 14, tab: 15, lbracket: 26, rbracket: 27,
  enter: 28, lctrl: 29, semicolon: 39, apostrophe: 40, lshift: 42, backslash: 43, comma: 51, period: 52,
  slash: 53, rshift: 54, lalt: 56, space: 57, capslock: 58, f11: 87, f12: 88,
  np_multiply: 55, np_7: 71, np_8: 72, np_9: 73, np_subtract: 74, np_4: 75, np_5: 76, np_6: 77,
  np_add: 78, np_1: 79, np_2: 80, np_3: 81, np_0: 82, np_period: 83,
  rctrl: [29, true], ralt: [56, true], np_enter: [28, true], np_divide: [53, true],
  home: [71, true], up: [72, true], pgup: [73, true], left: [75, true], right: [77, true],
  end: [79, true], down: [80, true], pgdn: [81, true], insert: [82, true], delete: [83, true] }
const rangee = (lettres, debut) => [...lettres].forEach((l, i) => { TOUCHES[l] = debut + i })
rangee('1234567890', 2)
rangee('qwertyuiop', 16)
rangee('asdfghjkl', 30)
rangee('zxcvbnm', 44)
for (let i = 1; i <= 10; i++) TOUCHES['f' + i] = 58 + i

// Le fichier des touches n'est relu que s'il a changé
let memoire = {}
function lireFichier (fichier) {
  const date = fs.statSync(fichier).mtimeMs
  if (memoire.fichier !== fichier || memoire.date !== date) memoire = { fichier, date, xml: fs.readFileSync(fichier, 'utf8') }
  return memoire.xml
}

// Caméra libre : ses commandes ne sont prises en compte que touche F4 (par défaut) maintenue
const MODIF_CAMERA = 'view_enable_camview_mode'
const commandeCamera = action => action.startsWith('view_') && action !== MODIF_CAMERA

// La combinaison à envoyer, touche de caméra comprise
function lireTouche (action, defaut) {
  const combinaison = toucheSeule(action, defaut)
  if (!combinaison || !commandeCamera(action)) return combinaison
  const camera = toucheSeule(MODIF_CAMERA, 'f4')
  return combinaison.split('+').includes(camera) ? combinaison : camera + '+' + combinaison
}

// Touche choisie en jeu, sinon la touche par défaut
function toucheSeule (action, defaut) {
  try {
    const fichier = path.join(path.dirname(trouverReglages()), 'actionmaps.xml')
    const xml = lireFichier(fichier)
    for (const bloc of xml.split('<action ').slice(1)) {
      if (!bloc.startsWith('name="' + action + '"')) continue
      const trouve = bloc.split('</action>')[0].match(/input="kb\d_([^"]*)"/)
      if (trouve) return trouve[1].trim()
    }
  } catch {}
  return defaut
}

function jeuAuPremierPlan () {
  const pid = [0]
  GetWindowThreadProcessId(GetForegroundWindow(), pid)
  const processus = OpenProcess(0x1000, false, pid[0])
  if (!processus) return false
  const nom = Buffer.alloc(2048)
  const taille = [1024]
  const ok = QueryFullProcessImageNameW(processus, 0, nom, taille)
  CloseHandle(processus)
  return ok && path.win32.basename(nom.toString('utf16le', 0, taille[0] * 2)).toLowerCase() === 'starcitizen.exe'
}

function envoyer (nom, relacher) {
  const [code, etendue] = [].concat(TOUCHES[nom])
  const drapeaux = 8 | (relacher ? 2 : 0) | (etendue ? 1 : 0)
  SendInput(1, [{ type: 1, u: { ki: { wVk: 0, wScan: code, dwFlags: drapeaux, time: 0, dwExtraInfo: 0 } } }], koffi.sizeof(INPUT))
}

async function taper (action, defaut, maintien, double) {
  const combinaison = lireTouche(action, defaut)
  if (!combinaison) return 'Aucune touche clavier'
  const noms = combinaison.split('+')
  if (!noms.every(n => Object.hasOwn(TOUCHES, n))) return 'Touche non gérée : ' + combinaison
  if (!jeuAuPremierPlan()) return 'Star Citizen n\'est pas au premier plan'
  // Alt, Ctrl et Maj s'enfoncent avant la touche et se relâchent après elle,
  // avec un court délai : sinon le jeu peut voir la touche seule
  const pause = ms => new Promise(resolve => setTimeout(resolve, ms))
  const camera = commandeCamera(action) ? toucheSeule(MODIF_CAMERA, 'f4') : null
  const estModificateur = n => /^[lr](alt|ctrl|shift)$/.test(n) || n === camera
  const delai = camera ? 100 : 40
  const modificateurs = noms.filter(estModificateur)
  const touches = noms.filter(n => !estModificateur(n))
  for (const n of modificateurs) envoyer(n, false)
  if (modificateurs.length) await pause(delai)
  for (const n of touches) envoyer(n, false)
  await pause(maintien || 50)
  for (const n of [...touches].reverse()) envoyer(n, true)
  if (double) {   // le jeu attend deux appuis rapprochés
    await pause(80)
    for (const n of touches) envoyer(n, false)
    await pause(50)
    for (const n of [...touches].reverse()) envoyer(n, true)
  }
  if (modificateurs.length) await pause(delai)
  for (const n of [...modificateurs].reverse()) envoyer(n, true)
  return 'touche ' + combinaison
}

// Commandes console : ouvrir la console du jeu, écrire la commande, valider, refermer.
// La touche console est celle à gauche du 1 (² sur un clavier français).
const TOUCHE_CONSOLE = 41, ENTREE = 28
const attendre = ms => new Promise(resolve => setTimeout(resolve, ms))
const frapper = (code, drapeaux) => SendInput(1, [{ type: 1, u: { ki: { wVk: 0, wScan: code, dwFlags: drapeaux, time: 0, dwExtraInfo: 0 } } }], koffi.sizeof(INPUT))
async function appuyer (code) {
  frapper(code, 8)
  await attendre(50)
  frapper(code, 8 | 2)
}
let consoleOccupee = false
async function ecrireConsole (commande) {
  if (consoleOccupee) return 'Console occupée'
  if (!jeuAuPremierPlan()) return 'Star Citizen n\'est pas au premier plan'
  consoleOccupee = true
  try {
    await appuyer(TOUCHE_CONSOLE)
    await attendre(100)
    if (!jeuAuPremierPlan()) return 'Star Citizen n\'est pas au premier plan'
    // Écrit les caractères eux-mêmes, tous en un seul envoi : le résultat ne dépend pas de la disposition du clavier
    const lettres = [...commande].flatMap(l => [4, 4 | 2].map(drapeaux =>
      ({ type: 1, u: { ki: { wVk: 0, wScan: l.charCodeAt(0), dwFlags: drapeaux, time: 0, dwExtraInfo: 0 } } })))
    SendInput(lettres.length, lettres, koffi.sizeof(INPUT))
    await attendre(50)
    await appuyer(ENTREE)
    await attendre(100)
    await appuyer(TOUCHE_CONSOLE)
    return 'OK'
  } finally {
    consoleOccupee = false
  }
}

// Remplace {a} et {b} par les deux joysticks choisis, de 1 à 8 et différents
function completer (commande, a = 1, b = 2) {
  if (!commande.includes('{a}')) return commande
  const [x, y] = [Number(a), Number(b)]
  const valable = n => Number.isInteger(n) && n >= 1 && n <= 8
  return valable(x) && valable(y) && x !== y ? commande.replace('{a}', x).replace('{b}', y) : null
}

const executerConsole = async (commande, a, b) => {
  const complete = completer(commande, a, b)
  return complete ? ecrireConsole(complete) : 'Choisir deux joysticks différents'
}

module.exports = { taper, lireTouche, executerConsole, completer }