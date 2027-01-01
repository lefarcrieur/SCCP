// Langue du jeu : SCCP ne lit dans le jeu que la langue choisie, puis affiche ses propres traductions.
// Lecture seule : aucun fichier du jeu n'est modifié.
const fs = require('fs')
const path = require('path')
const { trouverReglages } = require('./installation')

// Remonte depuis les réglages du joueur jusqu'au dossier qui contient « user » (LIVE)
function dossierJeu () {
  let dossier = path.dirname(trouverReglages())
  while (path.dirname(dossier) !== dossier) {
    if (path.basename(dossier).toLowerCase() === 'user') return path.dirname(dossier)
    dossier = path.dirname(dossier)
  }
  return null
}

// Code court de la langue du jeu ; « en » sans traduction installée.
// La présence du fichier de traduction est vérifiée, son contenu n'est pas lu.
function langueJeu () {
  try {
    const jeu = dossierJeu()
    const config = fs.readFileSync(path.join(jeu, 'user.cfg'), 'utf8')
    const langue = config.match(/^[ \t]*g_language[ \t]*=[ \t]*([a-z_()]+)/im)[1].toLowerCase()
    if (!fs.existsSync(path.join(jeu, 'data', 'Localization', langue, 'global.ini'))) return 'en'
    const codes = { french: 'fr', german: 'de', spanish: 'es', portuguese: 'pt', italian: 'it' }
    return codes[langue.split('_')[0]] || 'en'
  } catch {
    return 'en'
  }
}

// Noms des commandes propres à SCCP (noms-fr.json, noms-de.json…), selon la langue du jeu
function nomsJeu () {
  try {
    return JSON.parse(fs.readFileSync(path.join(__dirname, 'noms-' + langueJeu() + '.json'), 'utf8'))
  } catch {
    return {}   // jeu en anglais : SCCP garde les noms anglais
  }
}

// Libellés du panneau d'informations, traduits par SCCP dans la langue du jeu
const COLONNES = ['fr', 'de', 'es', 'pt', 'it']
const COMPLEMENTS = {
  Environment: ['Environnement', 'Umgebung', 'Entorno', 'Ambiente', 'Ambiente'],
  Atmosphere: ['Atmosphère', 'Atmosphäre', 'Atmósfera', 'Atmosfera', 'Atmosfera'],
  Pressure: ['Pression', 'Druck', 'Presión', 'Pressão', 'Pressione'],
  Gravity: ['Gravité', 'Schwerkraft', 'Gravedad', 'Gravidade', 'Gravità'],
  Radiation: ['Radiation', 'Strahlung', 'Radiación', 'Radiação', 'Radiazioni'],
  Jurisdiction: ['Juridiction', 'Gerichtsbarkeit', 'Jurisdicción', 'Jurisdição', 'Giurisdizione'],
  Wallet: ['Portefeuille', 'Geldbörse', 'Cartera', 'Carteira', 'Portafoglio'],
  CrimeStat: ['CrimeStat', 'CrimeStat', 'CrimeStat', 'CrimeStat', 'CrimeStat'],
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
  const colonne = COLONNES.indexOf(langueJeu())
  if (colonne < 0) return {}
  return Object.fromEntries(Object.entries(COMPLEMENTS).map(([mot, versions]) => [mot, versions[colonne]]))
}

module.exports = { nomsJeu, textesJeu, langueJeu }
