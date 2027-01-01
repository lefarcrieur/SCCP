// Vert = la fonction est active. Les boutons « off », « retract » ou « unlock » ne s'allument jamais.
// Une partie des correspondances vient de SC-Xeneon, licence MIT, Copyright (c) 2026 brocosoup
const vaisseau = t => t.vehicle?.state
const vol = t => t.vehicle?.state?.flight
const reglages = t => vol(t)?.settings
const armes = t => t.weapons?.settings
const energie = t => vaisseau(t)?.power
const sorti = v => !!v && v.endsWith('_DEPLOYED')

const VOYANTS = {}
const voyant = (actions, test) => { for (const a of actions) VOYANTS[a] = test }

// Lumières et vision
voyant(['v_lights', 'v_lights_on'], t => vaisseau(t)?.lights_enabled)
voyant(['v_light_amplification_toggle', 'v_light_amplification_on'], t => reglages(t)?.flight_light_amplification)

// Train, VTOL, transformation
voyant(['v_toggle_landing_system', 'v_deploy_landing_system'], t => sorti(vol(t)?.state?.gear))
voyant(['v_vtol_toggle', 'v_vtol_on'], t => sorti(vol(t)?.state?.vtol))
voyant(['v_transform_deploy'], t => sorti(vol(t)?.state?.transformation))

// Assistances de vol : champ du jeu -> boutons
const assistances = {
  ifcs_speed_limiter: ['v_ifcs_speed_limiter_toggle', 'v_ifcs_speed_limiter_on'],
  ifcs_cruise_mode: ['v_ifcs_throttle_swap_mode'],
  ifcs_g_safe: ['v_ifcs_toggle_gforce_safety', 'v_ifcs_gsafe_on'],
  ifcs_esp: ['v_ifcs_toggle_esp'],
  ifcs_command_behaviour: ['v_ifcs_command_toggle', 'v_ifcs_command_on'],
  ifcs_core: ['v_ifcs_core_toggle', 'v_ifcs_core_on'],
  ifcs_stability: ['v_ifcs_stability_toggle', 'v_ifcs_stability_on'],
  ifcs_gravity_compensation: ['v_ifcs_gravity_compensation_toggle', 'v_ifcs_gravity_compensation_on'],
  ifcs_proximity_assist: ['v_ifcs_proximity_assist_toggle', 'v_ifcs_proximity_assist_on'],
  ifcs_wind_compensation: ['v_ifcs_wind_compensation_toggle', 'v_ifcs_wind_compensation_on']
}
for (const [champ, actions] of Object.entries(assistances)) {
  voyant(actions, t => reglages(t)?.[champ]?.active)
}
// Découplé = assistance « coupled » inactive
voyant(['v_ifcs_vector_decoupling_toggle', 'v_ifcs_vector_decoupling_on'], t => reglages(t)?.ifcs_coupled?.active === false)

// HUD avancé : un réglage par mode
voyant(['v_flight_advanced_hud_toggle', 'v_flight_advanced_hud_on'], t =>
  vaisseau(t)?.master_mode?.mode === 'VEHICLE_MASTER_MODE_NAVIGATION'
    ? reglages(t)?.advanced_hud_enabled_nav
    : reglages(t)?.advanced_hud_enabled_scm)

// Énergie
voyant(['v_power_toggle', 'v_power_set_on'], t => energie(t)?.powerplants)
voyant(['v_power_toggle_thrusters', 'v_power_set_thrusters_on'], t => energie(t)?.engines)
voyant(['v_power_toggle_shields', 'v_power_set_shields_on'], t => energie(t)?.shield_generators)
voyant(['v_power_toggle_weapons', 'v_power_set_weapons_on'], t => energie(t)?.weapons)

// Portes
voyant(['v_toggle_all_doors', 'v_open_all_doors'], t => vaisseau(t)?.doors?.open_state === 'DOOR_OPEN_STATE_OPENED')
voyant(['v_toggle_all_doorlocks', 'v_lock_all_doors'], t => vaisseau(t)?.doors?.lock_state === 'DOOR_LOCK_STATE_LOCKED')

// Armes
voyant(['v_weapon_gimbals_state_toggle', 'v_weapon_gimbals_state_set_locked'], t => armes(t)?.gimbals_locked)
voyant(['v_weapon_staggered_fire_toggle', 'v_weapon_staggered_fire_on'], t => armes(t)?.staggered_fire)
voyant(['v_weapon_pip_prec_line_toggle', 'v_weapon_pip_prec_line_on'], t => armes(t)?.precision_lines)
voyant(['v_weapon_ui_scale_toggle', 'v_weapon_ui_scale_on'], t => armes(t)?.magnified_ui)
voyant(['v_weapon_pip_fade_toggle', 'v_weapon_pip_fade_on'], t => armes(t)?.use_fading_pips)
voyant(['v_weapon_pip_combination_type_set_single'], t => armes(t)?.use_single_pips)
voyant(['v_weapon_pip_combination_type_set_combined_weapon_group'], t => armes(t)?.use_single_pips === false)
voyant(['v_weapon_pip_set_lag'], t => armes(t)?.use_lag_pips)
voyant(['v_weapon_pip_set_lead'], t => armes(t)?.use_lag_pips === false)

// Modes
voyant(['v_master_mode_set_scm'], t => vaisseau(t)?.master_mode?.mode === 'VEHICLE_MASTER_MODE_SCM')
voyant(['v_master_mode_set_nav'], t => vaisseau(t)?.master_mode?.mode === 'VEHICLE_MASTER_MODE_NAV')
const postes = { flight: 'FLIGHT', guns: 'COMBAT', quantum: 'QUANTUM_NAVIGATION', mining: 'MINING',
  scan: 'SCANNING', salvage: 'SALVAGE', refuel: 'REFUEL' }
for (const [nom, mode] of Object.entries(postes)) {
  voyant(['v_set_' + nom + '_mode'], t => t.actor?.state?.operator_mode === 'ACTOR_OPERATOR_MODE_' + mode)
}

module.exports = trame => Object.keys(VOYANTS).filter(a => VOYANTS[a](trame))