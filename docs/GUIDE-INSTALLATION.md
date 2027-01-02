# Guide d'installation de SCCP

[Français](#français) · [English](#english)

## Français

### Ce qu'il faut
- Windows 10 ou 11 (64 bits) ;
- Star Citizen avec l'option de télémétrie ;
- pour le plugin : un Stream Deck et le logiciel Stream Deck 7.1 ou plus récent.

### 1. Activer la télémétrie dans le jeu
1. Ouvrez **Options**, puis l'onglet **Comms, FOIP, VR & Head Tracking**.
2. Mettez **Game Telemetry** sur **Yes**.
3. Mettez **Game Telemetry Actions** sur **Yes** pour que les boutons puissent agir.

SCCP lit lui-même la phrase secrète dans les réglages du jeu : vous n'avez rien à recopier. Ne la communiquez à personne.

### 2. Installer SCCP
1. Lancez `SCCP Setup`. L'installateur n'est pas signé : Windows peut afficher un avertissement.
2. Lisez l'avertissement et acceptez-le, puis choisissez le dossier.
3. Sur la dernière fenêtre, cochez **Installer aussi le plugin Stream Deck et les icônes** si vous le voulez, puis cliquez sur **Terminer**.
4. Si vous avez coché la case, confirmez dans le logiciel Stream Deck. Le pack d'icônes s'installe en français sur un Windows français, sinon en anglais.

Si SCCP ne trouve pas le jeu, choisissez le dossier `StarCitizen` ou `LIVE` quand il le demande.

### 3. Installer le plugin plus tard, ou seul
- Dans SCCP : **Réglages → Stream Deck → Installer le plugin**.
- Sans SCCP : double-cliquez sur `fr.lefarcrieur.sccp.streamDeckPlugin`, puis sur le pack d'icônes voulu (le plugin seul ne les contient pas).
- Packs d'icônes, même si le plugin est déjà installé : **Réglages → Stream Deck → Icônes en français** ou **en anglais**.

### 4. Premiers réglages
- **SCCP** : choisissez les boutons dans **Réglages → Boutons**, placez-les avec **MODIFIER**, réglez l'écran, la langue, les couleurs et les alertes.
- **Stream Deck** : glissez une touche **Commande** ou **Information** depuis la catégorie SCCP, puis choisissez ce qu'elle fait ou affiche.

Vérifiez en jeu que chaque bouton fait ce que vous attendez. Les commandes sensibles (éjection, sortie d'urgence, autodestruction, largage de la cargaison instable) demandent un appui maintenu de 1,5 seconde.

### En cas de problème
| Message ou symptôme | À faire |
|---|---|
| HORS LIGNE | Lancez le jeu et vérifiez **Game Telemetry**. |
| Phrase secrète introuvable | Activez la télémétrie, et indiquez le dossier du jeu à SCCP. |
| Phrase secrète refusée | Si vous l'avez régénérée, relancez le jeu puis SCCP. |
| Les boutons n'agissent pas | Vérifiez **Game Telemetry Actions**. |
| Une commande au clavier ne passe pas | Le jeu doit être la fenêtre active. |

### Désinstaller
- SCCP : Paramètres Windows → Applications.
- Plugin : dans le logiciel Stream Deck.
- Vos réglages et le journal restent dans `%APPDATA%\sccp` ; supprimez ce dossier pour tout effacer.

## English

### Requirements
- Windows 10 or 11 (64-bit);
- Star Citizen with the telemetry option;
- for the plugin: a Stream Deck and the Stream Deck software 7.1 or later.

### 1. Turn on telemetry in the game
1. Open **Options**, then the **Comms, FOIP, VR & Head Tracking** tab.
2. Set **Game Telemetry** to **Yes**.
3. Set **Game Telemetry Actions** to **Yes** so that buttons can act.

SCCP reads the passphrase from the game settings by itself: you do not need to copy it. Do not share it.

### 2. Install SCCP
1. Run `SCCP Setup`. The installer is not signed: Windows may show a warning.
2. Read and accept the notice, then choose the folder.
3. On the last window, tick **Also install the Stream Deck plugin and icons** if you want it, then click **Finish**.
4. If you ticked the box, confirm in the Stream Deck software. The icon pack is installed in French on a French Windows, otherwise in English.

If SCCP cannot find the game, choose the `StarCitizen` or `LIVE` folder when asked.

### 3. Install the plugin later, or on its own
- In SCCP: **Settings → Stream Deck → Install the plugin**.
- Without SCCP: double-click `fr.lefarcrieur.sccp.streamDeckPlugin`, then the icon pack you want (the plugin alone does not include them).
- Icon packs, even if the plugin is already installed: **Settings → Stream Deck → English icons** or **French icons**.

### 4. First setup
- **SCCP**: pick the buttons in **Settings → Buttons**, place them with **EDIT**, set the screen, language, colours and alerts.
- **Stream Deck**: drag a **Command** or **Information** key from the SCCP category, then choose what it does or shows.

Check in game that each button does what you expect. Sensitive commands (eject, emergency exit, self-destruct, unstable cargo jettison) need a 1.5 second hold.

### Troubleshooting
| Message or symptom | What to do |
|---|---|
| Offline | Start the game and check **Game Telemetry**. |
| Passphrase not found | Turn telemetry on, and show SCCP the game folder. |
| Passphrase refused | If you regenerated it, restart the game, then SCCP. |
| Buttons do nothing | Check **Game Telemetry Actions**. |
| A keyboard command does not work | The game must be the active window. |

### Uninstall
- SCCP: Windows Settings → Apps.
- Plugin: in the Stream Deck software.
- Your settings and logbook remain in `%APPDATA%\sccp`; delete that folder to erase everything.
