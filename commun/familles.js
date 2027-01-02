// Familles de commandes : chaque couleur dit à quoi sert le bouton.
// Fichier partagé entre la fenêtre et le processus principal.
(function () {
  const ROUGE = '#f0625c', BLEU = '#5bbbe6', JAUNE = '#e8c34c', VERT = '#63d471'
  const COULEURS = { vol: '#46d3c2', combat: ROUGE, defense: VERT, metiers: '#a98ff0', acces: '#f0904a',
    communication: '#a9b1dd', navigation: '#8390ff', interface: '#c9d2da', personnage: '#d6ae7b' }

  function famille (b) {
    const a = b.action
    if (/^console_/.test(a)) return 'interface'
    if (/^v_power|engineering_assignment|cooler/.test(a)) return 'energie'
    if (/shield|countermeasure/.test(a)) return 'defense'
    // La carte et le chrono sont des écrans ; le saut et le mode quantiques, de la navigation
    if (/starmap|stopwatch/.test(a)) return 'interface'
    if (/quantum_mode|qdrive|jump_request|master_mode_set_nav/.test(a)) return 'navigation'
    if (/mining|salvage|scan|ping|tractor|jettison|refuel|industrial|operator_mode_cycle/.test(a) && !a.startsWith('v_mfd')) return 'metiers'
    if (/hail|atc|invit|party|foip|comms|chat|horn|social|notification/.test(a) && !a.startsWith('v_mfd')) return 'communication'
    if (/door|portlock|_ports|eject|exit|seat|self_destruct|enter_remote|docking|dock_|ladder_enter/.test(a) && !/pitch_ladder/.test(a)) return 'acces'
    // Caméra libre : « target » y désigne le point visé par la caméra, pas une cible de combat
    if (a.startsWith('view_')) return 'interface'
    if (b.page === 'Weapons' || /weapon|target|missile|turret|ads_|guns/.test(a)) return 'combat'
    if (/mobiglas|mfd|view|hud|look|light_amplification|scoreboard|headtrack|hmd/.test(a)) return 'interface'
    if (b.page === 'Player') return 'personnage'
    return 'vol'
  }

  // null : la commande garde sa couleur d'origine (emotes)
  function couleur (b) {
    const a = b.action
    if (b.page === 'Emotes' || /^emote_/i.test(a)) return null
    if (/notification_accept/.test(a)) return VERT
    if (/notification_decline/.test(a)) return ROUGE
    // Irréversible : l'autodestruction est signalée en rouge
    if (a === 'v_self_destruct') return ROUGE
    const f = famille(b)
    if (f !== 'energie') return COULEURS[f]
    return /weapons/.test(a) ? ROUGE : /shields/.test(a) ? BLEU : JAUNE
  }

  // Boutons à − et + : la clé est le bouton affiché, le reste ce qu'envoient − et +
  const assignation = cible => ({
    moins: 'v_engineering_assignment_' + cible + '_decrease', plus: 'v_engineering_assignment_' + cible + '_increase',
    min: 'v_engineering_assignment_' + cible + '_min', max: 'v_engineering_assignment_' + cible + '_max' })
  const ENERGIE = {
    v_power_toggle_weapons: assignation('weapons'),
    v_power_toggle_shields: assignation('shields'),
    v_power_toggle_thrusters: assignation('engine'),
    v_power_toggle: { moins: 'v_power_throttle_down', plus: 'v_power_throttle_up', min: 'v_power_throttle_min', max: 'v_power_throttle_max' },
    // Pas de marche-arrêt pour le refroidissement : le milieu ne fait rien
    v_cooler_throttle_up: { moins: 'v_cooler_throttle_down', plus: 'v_cooler_throttle_up', sansMilieu: true }
  }
  const commandes = d => [d.moins, d.plus, d.min, d.max].filter(Boolean)
  // Commandes portées par un − ou un + : elles n'ont plus de bouton à elles
  const integree = action => !ENERGIE[action] && Object.values(ENERGIE).some(d => commandes(d).includes(action))
  const porteur = action => Object.keys(ENERGIE).find(p => commandes(ENERGIE[p]).includes(action))

  // Classement de l'écran de recherche : familles, puis sous-catégories
  // Une commande va dans la première sous-catégorie qui la reconnaît, sinon dans « Divers »
  const CLASSEMENT = [
    ['vol', 'Vol', 'map', COULEURS.vol, [['Pilotage', /pitch|yaw|roll|strafe|brake|boost|afterburner|accel|space_brake|move/], ['Assistances', /ifcs/],
      ['Train, VTOL', /landing|autoland|vtol|transform|deploy/], ['Allumage, feux', /light|flightready|power/], ['Modes', /mode/], ['Caméra', /spectate|view/]]],
    ['navigation', 'Navigation', 'globe', COULEURS.navigation, []],
    ['combat', 'Combat', 'scan', ROUGE, [['Tourelles', /turret/], ['Cibles', /target/], ['Visée, vues', /ads_|view|look|spectate|zoom|mfd/], ['Armes', /weapon|gun|missile|fire/]]],
    ['defense', 'Défense', 'shield', VERT, []],
    ['energie', 'Énergie', 'bulb', JAUNE, []],
    ['metiers', 'Métiers', 'pick', COULEURS.metiers, [['Récupération', /salvage/], ['Minage', /mining|jettison/], ['Scan', /scan|ping/], ['Tracteur', /tractor/]]],
    ['acces', 'Accès, sièges', 'exit', COULEURS.acces, []],
    ['personnage', 'Personnage', 'helmet', COULEURS.personnage, [['Corps à corps', /melee|takedown|unarmed|attack|throw/],
      ['Équipement', /pit|qs_|select_|reload|ammo|holster|drop|inspect|customize|equip|attach|helmet|visor|flashlight|consume|port_|lowered|scope/],
      ['Déplacement', /move|gp_|jump|crouch|prone|sprint|walk|lean|ledge|eva_|zgt_|speed/]]],
    ['interface', 'Interface', 'screen', COULEURS.interface, [['Console', /^console_/], ['Écrans MFD', /mfd/], ['Caméra, vues', /view|look|spectate/], ['Casque VR', /hmd|headtrack/]]],
    ['communication', 'Radio, social', 'ammo', COULEURS.communication, []],
    ['emotes', 'Emotes', 'cmd:emote_wave', '#ab97ee', []]
  ]
  const groupe = b => b.page === 'Emotes' || /^emote_/i.test(b.action) ? 'emotes' : famille(b)
  function sousGroupe (b) {
    const g = CLASSEMENT.find(c => c[0] === groupe(b))
    return g[4].length ? (g[4].find(s => s[1].test(b.action)) || ['Divers'])[0] : ''
  }

  const tout = { famille, couleur, ENERGIE, integree, porteur, CLASSEMENT, groupe, sousGroupe }
  if (typeof module !== 'undefined') module.exports = tout
  else window.Familles = tout
})()
