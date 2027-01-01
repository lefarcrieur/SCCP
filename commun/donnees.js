// Range les données du jeu sous une forme simple pour l'écran. Une valeur absente vaut null.
// Sans mesure, le jeu envoie un nombre gigantesque (3,4 × 10^38) : on le traite comme une absence de valeur
const nombre = (v, chiffres = 0) => typeof v === 'number' && Math.abs(v) < 1e12 ? Number(v.toFixed(chiffres)) : null
const part = jauge => jauge && jauge.max > 0 ? nombre(Math.min(1, Math.max(0, jauge.current / jauge.max)), 2) : null
// « ACTOR_..._STATE_IDLE » devient « IDLE »
const fin = (valeur, prefixe) => valeur ? valeur.replace(prefixe, '') : null

function perso (acteur) {
  const v = acteur?.vitals
  if (!v) return null
  return {
    sante: part(v.health),
    oxygene: part(v.oxygen),
    faim: part(v.hunger),
    soif: part(v.thirst),
    temperature: nombre(v.body_temperature?.current, 1),
    coeur: nombre(v.heart_rate),
    gravite: nombre(v.gravity, 2),
    pression: nombre(v.pressure, 2),
    ivresse: nombre(v.intoxication_level)
  }
}

function lieu (etat) {
  const l = etat?.location
  if (!l) return null
  return {
    noms: (l.hierarchy || []).map(n => n.display_name),
    juridiction: l.jurisdiction?.display_name || null,
    armistice: !!l.armistice_zone
  }
}

function environnement (acteur) {
  const e = acteur?.environment
  if (!e) return null
  return {
    temperature: nombre(e.external_temperature),
    radiation: nombre(e.ambient_radiation_rate, 3),
    respirable: !!e.breathable_atmosphere
  }
}

// Certaines valeurs tombent à zéro sans qu'il y ait de problème : mode NAV, moteurs ou énergie coupés
const recharge = new Map()
function silences (v) {
  const p = v.power
  const coupe = cle => !!p && (p.powerplants === false || p[cle] === false)
  const moteurs = coupe('engines')
  let boucliers = coupe('shield_generators') || v.master_mode?.mode === 'VEHICLE_MASTER_MODE_NAVIGATION'
  // Au retour, les boucliers se rechargent : on se tait tant qu'ils ne baissent pas
  const faces = v.shields?.faces || []
  const total = faces.reduce((somme, f) => somme + f, 0)
  const nom = v.class_name || v.name
  if (boucliers) recharge.set(nom, total)
  else if (recharge.has(nom)) {
    if (total < recharge.get(nom) - 0.01 || faces.every(f => f >= 0.99)) recharge.delete(nom)
    else {
      recharge.set(nom, total)
      boucliers = true
    }
  }
  return { boucliers, moteurs, energie: !!p && p.powerplants === false }
}

function vaisseau (v) {
  if (!v) return null
  const i = v.flight?.instruments
  const q = v.quantum_travel
  const alertes = {}
  for (const [nom, valeur] of Object.entries(v.annunciators || {})) {
    alertes[nom] = fin(valeur, 'ANNUNCIATOR_STATE_')
  }
  return {
    nom: v.name || null,
    type: fin(v.type, 'VEHICLE_TYPE_'),
    classe: v.class_name || null,
    constructeur: v.manufacturer || null,
    coque: nombre(v.health, 2),
    vitesse: nombre(i?.speed),
    hydrogene: nombre(i?.hydrogen_fuel, 2),
    quantum: nombre(i?.quantum_fuel, 2),
    g: nombre(i?.g_meter?.current, 1),
    boost: nombre(i?.boost?.reserves, 2),
    altitude: nombre(i?.altitude),
    radar: nombre(i?.radar_altitude),
    montee: nombre(i?.vertical_speed_indicator),
    cap: nombre(i?.heading),
    boucliers: v.shields ? (v.shields.faces || []).map(f => nombre(f, 2)) : null,
    saut: q ? {
      etat: fin(q.state, 'QUANTUM_TRAVEL_STATE_'),
      destination: q.destination?.display_name || null,
      secondes: nombre(q.eta_seconds),
      metres: nombre(q.remaining_distance_m),
      charge: nombre(q.spool_ratio, 2),
      calibrage: nombre(q.calibration_ratio, 2)
    } : null,
    alertes,
    calme: silences(v)
  }
}

function leurres (armes) {
  if (!armes) return null
  const total = type => (armes.countermeasures || [])
    .filter(c => c.type === 'COUNTERMEASURE_TYPE_' + type)
    .reduce((somme, c) => somme + c.amount, 0)
  return { decoy: total('DECOY'), noise: total('NOISE') }
}

// Le jeu n'envoie le détail d'un contrat qu'une fois par version : on garde le dernier reçu
let detail = null

function contrat (etat) {
  if (!etat) return null
  const suivi = etat.tracked_contract
  if (!suivi) {
    detail = null
    return { suivi: false }
  }
  const d = suivi.details
  if (d) {
    detail = {
      titre: d.title || null,
      donneur: d.giver_name || null,
      objectif: d.current_objective?.text || null,
      faits: d.objectives_completed,
      total: d.objectives_total,
      fin: d.ends_at_unix_ms ? Number(d.ends_at_unix_ms) : null
    }
  }
  return { suivi: true, ...detail }
}

module.exports = trame => {
  const etat = trame.actor?.state
  return {
    // Événements ponctuels du jeu (mise à terre, mort…), présents sur une seule trame
    evenements: (trame.events?.events || []).map(e => fin(e.type, 'GAME_EVENT_TYPE_')),
    perso: perso(trame.actor),
    contrat: contrat(etat),
    lieu: lieu(etat),
    environnement: environnement(trame.actor),
    uec: etat ? Number(etat.uec_balance) : null,
    crimestat: etat ? etat.crime_stat : null,
    vaisseau: vaisseau(trame.vehicle?.state),
    leurres: leurres(trame.weapons)
  }
}
