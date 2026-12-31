// Textes tels que le joueur les voit dans le jeu : lus dans la traduction installée.
// Lecture seule : aucun fichier du jeu n'est modifié.
const fs = require('fs')
const path = require('path')
const { trouverReglages } = require('./installation')
const empreinte = require('./empreinte')

// Remonte depuis les réglages du joueur jusqu'au dossier qui contient « user » (LIVE)
function dossierJeu () {
  let dossier = path.dirname(trouverReglages())
  while (path.dirname(dossier) !== dossier) {
    if (path.basename(dossier).toLowerCase() === 'user') return path.dirname(dossier)
    dossier = path.dirname(dossier)
  }
  return null
}

// Le fichier compte près de 100 000 lignes : on ne le relit que s'il a changé
let memoire = {}
function lireIni (fichier) {
  const textes = {}
  for (const ligne of fs.readFileSync(fichier, 'utf8').split(/\r?\n/)) {
    const i = ligne.indexOf('=')
    if (i > 0) textes[ligne.slice(0, i).replace(/^\uFEFF/, '').split(',')[0].trim().toLowerCase()] = ligne.slice(i + 1).trim()
  }
  return textes
}
function traduction () {
  const jeu = dossierJeu()
  const config = fs.readFileSync(path.join(jeu, 'user.cfg'), 'utf8')
  const langue = config.match(/^[ \t]*g_language[ \t]*=[ \t]*([a-z_()]+)/im)?.[1].toLowerCase()
  const fichier = path.join(jeu, 'data', 'Localization', langue, 'global.ini')
  const date = fs.statSync(fichier).mtimeMs
  if (memoire.fichier !== fichier || memoire.date !== date) {
    const textes = lireIni(fichier)
    // Les textes anglais d'origine servent à repérer ce que la traduction a laissé en anglais
    let origine = {}
    try { origine = JSON.parse(fs.readFileSync(path.join(__dirname, 'empreintes.json'), 'utf8')) } catch {}
    memoire = { fichier, date, langue, textes, origine }
  }
  return memoire
}

// La traduction du jeu passe toujours en premier. Les noms qu'elle laisse en anglais
// sont remplacés par ceux de SCCP (noms-fr.json, noms-de.json…), selon la langue du jeu.
function nomsJeu () {
  try {
    const { langue, textes, origine } = traduction()
    let cles = {}
    try { cles = JSON.parse(fs.readFileSync(path.join(__dirname, 'cles.json'), 'utf8')) } catch {}
    let noms = {}
    const code = { french: 'fr', german: 'de', spanish: 'es', portuguese: 'pt', italian: 'it' }[langue.split('_')[0]]
    try { noms = JSON.parse(fs.readFileSync(path.join(__dirname, 'noms-' + code + '.json'), 'utf8')) } catch {}
    for (const [action, cle] of Object.entries(cles)) {
      const texte = textes[cle]
      if (texte && (empreinte(texte) !== origine[cle] || !noms[action])) noms[action] = texte.replace(/\\n/g, ' ')
    }
    return noms
  } catch {
    return {}   // pas de traduction installée : SCCP garde les noms anglais
  }
}

// Libellés du panneau d'informations qui existent dans les textes du jeu
const CLES_PANNEAU = {
  Environment: 'mobiglas_ui_personalstatus_environment',
  Atmosphere: 'rn_stat_atmosphere',
  Pressure: 'mobiglas_ui_personalstatus_pressure',
  Gravity: 'mobiglas_ui_personalstatus_gravity',
  Radiation: 'mobiglas_ui_personalstatus_radiation',
  Jurisdiction: 'hud_scanning_info_jurisdiction',
  Wallet: 'mobiglas_appname_wallet',
  CrimeStat: 'mobiglas_ui_crimestatlabel'
}
// Ceux que le jeu n'a pas : traduits par SCCP dans la langue du jeu
const COLONNES = ['french', 'german', 'spanish', 'portuguese', 'italian']
const COMPLEMENTS = {
  Breathable: ['Respirable', 'Atembar', 'Respirable', 'Respirável', 'Respirabile'],
  'Not breathable': ['Non respirable', 'Nicht atembar', 'No respirable', 'Irrespirável', 'Non respirabile'],
  Intoxication: ['Ivresse', 'Rausch', 'Intoxicación', 'Embriaguez', 'Ebbrezza'],
  Sober: ['Sobre', 'Nüchtern', 'Sobrio', 'Sóbrio', 'Sobrio'],
  Mild: ['Légère', 'Leicht', 'Leve', 'Leve', 'Lieve'],
  Intoxicated: ['Ivre', 'Betrunken', 'Ebrio', 'Embriagado', 'Ubriaco'],
  Overdose: ['Overdose', 'Überdosis', 'Sobredosis', 'Overdose', 'Overdose'],
  'Armistice Zone': ['Zone d’armistice', 'Waffenstillstandszone', 'Zona de armisticio', 'Zona de armistício', 'Zona di armistizio'],
  None: ['Aucune', 'Keine', 'Ninguna', 'Nenhuma', 'Nessuna'],
  'Unknown location': ['Lieu inconnu', 'Unbekannter Ort', 'Lugar desconocido', 'Local desconhecido', 'Luogo sconosciuto'],
  'Speed': ['Vitesse', 'Tempo', 'Velocidad', 'Veloc.', 'Velocità'],
  'Decoy': ['Leurres', 'Köder', 'Señuelos', 'Iscas', 'Esche'],
  'Noise': ['Brouillage', 'Störfeld', 'Ruido', 'Ruído', 'Disturbo'],
  'Ship': ['Vaisseau', 'Schiff', 'Nave', 'Nave', 'Nave'],
  'Hydrogen': ['Hydrogène', 'Wasserstoff', 'Hidrógeno', 'Hidrogênio', 'Idrogeno'],
  'Quantum fuel': ['Carburant quantique', 'Quantentreibstoff', 'Combustible cuántico', 'Combustível quântico', 'Carburante quantico'],
  'Boost': ['Boost', 'Boost', 'Impulso', 'Boost', 'Boost'],
  'G-force': ['Force G', 'G-Kraft', 'Fuerza G', 'Força G', 'Forza G'],
  'Altitude': ['Altitude', 'Höhe', 'Altitud', 'Altitude', 'Altitudine'],
  'Above ground': ['Hauteur sol', 'Über Grund', 'Sobre el suelo', 'Acima do solo', 'Dal suolo'],
  'Vert. speed': ['Vitesse vert.', 'Steigrate', 'Vel. vertical', 'Vel. vertical', 'Vel. verticale'],
  'Heading': ['Cap', 'Kurs', 'Rumbo', 'Rumo', 'Rotta'],
  'Quantum travel': ['Voyage quantique', 'Quantenreise', 'Viaje cuántico', 'Viagem quântica', 'Viaggio quantico'],
  'Spool': ['Préparation', 'Hochfahren', 'Preparación', 'Preparação', 'Preparazione'],
  'Alerts': ['Alertes', 'Warnungen', 'Alertas', 'Alertas', 'Allerte'],
  'Armistice': ['Armistice', 'Waffenruhe', 'Armisticio', 'Armistício', 'Armistizio'],
  'Hull': ['Coque', 'Hülle', 'Casco', 'Casco', 'Scafo'],
  'Front': ['Avant', 'Vorne', 'Frontal', 'Frente', 'Fronte'],
  'Right': ['Droite', 'Rechts', 'Derecha', 'Direita', 'Destra'],
  'Rear': ['Arrière', 'Hinten', 'Trasero', 'Traseiro', 'Retro'],
  'Left': ['Gauche', 'Links', 'Izquierda', 'Esquerda', 'Sinistra'],
  'Shield': ['Bouclier', 'Schild', 'Escudo', 'Escudo', 'Scudo'],
  'Calibration': ['Calibrage', 'Kalibrierung', 'Calibración', 'Calibragem', 'Calibrazione'],
  'ETA': ['Arrivée', 'Ankunft', 'Llegada', 'Chegada', 'Arrivo'],
  'Drive off': ['Moteur éteint', 'Antrieb aus', 'Motor apagado', 'Motor desligado', 'Motore spento'],
  'No destination': ['Aucune destination', 'Kein Ziel', 'Sin destino', 'Sem destino', 'Nessuna destinazione'],
  'Aligning': ['Alignement', 'Ausrichten', 'Alineando', 'Alinhando', 'Allineamento'],
  'Traveling': ['En trajet', 'Unterwegs', 'En viaje', 'Em viagem', 'In viaggio'],
  'Cooling down': ['Refroidissement', 'Abkühlen', 'Enfriando', 'Resfriando', 'Raffreddamento'],
  'Time left': ['Temps restant', 'Restzeit', 'Tiempo restante', 'Tempo restante', 'Tempo rimasto'],
  'Objectives': ['Objectifs', 'Ziele', 'Objetivos', 'Objetivos', 'Obiettivi'],
  'No tracked contract': ['Aucun contrat suivi', 'Kein verfolgter Auftrag', 'Sin contrato seguido', 'Nenhum contrato seguido', 'Nessun contratto seguito'],
  'Contract': ['Contrat', 'Auftrag', 'Contrato', 'Contrato', 'Contratto']
}

// { 'Libellé anglais': 'traduction' } ; vide si le jeu est en anglais
function textesJeu () {
  try {
    const { langue, textes } = traduction()
    if (langue === 'english') return {}
    const resultat = {}
    const colonne = COLONNES.indexOf(langue.split('_')[0])
    if (colonne >= 0) for (const [mot, versions] of Object.entries(COMPLEMENTS)) resultat[mot] = versions[colonne]
    for (const [mot, cle] of Object.entries(CLES_PANNEAU)) if (textes[cle]) resultat[mot] = textes[cle]
    return resultat
  } catch {
    return {}
  }
}

// Langue installée dans le jeu, en code court ; sans traduction, le jeu est en anglais
function langueJeu () {
  try {
    const codes = { french: 'fr', german: 'de', spanish: 'es', portuguese: 'pt', italian: 'it' }
    return codes[traduction().langue.split('_')[0]] || 'en'
  } catch {
    return 'en'
  }
}

module.exports = { nomsJeu, textesJeu, langueJeu }
