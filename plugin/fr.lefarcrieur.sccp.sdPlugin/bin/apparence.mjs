// Icônes, couleurs et classement repris de l'écran SCCP (appli/index.html)
export const ONGLETS = { Player: 'On foot', Emotes: 'On foot', Ship: 'Flight', Flight: 'Flight',
  Modes: 'Flight', Power: 'Flight', Seat: 'Flight', Scanning: 'Scan', Mining: 'Mining', Salvage: 'Salvage' }
export const ICONES = {
  ammo: '<path d="M7 21V9l2-5 2 5v12zM13 21V9l2-5 2 5v12zM7 17h4M13 17h4"/>',
  screen: '<rect x="3" y="5" width="18" height="13" rx="2"/><path d="M7 9h6M7 13h10M9 21h6"/>',
  torch: '<path d="M4 9h8l4-3v12l-4-3H4zM19 8l3-2M19 12h3M19 16l3 2"/>',
  map: '<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(-25 12 12)"/><circle cx="20" cy="5" r="1.5"/>',
  wipe: '<path d="M3 14a10 10 0 0 1 18 0M12 19L7 9"/><circle cx="12" cy="19" r="1.5"/>',
  bag: '<rect x="5" y="8" width="14" height="13" rx="3"/><path d="M9 8V5h6v3M5 14h14"/>',
  helmet: '<path d="M5 17v-5a7 7 0 0 1 14 0v5l-3 3H8zM8 11h8v4H8z"/>',
  exit: '<path d="M13 4H5v16h8M10 12h11M17 8l4 4-4 4"/>',
  bulb: '<path d="M9 17h6M10 21h4M8 14a6 6 0 1 1 8 0l-1 3H9z"/>',
  gear: '<path d="M8 5h8M9 5L6 19M15 5l3 14M3 19h6M15 19h6"/>',
  scan: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 12l7-6"/>',
  shield: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/>',
  pick: '<path d="M3 9C8 3 16 3 21 9C16 7 8 7 3 9zM12 7.5V21"/>',
  recycle: '<path d="M7 19H4.8a1.8 1.8 0 0 1-1.6-2.7L7 9.5M11 19h8.2a1.8 1.8 0 0 0 1.6-2.7l-1.3-2.2M14 16l-3 3 3 3M8.3 13.6L7.2 9.5 3.1 10.6M9.3 5.8l1.1-1.9a1.8 1.8 0 0 1 3.1 0l4 6.9M13.4 9.6l4.1 1.1 1.1-4.1"/>',
  cog: '<path d="M19.11 9.96L21.88 10.44V13.56L19.11 14.04L18.47 15.59L20.09 17.88L17.88 20.09L15.59 18.47L14.04 19.11L13.56 21.88H10.44L9.96 19.11L8.41 18.47L6.12 20.09L3.91 17.88L5.53 15.59L4.89 14.04L2.12 13.56V10.44L4.89 9.96L5.53 8.41L3.91 6.12L6.12 3.91L8.41 5.53L9.96 4.89L10.44 2.12H13.56L14.04 4.89L15.59 5.53L17.88 3.91L20.09 6.12L18.47 8.41Z"/><circle cx="12" cy="12" r="3.2"/>',
  cross: '<path d="M6 6l12 12M18 6L6 18"/>',
  globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18M5 7h14M5 17h14"/>'
}
export const BLEU = '#5bbbe6', OR = '#e8b45c', VIOLET = '#ab97ee', ROUGE = '#f0826c'
export const STYLES = [
  [/salvage|scrap/, 'recycle', OR], [/mining/, 'pick', OR], [/helmet/, 'helmet', BLEU],
  [/repool|reload|ammo|decoy|noise|countermeasure/, 'ammo', OR], [/flashlight|torch/, 'torch', OR],
  [/light/, 'bulb', OR], [/scan|ping/, 'scan', VIOLET], [/map|quantum/, 'map', BLEU],
  [/inventory|port/, 'bag', VIOLET], [/wipe|visor/, 'wipe', VIOLET], [/eject|destruct/, 'exit', ROUGE],
  [/exit|door|seat/, 'exit', BLEU], [/shield/, 'shield', BLEU], [/landing|gear|vtol/, 'gear', BLEU],
  [/weapon|missile|gun|holster|fire/, 'scan', ROUGE], [/engine|power/, 'bulb', OR]
]
export const NOMS = { toggle_flashlight: 'Flashlight', pc_pit_inventory: 'Inventory', visor_wipe: 'Wipe Visor',
  mobiglas: 'MobiGlas', v_starmap: 'Starmap', v_lights: 'Lights', v_lights_on: 'Lights On',
  v_lights_off: 'Lights Off', emote_attention: 'Attention', emote_atease: 'At Ease',
  consume: 'Use' }
