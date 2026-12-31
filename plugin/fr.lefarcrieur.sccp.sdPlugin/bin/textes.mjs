// Les textes propres à SCCP. Les noms des commandes, eux, suivent la traduction installée dans le jeu.
export const LANGUES = { fr: 'Français', en: 'English', de: 'Deutsch', es: 'Español', pt: 'Português (Brasil)', it: 'Italiano' }
const COLONNES = Object.keys(LANGUES)
// Ordre : fr, en, de, es, pt, it
const TEXTES = {
  horsLigne: ['HORS LIGNE', 'OFFLINE', 'OFFLINE', 'SIN CONEXIÓN', 'OFF-LINE', 'OFFLINE'],
  choisir: ['Choisir', 'Choose', 'Wählen', 'Elegir', 'Escolher', 'Scegli'],
  maintenir: ['MAINTENIR', 'HOLD', 'HALTEN', 'MANTENER', 'SEGURE', 'TIENI'],
  nonAssigne: ['non assigné', 'unassigned', 'nicht belegt', 'sin asignar', 'não atribuído', 'non assegnato'],
  'On foot': ['À pied', 'On foot', 'Zu Fuß', 'A pie', 'A pé', 'A piedi'],
  Flight: ['Vol', 'Flight', 'Flug', 'Vuelo', 'Voo', 'Volo'],
  Scan: ['Scan', 'Scan', 'Scan', 'Escaneo', 'Varredura', 'Scansione'],
  Mining: ['Minage', 'Mining', 'Bergbau', 'Minería', 'Mineração', 'Estrazione'],
  Salvage: ['Recyclage', 'Salvage', 'Bergung', 'Salvamento', 'Salvamento', 'Recupero'],
  Emotes: ['Emotes', 'Emotes', 'Emotes', 'Emotes', 'Emotes', 'Emotes'],
  Autres: ['Autres', 'Other', 'Sonstiges', 'Otros', 'Outros', 'Altro'],
  boucliers: ['Boucliers', 'Shields', 'Schilde', 'Escudos', 'Escudos', 'Scudi'],
  coque: ['Coque', 'Hull', 'Hülle', 'Casco', 'Casco', 'Scafo'],
  hydrogene: ['Hydrogène', 'Hydrogen', 'Wasserstoff', 'Hidrógeno', 'Hidrogênio', 'Idrogeno'],
  quantum: ['Quantique', 'Quantum', 'Quanten', 'Cuántico', 'Quântico', 'Quantico'],
  sante: ['Santé', 'Health', 'Gesundheit', 'Salud', 'Saúde', 'Salute'],
  oxygene: ['Oxygène', 'Oxygen', 'Sauerstoff', 'Oxígeno', 'Oxigênio', 'Ossigeno'],
  vaisseau: ['Vaisseau', 'Ship', 'Schiff', 'Nave', 'Nave', 'Nave'],
  personnage: ['Personnage', 'Character', 'Charakter', 'Personaje', 'Personagem', 'Personaggio'],
  recherche: ['Recherche', 'Search', 'Suche', 'Buscar', 'Buscar', 'Cerca'],
  mot: ['Tapez un mot…', 'Type a word…', 'Wort eingeben…', 'Escribe una palabra…', 'Digite uma palavra…', 'Scrivi una parola…'],
  commande: ['Commande', 'Command', 'Befehl', 'Comando', 'Comando', 'Comando'],
  afficher: ['Afficher', 'Show', 'Anzeigen', 'Mostrar', 'Mostrar', 'Mostra'],
  langue: ['Langue', 'Language', 'Sprache', 'Idioma', 'Idioma', 'Lingua'],
  aideClavier: ['⌨ passe par le clavier : le jeu doit être la fenêtre active.', '⌨ uses the keyboard: the game must be the active window.', '⌨ läuft über die Tastatur: das Spiel muss das aktive Fenster sein.', '⌨ usa el teclado: el juego debe ser la ventana activa.', '⌨ usa o teclado: o jogo precisa ser a janela ativa.', '⌨ usa la tastiera: il gioco deve essere la finestra attiva.'],
  aideLangue: ['La langue vaut pour les touches Information.', 'The language applies to Information keys.', 'Die Sprache gilt für die Informationstasten.', 'El idioma vale para las teclas de información.', 'O idioma vale para as teclas de informação.', 'La lingua vale per i tasti Informazione.'],
  aideJeu: ['Cette touche suit la langue installée dans le jeu.', 'This key follows the language installed in the game.', 'Diese Taste folgt der im Spiel installierten Sprache.', 'Esta tecla sigue el idioma instalado en el juego.', 'Esta tecla segue o idioma instalado no jogo.', 'Questo tasto segue la lingua installata nel gioco.'],
  nonOfficiel: ['Projet non officiel, ni approuvé ni soutenu par RSI ou Cloud Imperium Games.', 'Unofficial project, neither endorsed nor supported by RSI or Cloud Imperium Games.', 'Inoffizielles Projekt, weder von RSI noch von Cloud Imperium Games gebilligt oder unterstützt.', 'Proyecto no oficial, ni aprobado ni respaldado por RSI o Cloud Imperium Games.', 'Projeto não oficial, não aprovado nem apoiado pela RSI ou pela Cloud Imperium Games.', 'Progetto non ufficiale, non approvato né sostenuto da RSI o Cloud Imperium Games.'],
  aideSeuils: ['Mêmes seuils d’alerte que dans SCCP. Le rouge clignote.', 'Same alert thresholds as in SCCP. Red blinks.', 'Gleiche Warnschwellen wie in SCCP. Rot blinkt.', 'Mismos umbrales de alerta que en SCCP. El rojo parpadea.', 'Mesmos limites de alerta do SCCP. O vermelho pisca.', 'Stesse soglie di allerta di SCCP. Il rosso lampeggia.']
}
export const texte = (cle, langue) => TEXTES[cle]?.[Math.max(0, COLONNES.indexOf(langue))] ?? cle
export const tous = langue => Object.fromEntries(Object.keys(TEXTES).map(c => [c, texte(c, langue)]))
