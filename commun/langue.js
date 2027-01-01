// Langue de l'interface. Le français sert de clé : tr('texte français') rend sa version dans la langue choisie.
// Pour ajouter une langue : un nom dans LANGUES, son code dans COLONNES et une colonne dans TEXTES.
const LANGUES = { fr: 'Français', en: 'English', de: 'Deutsch', es: 'Español', pt: 'Português (Brasil)', it: 'Italiano' }
const COLONNES = ['en', 'de', 'es', 'pt', 'it']
// Une ligne par texte : français, puis les traductions dans l'ordre de COLONNES
const TEXTES = [
  ["Vol", "Flight", "Flug", "Vuelo", "Voo", "Volo"],
  ["Navigation", "Navigation", "Navigation", "Navegación", "Navegação", "Navigazione"],
  ["Combat", "Combat", "Kampf", "Combate", "Combate", "Combattimento"],
  ["Défense", "Defence", "Abwehr", "Defensa", "Defesa", "Difesa"],
  ["Énergie", "Power", "Energie", "Energía", "Energia", "Energia"],
  ["Métiers", "Professions", "Berufe", "Oficios", "Ofícios", "Mestieri"],
  ["Accès, sièges", "Doors, seats", "Zugang, Sitze", "Accesos, asientos", "Acessos, assentos", "Accessi, sedili"],
  ["Personnage", "Character", "Charakter", "Personaje", "Personagem", "Personaggio"],
  ["Interface", "Interface", "Oberfläche", "Interfaz", "Interface", "Interfaccia"],
  ["Radio, social", "Comms, social", "Funk, Soziales", "Radio, social", "Rádio, social", "Radio, social"],
  ["Emotes", "Emotes", "Emotes", "Gestos", "Emotes", "Emote"],
  ["Tout", "All", "Alles", "Todo", "Tudo", "Tutto"],
  ["Divers", "Other", "Sonstiges", "Varios", "Diversos", "Varie"],
  ["Pilotage", "Piloting", "Steuerung", "Pilotaje", "Pilotagem", "Pilotaggio"],
  ["Assistances", "Assists", "Assistenten", "Asistencias", "Assistências", "Assistenze"],
  ["Train, VTOL", "Gear, VTOL", "Fahrwerk, VTOL", "Tren, VTOL", "Trem, VTOL", "Carrello, VTOL"],
  ["Allumage, feux", "Power, lights", "Start, Licht", "Encendido, luces", "Partida, luzes", "Accensione, luci"],
  ["Modes", "Modes", "Modi", "Modos", "Modos", "Modalità"],
  ["Caméra", "Camera", "Kamera", "Cámara", "Câmera", "Telecamera"],
  ["Tourelles", "Turrets", "Geschütze", "Torretas", "Torretas", "Torrette"],
  ["Cibles", "Targets", "Ziele", "Objetivos", "Alvos", "Bersagli"],
  ["Visée, vues", "Aiming, views", "Zielen, Sicht", "Puntería, vistas", "Mira, visões", "Mira, visuali"],
  ["Armes", "Weapons", "Waffen", "Armas", "Armas", "Armi"],
  ["Récupération", "Salvage", "Bergung", "Salvamento", "Salvamento", "Recupero"],
  ["Minage", "Mining", "Bergbau", "Minería", "Mineração", "Estrazione"],
  ["Scan", "Scan", "Scan", "Escaneo", "Varredura", "Scansione"],
  ["Tracteur", "Tractor", "Traktorstrahl", "Tractor", "Trator", "Traente"],
  ["Corps à corps", "Melee", "Nahkampf", "Cuerpo a cuerpo", "Corpo a corpo", "Corpo a corpo"],
  ["Équipement", "Equipment", "Ausrüstung", "Equipo", "Equipamento", "Equipaggiamento"],
  ["Déplacement", "Movement", "Bewegung", "Movimiento", "Movimento", "Movimento"],
  ["Écrans MFD", "MFD screens", "MFD-Anzeigen", "Pantallas MFD", "Telas MFD", "Schermi MFD"],
  ["Caméra, vues", "Camera, views", "Kamera, Sicht", "Cámara, vistas", "Câmera, visões", "Telecamera, visuali"],
  ["Casque VR", "VR headset", "VR-Brille", "Casco VR", "Headset VR", "Visore VR"],
  ["Les boutons activés se remplissent de leur propre couleur.", "Active buttons fill with their own colour.", "Aktive Tasten füllen sich mit ihrer eigenen Farbe.", "Los botones activos se rellenan con su propio color.", "Os botões ativos se preenchem com a própria cor.", "I pulsanti attivi si riempiono del proprio colore."],
  ["Stream Deck", "Stream Deck", "Stream Deck", "Stream Deck", "Stream Deck", "Stream Deck"],
  ["Plugin Stream Deck", "Stream Deck plugin", "Stream-Deck-Plugin", "Plugin de Stream Deck", "Plugin do Stream Deck", "Plugin Stream Deck"],
  ["Utilise SCCP sur les touches de ton Stream Deck, même quand SCCP est fermé.", "Use SCCP on your Stream Deck keys, even when SCCP is closed.", "Nutze SCCP auf den Tasten deines Stream Deck, auch wenn SCCP geschlossen ist.", "Usa SCCP en las teclas de tu Stream Deck, incluso con SCCP cerrado.", "Use o SCCP nas teclas do seu Stream Deck, mesmo com o SCCP fechado.", "Usa SCCP sui tasti del tuo Stream Deck, anche quando SCCP è chiuso."],
  ["Installer le plugin", "Install the plugin", "Plugin installieren", "Instalar el plugin", "Instalar o plugin", "Installa il plugin"],
  ["Confirme maintenant dans le logiciel Stream Deck.", "Now confirm in the Stream Deck software.", "Bestätige jetzt in der Stream-Deck-Software.", "Confirma ahora en el programa Stream Deck.", "Agora confirme no programa Stream Deck.", "Ora conferma nel software Stream Deck."],
  ["Fichier du plugin introuvable.", "Plugin file not found.", "Plugin-Datei nicht gefunden.", "No se encuentra el archivo del plugin.", "Arquivo do plugin não encontrado.", "File del plugin non trovato."],
  ["Impossible d’ouvrir le fichier. Le logiciel Stream Deck est-il installé ?", "Could not open the file. Is the Stream Deck software installed?", "Datei konnte nicht geöffnet werden. Ist die Stream-Deck-Software installiert?", "No se pudo abrir el archivo. ¿Está instalado el programa Stream Deck?", "Não foi possível abrir o arquivo. O programa Stream Deck está instalado?", "Impossibile aprire il file. Il software Stream Deck è installato?"],
  ["Le logiciel Stream Deck (7.1 ou plus récent) s’ouvre et te demande de confirmer.", "The Stream Deck software (7.1 or later) opens and asks you to confirm.", "Die Stream-Deck-Software (ab 7.1) öffnet sich und fragt nach Bestätigung.", "El programa Stream Deck (7.1 o posterior) se abre y te pide confirmar.", "O programa Stream Deck (7.1 ou mais recente) abre e pede sua confirmação.", "Il software Stream Deck (7.1 o successivo) si apre e chiede conferma."],
  ["Pour le réinstaller, désinstalle-le d’abord dans le logiciel Stream Deck.", "To reinstall it, first uninstall it in the Stream Deck software.", "Zum Neuinstallieren erst in der Stream-Deck-Software deinstallieren.", "Para reinstalarlo, desinstálalo antes en el programa Stream Deck.", "Para reinstalar, desinstale-o antes no programa Stream Deck.", "Per reinstallarlo, disinstallalo prima nel software Stream Deck."],
  ["Mettre à jour le plugin", "Update the plugin", "Plugin aktualisieren", "Actualizar el plugin", "Atualizar o plugin", "Aggiorna il plugin"],
  ["Le plugin est déjà installé.", "The plugin is already installed.", "Das Plugin ist bereits installiert.", "El plugin ya está instalado.", "O plugin já está instalado.", "Il plugin è già installato."],
  ["Pour le retirer, passe par le logiciel Stream Deck.", "To remove it, use the Stream Deck software.", "Zum Entfernen nutze die Stream-Deck-Software.", "Para quitarlo, usa el programa Stream Deck.", "Para removê-lo, use o programa Stream Deck.", "Per rimuoverlo, usa il software Stream Deck."],
  ["CONTRAT", "CONTRACT", "AUFTRAG", "CONTRATO", "CONTRATO", "CONTRATTO"],
  ["RÉGLAGES", "SETTINGS", "EINSTELLUNGEN", "AJUSTES", "AJUSTES", "OPZIONI"],
  ["QUITTER", "QUIT", "BEENDEN", "SALIR", "SAIR", "ESCI"],
  ["Fermer SCCP ?", "Close SCCP?", "SCCP beenden?", "¿Cerrar SCCP?", "Fechar o SCCP?", "Chiudere SCCP?"],
  ["ANNULER", "CANCEL", "ABBRECHEN", "CANCELAR", "CANCELAR", "ANNULLA"],
  ["AUTO", "AUTO", "AUTO", "AUTO", "AUTO", "AUTO"],
  ["MANUEL", "MANUAL", "MANUELL", "MANUAL", "MANUAL", "MANUALE"],
  ["MODIFIER", "EDIT", "BEARBEITEN", "EDITAR", "EDITAR", "MODIFICA"],
  ["TERMINER", "DONE", "FERTIG", "LISTO", "PRONTO", "FINE"],
  ["non assigné", "unassigned", "nicht belegt", "sin asignar", "não atribuído", "non assegnato"],
  ["Démarrage...", "Starting...", "Startet...", "Iniciando...", "Iniciando...", "Avvio..."],
  ["● CONNECTÉ", "● CONNECTED", "● VERBUNDEN", "● CONECTADO", "● CONECTADO", "● CONNESSO"],
  ["Phrase secrète refusée", "Passphrase refused", "Passphrase abgelehnt", "Frase secreta rechazada", "Frase secreta recusada", "Frase segreta rifiutata"],
  ["Phrase secrète introuvable", "Passphrase not found", "Passphrase nicht gefunden", "Frase secreta no encontrada", "Frase secreta não encontrada", "Frase segreta non trovata"],
  ["Connecté (en attente du personnage)", "Connected (waiting for character)", "Verbunden (warte auf Charakter)", "Conectado (esperando al personaje)", "Conectado (aguardando o personagem)", "Connesso (in attesa del personaggio)"],
  ["● HORS LIGNE", "● OFFLINE", "● OFFLINE", "● SIN CONEXIÓN", "● OFF-LINE", "● OFFLINE"],
  ["Jeu non connecté", "Game not connected", "Spiel nicht verbunden", "Juego no conectado", "Jogo não conectado", "Gioco non connesso"],
  ["Échec : jeu non joignable ou phrase refusée", "Failed: game unreachable or passphrase refused", "Fehlgeschlagen: Spiel nicht erreichbar oder Passphrase abgelehnt", "Error: juego inaccesible o frase rechazada", "Falha: jogo inacessível ou frase recusada", "Errore: gioco non raggiungibile o frase rifiutata"],
  ["Refusé par le jeu : ", "Refused by the game: ", "Vom Spiel abgelehnt: ", "Rechazado por el juego: ", "Recusado pelo jogo: ", "Rifiutato dal gioco: "],
  ["Bouton inactif", "Button disabled", "Taste deaktiviert", "Botón desactivado", "Botão desativado", "Pulsante disattivato"],
  ["Aucune touche clavier", "No keyboard key", "Keine Tastaturtaste", "Ninguna tecla asignada", "Nenhuma tecla atribuída", "Nessun tasto assegnato"],
  ["Touche non gérée : ", "Unsupported key: ", "Nicht unterstützte Taste: ", "Tecla no compatible: ", "Tecla não suportada: ", "Tasto non supportato: "],
  ["Star Citizen n'est pas au premier plan", "Star Citizen is not in the foreground", "Star Citizen ist nicht im Vordergrund", "Star Citizen no está en primer plano", "Star Citizen não está em primeiro plano", "Star Citizen non è in primo piano"],
  ["touche ", "key ", "Taste ", "tecla ", "tecla ", "tasto "],
  ["FERMER", "CLOSE", "SCHLIESSEN", "CERRAR", "FECHAR", "CHIUDI"],
  ["Toutes", "All", "Alle", "Todas", "Todas", "Tutte"],
  ["Salutations", "Greetings", "Begrüßungen", "Saludos", "Saudações", "Saluti"],
  ["Réactions", "Reactions", "Reaktionen", "Reacciones", "Reações", "Reazioni"],
  ["Signaux", "Signals", "Signale", "Señales", "Sinais", "Segnali"],
  ["Attitudes", "Attitudes", "Gesten", "Actitudes", "Atitudes", "Atteggiamenti"],
  ["Autres", "Other", "Sonstige", "Otros", "Outros", "Altro"],
  ["Aucune emote trouvée dans la liste des commandes", "No emote found in the command list", "Kein Emote in der Befehlsliste gefunden", "No hay emotes en la lista de comandos", "Nenhum emote na lista de comandos", "Nessuna emote nella lista dei comandi"],
  ["Page {p} sur {n}", "Page {p} of {n}", "Seite {p} von {n}", "Página {p} de {n}", "Página {p} de {n}", "Pagina {p} di {n}"],
  ["{p} sur {n}", "{p} of {n}", "{p} von {n}", "{p} de {n}", "{p} de {n}", "{p} di {n}"],
  ["Touche l’emplacement de destination", "Tap the destination slot", "Zielplatz antippen", "Toca el hueco de destino", "Toque no espaço de destino", "Tocca lo spazio di destinazione"],
  ["Touche un bouton ou un « + »", "Tap a button or a “+”", "Taste oder „+“ antippen", "Toca un botón o un «+»", "Toque em um botão ou em um “+”", "Tocca un pulsante o un «+»"],
  ["REMPLACER", "REPLACE", "ERSETZEN", "REEMPLAZAR", "SUBSTITUIR", "SOSTITUISCI"],
  ["RETIRER", "REMOVE", "ENTFERNEN", "QUITAR", "REMOVER", "RIMUOVI"],
  ["Touche MODIFIER pour ajouter des boutons", "Tap EDIT to add buttons", "BEARBEITEN antippen, um Tasten hinzuzufügen", "Toca EDITAR para añadir botones", "Toque em EDITAR para adicionar botões", "Tocca MODIFICA per aggiungere pulsanti"],
  ["{n} bouton(s) actif(s) sans place sur cette page", "{n} active button(s) with no room on this page", "{n} aktive Taste(n) ohne Platz auf dieser Seite", "{n} botón(es) activo(s) sin sitio en esta página", "{n} botão(ões) ativo(s) sem espaço nesta página", "{n} pulsante/i attivo/i senza posto in questa pagina"],
  ["Quel bouton placer ici ?", "Which button goes here?", "Welche Taste soll hierhin?", "¿Qué botón va aquí?", "Qual botão colocar aqui?", "Quale pulsante mettere qui?"],
  ["Bouton EMOTES", "EMOTES button", "EMOTES-Taste", "Botón EMOTES", "Botão EMOTES", "Pulsante EMOTES"],
  ["Rechercher…", "Search…", "Suchen…", "Buscar…", "Pesquisar…", "Cerca…"],
  ["Déjà sur cette page", "Already on this page", "Schon auf dieser Seite", "Ya está en esta página", "Já está nesta página", "Già in questa pagina"],
  ["Clavier : {t}", "Keyboard: {t}", "Tastatur: {t}", "Teclado: {t}", "Teclado: {t}", "Tastiera: {t}"],
  ["Aucune commande trouvée.", "No command found.", "Kein Befehl gefunden.", "No se encontró ningún comando.", "Nenhum comando encontrado.", "Nessun comando trovato."],
  ["Espace", "Space", "Leertaste", "Espacio", "Espaço", "Spazio"],
  ["HISTORIQUE ▾", "HISTORY ▾", "VERLAUF ▾", "HISTORIAL ▾", "HISTÓRICO ▾", "CRONOLOGIA ▾"],
  ["Historique des contrats suivis", "Tracked contract history", "Verlauf der verfolgten Aufträge", "Historial de contratos seguidos", "Histórico de contratos acompanhados", "Cronologia dei contratti seguiti"],
  ["Depuis le lancement de SCCP. L’état affiché est le dernier connu.", "Since SCCP started. The state shown is the last known one.", "Seit dem Start von SCCP. Angezeigt wird der letzte bekannte Stand.", "Desde que se abrió SCCP. Se muestra el último estado conocido.", "Desde que o SCCP foi aberto. Mostra o último estado conhecido.", "Dall’avvio di SCCP. È mostrato l’ultimo stato noto."],
  ["EFFACER", "CLEAR", "LÖSCHEN", "BORRAR", "LIMPAR", "CANCELLA"],
  ["Aucun contrat suivi pour le moment.", "No tracked contract yet.", "Noch kein Auftrag verfolgt.", "Todavía no hay contratos seguidos.", "Nenhum contrato acompanhado ainda.", "Ancora nessun contratto seguito."],
  ["SUIVI EN CE MOMENT", "TRACKED NOW", "WIRD GERADE VERFOLGT", "EN SEGUIMIENTO", "ACOMPANHANDO AGORA", "SEGUITO ORA"],
  ["Vu à {h}", "Seen at {h}", "Gesehen um {h}", "Visto a las {h}", "Visto às {h}", "Visto alle {h}"],
  ["Boutons", "Buttons", "Tasten", "Botones", "Botões", "Pulsanti"],
  ["Couleurs", "Colors", "Farben", "Colores", "Cores", "Colori"],
  ["Affichage", "Display", "Anzeige", "Pantalla", "Tela", "Schermo"],
  ["Langue", "Language", "Sprache", "Idioma", "Idioma", "Lingua"],
  ["À propos", "About", "Über", "Acerca de", "Sobre", "Informazioni"],
  ["← RETOUR", "← BACK", "← ZURÜCK", "← VOLVER", "← VOLTAR", "← INDIETRO"],
  ["Choisis les boutons affichés", "Choose the buttons to show", "Wähle die angezeigten Tasten", "Elige los botones visibles", "Escolha os botões exibidos", "Scegli i pulsanti da mostrare"],
  ["Touche une carte pour l’ajouter ou la retirer.", "Tap a card to add or remove it.", "Karte antippen zum Hinzufügen oder Entfernen.", "Toca una tarjeta para añadirla o quitarla.", "Toque em um cartão para adicionar ou remover.", "Tocca una scheda per aggiungerla o rimuoverla."],
  ["Bouton EMOTES sur la page On foot", "EMOTES button on the On foot page", "EMOTES-Taste auf der Seite On foot", "Botón EMOTES en la página On foot", "Botão EMOTES na página On foot", "Pulsante EMOTES nella pagina On foot"],
  ["Affichés seulement", "Shown only", "Nur angezeigte", "Solo visibles", "Só exibidos", "Solo mostrati"],
  ["✓ Affiché", "✓ Shown", "✓ Angezeigt", "✓ Visible", "✓ Exibido", "✓ Mostrato"],
  ["Masqué", "Hidden", "Ausgeblendet", "Oculto", "Oculto", "Nascosto"],
  ["Clavier : aucune touche", "Keyboard: no key", "Tastatur: keine Taste", "Teclado: sin tecla", "Teclado: sem tecla", "Tastiera: nessun tasto"],
  ["Effacer", "Clear", "Löschen", "Borrar", "Limpar", "Cancella"],
  ["Aucune commande dans cette catégorie.", "No command in this category.", "Kein Befehl in dieser Kategorie.", "No hay comandos en esta categoría.", "Nenhum comando nesta categoria.", "Nessun comando in questa categoria."],
  ["{n} boutons affichés", "{n} buttons shown", "{n} Tasten angezeigt", "{n} botones visibles", "{n} botões exibidos", "{n} pulsanti mostrati"],
  ["Couleur de l’interface", "Interface color", "Oberflächenfarbe", "Color de la interfaz", "Cor da interface", "Colore dell’interfaccia"],
  ["PALETTES", "PALETTES", "PALETTEN", "PALETAS", "PALETAS", "TAVOLOZZE"],
  ["Acier (défaut)", "Steel (default)", "Stahl (Standard)", "Acero (por defecto)", "Aço (padrão)", "Acciaio (predefinito)"],
  ["Ambre", "Amber", "Bernstein", "Ámbar", "Âmbar", "Ambra"],
  ["Glacier", "Glacier", "Gletscher", "Glaciar", "Geleira", "Ghiacciaio"],
  ["Écarlate", "Scarlet", "Scharlachrot", "Escarlata", "Escarlate", "Scarlatto"],
  ["Violet", "Purple", "Violett", "Violeta", "Violeta", "Viola"],
  ["MA COULEUR", "MY COLOR", "MEINE FARBE", "MI COLOR", "MINHA COR", "IL MIO COLORE"],
  ["CODE HEXADÉCIMAL", "HEX CODE", "HEX-CODE", "CÓDIGO HEX", "CÓDIGO HEX", "CODICE HEX"],
  ["APPLIQUER", "APPLY", "ÜBERNEHMEN", "APLICAR", "APLICAR", "APPLICA"],
  ["Couleur trop sombre pour rester lisible.", "Too dark to stay readable.", "Zu dunkel, um lesbar zu bleiben.", "Demasiado oscuro para leerse bien.", "Escura demais para ficar legível.", "Troppo scuro per restare leggibile."],
  ["Il faut 6 caractères.", "6 characters needed.", "6 Zeichen erforderlich.", "Se necesitan 6 caracteres.", "São necessários 6 caracteres.", "Servono 6 caratteri."],
  ["APERÇU", "PREVIEW", "VORSCHAU", "VISTA PREVIA", "PRÉVIA", "ANTEPRIMA"],
  ["Choisis l’écran et la taille de SCCP.", "Choose the screen and size of SCCP.", "Wähle Bildschirm und Größe von SCCP.", "Elige la pantalla y el tamaño de SCCP.", "Escolha a tela e o tamanho do SCCP.", "Scegli lo schermo e la dimensione di SCCP."],
  ["La liste des écrans n’est pas disponible (ligne loadFile de index.js).", "The screen list is not available (loadFile line in index.js).", "Die Bildschirmliste ist nicht verfügbar (Zeile loadFile in index.js).", "La lista de pantallas no está disponible (línea loadFile de index.js).", "A lista de telas não está disponível (linha loadFile de index.js).", "L’elenco degli schermi non è disponibile (riga loadFile di index.js)."],
  ["Écran suivant", "Next screen", "Nächster Bildschirm", "Pantalla siguiente", "Próxima tela", "Schermo successivo"],
  ["Plein écran / Fenêtre", "Full screen / Window", "Vollbild / Fenster", "Pantalla completa / Ventana", "Tela cheia / Janela", "Schermo intero / Finestra"],
  ["ÉCRAN", "SCREEN", "BILDSCHIRM", "PANTALLA", "TELA", "SCHERMO"],
  ["Écran principal", "Main screen", "Hauptbildschirm", "Pantalla principal", "Tela principal", "Schermo principale"],
  ["Écran {n}", "Screen {n}", "Bildschirm {n}", "Pantalla {n}", "Tela {n}", "Schermo {n}"],
  ["✓ Utilisé", "✓ In use", "✓ Aktiv", "✓ En uso", "✓ Em uso", "✓ In uso"],
  ["MODE", "MODE", "MODUS", "MODO", "MODO", "MODALITÀ"],
  ["Plein écran", "Full screen", "Vollbild", "Pantalla completa", "Tela cheia", "Schermo intero"],
  ["Fenêtre", "Window", "Fenster", "Ventana", "Janela", "Finestra"],
  ["SCCP redémarre quand tu changes d’écran ou de mode.", "SCCP restarts when you change screen or mode.", "SCCP startet neu, wenn du Bildschirm oder Modus wechselst.", "SCCP se reinicia al cambiar de pantalla o de modo.", "O SCCP reinicia ao mudar de tela ou de modo.", "SCCP si riavvia quando cambi schermo o modalità."],
  ["Langue des menus et messages.", "Language of menus and messages.", "Sprache der Menüs und Meldungen.", "Idioma de los menús y mensajes.", "Idioma dos menus e mensagens.", "Lingua dei menu e dei messaggi."],
  ["Les noms des commandes suivent la traduction installée dans le jeu, s’il y en a une.", "Command names follow the translation installed in the game, if there is one.", "Befehlsnamen folgen der im Spiel installierten Übersetzung, falls vorhanden.", "Los nombres de los comandos siguen la traducción instalada en el juego, si la hay.", "Os nomes dos comandos seguem a tradução instalada no jogo, se houver.", "I nomi dei comandi seguono la traduzione installata nel gioco, se presente."],
  ["Le changement est immédiat, sans redémarrage.", "The change is immediate, no restart needed.", "Die Änderung gilt sofort, ohne Neustart.", "El cambio es inmediato, sin reiniciar.", "A mudança é imediata, sem reiniciar.", "La modifica è immediata, senza riavvio."],
  ["Projet non officiel et indépendant, ni approuvé ni soutenu par RSI ou Cloud Imperium Games.", "Unofficial, independent project, neither endorsed nor supported by RSI or Cloud Imperium Games.", "Inoffizielles, unabhängiges Projekt, weder von RSI noch von Cloud Imperium Games unterstützt.", "Proyecto no oficial e independiente, sin aval ni soporte de RSI o Cloud Imperium Games.", "Projeto não oficial e independente, sem aval nem suporte da RSI ou da Cloud Imperium Games.", "Progetto non ufficiale e indipendente, non approvato né supportato da RSI o Cloud Imperium Games."],
  ["TES DONNÉES", "YOUR DATA", "DEINE DATEN", "TUS DATOS", "SEUS DADOS", "I TUOI DATI"],
  ["SCCP lit les fichiers du jeu sans les modifier.", "SCCP reads game files without modifying them.", "SCCP liest die Spieldateien, ohne sie zu ändern.", "SCCP lee los archivos del juego sin modificarlos.", "O SCCP lê os arquivos do jogo sem modificá-los.", "SCCP legge i file del gioco senza modificarli."],
  ["La télémétrie reste sur ton PC.", "Telemetry stays on your PC.", "Die Telemetrie bleibt auf deinem PC.", "La telemetría se queda en tu PC.", "A telemetria fica no seu PC.", "La telemetria resta sul tuo PC."],
  ["SCCP n’envoie rien sur Internet.", "SCCP sends nothing over the Internet.", "SCCP sendet nichts ins Internet.", "SCCP no envía nada a Internet.", "O SCCP não envia nada pela Internet.", "SCCP non invia nulla su Internet."],
  ["Alertes", "Alerts", "Alarme", "Alertas", "Alertas", "Allerte"],
  ["Alertes visuelles", "Visual alerts", "Visuelle Alarme", "Alertas visuales", "Alertas visuais", "Allerte visive"],
  ["Touche − ou + pour changer un seuil (par pas de 5 %).", "Tap − or + to change a threshold (5% steps).", "− oder + antippen, um eine Schwelle zu ändern (5-%-Schritte).", "Toca − o + para cambiar un umbral (de 5 en 5 %).", "Toque em − ou + para mudar um limite (de 5 em 5%).", "Tocca − o + per cambiare una soglia (passi del 5 %)."],
  ["Alertes activées", "Alerts on", "Alarme an", "Alertas activadas", "Alertas ativados", "Allerte attive"],
  ["Alertes désactivées", "Alerts off", "Alarme aus", "Alertas desactivadas", "Alertas desativados", "Allerte disattivate"],
  ["JAUNE", "YELLOW", "GELB", "AMARILLO", "AMARELO", "GIALLO"],
  ["ORANGE", "ORANGE", "ORANGE", "NARANJA", "LARANJA", "ARANCIONE"],
  ["ROUGE CLIGNOTANT", "FLASHING RED", "ROT BLINKEND", "ROJO PARPADEANTE", "VERMELHO PISCANDO", "ROSSO LAMPEGGIANTE"],
  ["Santé", "Health", "Gesundheit", "Salud", "Saúde", "Salute"],
  ["Oxygène", "Oxygen", "Sauerstoff", "Oxígeno", "Oxigênio", "Ossigeno"],
  ["Faim", "Hunger", "Hunger", "Hambre", "Fome", "Fame"],
  ["Soif", "Thirst", "Durst", "Sed", "Sede", "Sete"],
  ["Carburant", "Fuel", "Treibstoff", "Combustible", "Combustível", "Carburante"],
  ["Carburant quantique", "Quantum fuel", "Quantentreibstoff", "Combustible cuántico", "Combustível quântico", "Carburante quantico"],
  ["Carburants", "Fuel tanks", "Treibstoffe", "Combustibles", "Combustíveis", "Carburanti"],
  ["Coque", "Hull", "Hülle", "Casco", "Casco", "Scafo"],
  ["Boucliers", "Shields", "Schilde", "Escudos", "Escudos", "Scudi"],
  ["Coque et boucliers", "Hull and shields", "Hülle und Schilde", "Casco y escudos", "Casco e escudos", "Scafo e scudi"],
  ["Alertes majeures du vaisseau", "Major ship warnings", "Schwere Schiffswarnungen", "Avisos graves de la nave", "Avisos graves da nave", "Avvisi gravi della nave"],
  ["Contrat : moins de 5 minutes", "Contract: under 5 minutes", "Auftrag: unter 5 Minuten", "Contrato: menos de 5 minutos", "Contrato: menos de 5 minutos", "Contratto: meno di 5 minuti"],
  ["✓ Active", "✓ On", "✓ Aktiv", "✓ Activa", "✓ Ativo", "✓ Attiva"],
  ["Inactive", "Off", "Inaktiv", "Inactiva", "Inativo", "Inattiva"],
  ["Valeurs par défaut", "Default values", "Standardwerte", "Valores por defecto", "Valores padrão", "Valori predefiniti"],
  ["ALERTE", "ALERT", "ALARM", "ALERTA", "ALERTA", "ALLERTA"],
  ["Touche le bandeau d’alerte pour le masquer.", "Tap the alert banner to hide it.", "Alarmbanner antippen, um es auszublenden.", "Toca la banda de alerta para ocultarla.", "Toque na faixa de alerta para ocultá-la.", "Tocca il banner di allerta per nasconderlo."],
  ["JOURNAL ▾", "LOGBOOK ▾", "LOGBUCH ▾", "DIARIO ▾", "DIÁRIO ▾", "DIARIO ▾"],
  ["Journal de bord", "Logbook", "Logbuch", "Diario de a bordo", "Diário de bordo", "Diario di bordo"],
  ["SESSIONS", "SESSIONS", "SITZUNGEN", "SESIONES", "SESSÕES", "SESSIONI"],
  ["CONTRATS", "CONTRACTS", "AUFTRÄGE", "CONTRATOS", "CONTRATOS", "CONTRATTI"],
  ["✓ Enregistrement", "✓ Recording", "✓ Aufzeichnung", "✓ Grabando", "✓ Gravando", "✓ Registrazione"],
  ["En pause", "Paused", "Angehalten", "En pausa", "Pausado", "In pausa"],
  ["CONFIRMER ?", "CONFIRM?", "SICHER?", "¿CONFIRMAR?", "CONFIRMAR?", "CONFERMI?"],
  ["Aucune session enregistrée pour le moment.", "No session recorded yet.", "Noch keine Sitzung aufgezeichnet.", "Aún no hay sesiones grabadas.", "Nenhuma sessão gravada ainda.", "Nessuna sessione registrata."],
  ["Session en cours", "Current session", "Laufende Sitzung", "Sesión actual", "Sessão atual", "Sessione in corso"],
  ["Aujourd’hui", "Today", "Heute", "Hoy", "Hoje", "Oggi"],
  ["Hier", "Yesterday", "Gestern", "Ayer", "Ontem", "Ieri"],
  ["DURÉE", "DURATION", "DAUER", "DURACIÓN", "DURAÇÃO", "DURATA"],
  ["SOLDE", "BALANCE", "KONTOSTAND", "SALDO", "SALDO", "SALDO"],
  ["CONTRATS SUIVIS", "TRACKED CONTRACTS", "VERFOLGTE AUFTRÄGE", "CONTRATOS SEGUIDOS", "CONTRATOS SEGUIDOS", "CONTRATTI SEGUITI"],
  ["LIEUX VISITÉS", "PLACES VISITED", "BESUCHTE ORTE", "LUGARES VISITADOS", "LOCAIS VISITADOS", "LUOGHI VISITATI"],
  ["MISES À TERRE · MORTS", "DOWNED · DEATHS", "AUSSER GEFECHT · TODE", "INCAPACITADO · MUERTES", "INCAPACITADO · MORTES", "A TERRA · MORTI"],
  ["DÉROULÉ", "TIMELINE", "VERLAUF", "CRONOLOGÍA", "LINHA DO TEMPO", "CRONOLOGIA"],
  ["VAISSEAUX UTILISÉS", "SHIPS USED", "GENUTZTE SCHIFFE", "NAVES USADAS", "NAVES USADAS", "NAVI USATE"],
  ["LIEUX", "PLACES", "ORTE", "LUGARES", "LOCAIS", "LUOGHI"],
  ["Début de session", "Session start", "Sitzungsbeginn", "Inicio de sesión", "Início da sessão", "Inizio sessione"],
  ["Vaisseau", "Ship", "Schiff", "Nave", "Nave", "Nave"],
  ["Arrivée", "Arrival", "Ankunft", "Llegada", "Chegada", "Arrivo"],
  ["Contrat suivi", "Tracked contract", "Verfolgter Auftrag", "Contrato seguido", "Contrato seguido", "Contratto seguito"],
  ["Solde", "Balance", "Kontostand", "Saldo", "Saldo", "Saldo"],
  ["Mise à terre", "Downed", "Außer Gefecht", "Incapacitado", "Incapacitado", "A terra"],
  ["Mort", "Death", "Tod", "Muerte", "Morte", "Morte"]
]
const TRADUCTIONS = {}
COLONNES.forEach((code, i) => { TRADUCTIONS[code] = Object.fromEntries(TEXTES.map(t => [t[0], t[i + 1]])) })

// Au premier lancement : la langue de Windows si elle est proposée, sinon l'anglais
const systeme = navigator.language.slice(0, 2)
let langue = LANGUES[systeme] ? systeme : 'en'
try { if (LANGUES[localStorage.getItem('langue')]) langue = localStorage.getItem('langue') } catch {}

function tr (texte, valeurs = {}) {
  const traduit = TRADUCTIONS[langue]?.[texte] ?? texte
  return traduit.replace(/\{(\w+)\}/g, (tout, cle) => valeurs[cle] ?? tout)
}
// Messages composés par l'application : « début connu » suivi d'un détail
const DEBUTS = ['Refusé par le jeu : ', 'Touche non gérée : ', 'touche ']
function trMessage (message) {
  const debut = DEBUTS.find(d => String(message).startsWith(d))
  return debut ? tr(debut) + message.slice(debut.length) : tr(message)
}

// Disposition du clavier à l'écran selon la langue
function rangeesClavier () {
  if (langue === 'fr') return ['azertyuiop', 'qsdfghjklm', 'wxcvbn']
  if (langue === 'de') return ['qwertzuiop', 'asdfghjkl', 'yxcvbnm']
  return ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']
}
// Pour chercher « equiper » et trouver « Équiper »
const sansAccent = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

const aRetraduire = []
// Exécute la fonction tout de suite, puis à chaque changement de langue
function auLangue (fonction) {
  aRetraduire.push(fonction)
  fonction()
}
function changerLangue (voulue) {
  langue = voulue
  try { localStorage.setItem('langue', voulue) } catch {}
  document.documentElement.lang = voulue
  aRetraduire.forEach(f => f())
}
document.documentElement.lang = langue
