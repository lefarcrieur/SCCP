# SCCP – Mode d’emploi / User guide

[Français](#français) · [English](#english)

Projet non officiel et indépendant, ni approuvé ni soutenu par Roberts Space Industries ou Cloud Imperium Games.
Les captures montrent des données simulées. / Screenshots show simulated data.

## Français

### 1. Avant de commencer

- Installez SCCP et activez la télémétrie : voir le [guide d’installation](GUIDE-INSTALLATION.md).
- SCCP lit lui-même la phrase secrète dans les réglages du jeu. **Ne la communiquez à personne.**
- Certaines commandes passent par le clavier. Le jeu doit alors être la fenêtre active ; la touche utilisée est écrite sous le bouton. « non assigné » signifie qu’aucune touche n’est réglée dans le jeu pour cette commande.
- En haut à gauche, **● CONNECTÉ** indique que SCCP reçoit les données du jeu.

### 2. L’écran de SCCP

![Page À pied](images/sccp-a-pied.png)

**Les onglets** (à gauche) : On foot (à pied), Flight (vol), Scan, Mining (minage), Salvage (récupération). Un onglet Other apparaît si un bouton n’entre dans aucun d’eux.

- **AUTO** : SCCP suit la situation en jeu et change d’onglet tout seul.
- **MANUEL** : vous avez touché un autre onglet. Touchez l’onglet marqué MANUEL pour revenir en automatique.

**Au centre** : à pied, votre personnage avec santé, oxygène, faim, soif, rythme cardiaque et température. En vol, le vaisseau avec l’état de chaque face de bouclier, la vitesse et les leurres.

![Page Vol](images/sccp-vol.png)

**Le panneau de droite** :

- à pied : lieu, zone d’armistice, atmosphère, pression, gravité, radiation, juridiction, ivresse, portefeuille et CrimeStat ;
- en vaisseau : coque, carburants, boost, force G, altitude, hauteur sol, vitesse verticale, cap, voyage quantique et voyants d’alerte.

**Le bandeau du haut** montre le contrat suivi. Le bouton **JOURNAL** ouvre le journal de bord.

**Les alertes** : quand une valeur passe sous un seuil, un bandeau jaune ou orange s’affiche. En rouge, le bandeau et le cadre de l’écran clignotent. Touchez le bandeau pour masquer l’alerte ; elle revient si la situation s’aggrave.

**Le journal de bord** garde vos 30 dernières sessions : durée, variation du solde, contrats suivis, lieux, vaisseaux, mises à terre et morts. Il reste sur votre PC. Une pause de plus de 30 minutes commence une nouvelle session. Vous pouvez mettre l’enregistrement en pause, ou **EFFACER** (deux appuis).

### 3. Les boutons

**Une couleur par famille.** La couleur dit à quoi sert le bouton : vol (turquoise), navigation (indigo), combat (rouge), défense (vert), métiers (violet), accès et sièges (orange), communication (bleu gris), interface (gris), personnage (beige). Énergie : armes en rouge, boucliers en bleu, le reste en jaune.

**Bouton rempli** : la fonction est active dans le jeu.

**Commandes sensibles** (bordure double : éjection, sortie d’urgence…) : maintenez 1,5 seconde jusqu’à ce que le bouton devienne rouge, puis relâchez.

**Énergie : boutons − et +**

| Geste | Effet |
|---|---|
| Appui au centre | Allume ou éteint le système |
| Appui bref sur − ou + | Un cran en moins ou en plus |
| Appui long sur − ou + | Minimum (MIN) ou maximum (MAX) |

Le bouton Refroidissement n’a pas de marche-arrêt : seuls − et + agissent. Le jeu ne lui donne pas de touche par défaut : réglez-en une dans les options du jeu.

**Commandes console** (facultatives) : affichage des infos (`r_DisplayInfo` 0 à 4), QR code de session, graphique de performance et ordre des joysticks. Elles sont masquées au départ : activez-les dans **Réglages → Boutons**, famille Interface, sous-catégorie Console. SCCP ouvre la console du jeu, écrit la commande, la valide et referme. La console doit rester sur sa touche d’origine (à gauche du 1, soit ² sur un clavier français).

Le bouton **Joysticks** demande deux numéros différents, de 1 à 8, puis envoie `pp_ResortDevices`. **Il n’a pas été testé en jeu** : il peut modifier l’attribution de vos contrôleurs, notez-la avant de l’essayer.

**Emotes** : sur la page On foot, le bouton EMOTES ouvre la liste, classée par catégories.

Seuls les échecs sont signalés : si une commande ne part pas, un message indique pourquoi.

### 4. Organiser les boutons : MODIFIER

1. Touchez **MODIFIER** (à gauche).
2. Pour **déplacer** un bouton : touchez-le, puis touchez sa destination.
3. Pour **ajouter** : touchez un **+**, puis choisissez la commande par famille ou avec la recherche.
4. Pour **remplacer** ou **retirer** : touchez le bouton, puis REMPLACER ou RETIRER.
5. Touchez **TERMINER**.

Chaque onglet a 23 emplacements. Un bouton retiré de partout est masqué dans les réglages.

### 5. Les réglages

Touchez **RÉGLAGES**, puis choisissez une page à gauche. **← RETOUR** revient à l’écran principal.

**Boutons** – choisir les boutons affichés.

![Réglages des boutons](images/sccp-reglages.png)

- À gauche, les familles ; en haut, les sous-catégories.
- Touchez une carte pour afficher ou masquer le bouton.
- **Rechercher…** ouvre un clavier ; **Affichés seulement** filtre la liste.
- Dans la famille Emotes, vous pouvez retirer le bouton EMOTES de la page On foot.

**Couleurs** – la couleur de l’interface : cinq palettes (Acier, Ambre, Glacier, Écarlate, Violet) ou votre propre couleur, au doigt ou par son code hexadécimal, puis **APPLIQUER**. Les couleurs des boutons ne changent pas.

**Affichage** – choisir l’écran (s’il y en a plusieurs) et le mode **Plein écran** ou **Fenêtre**. SCCP redémarre pour appliquer le changement.

**Langue** – français, anglais, allemand, espagnol, portugais (Brésil) ou italien, sans redémarrage. Les noms des commandes sont ceux de SCCP, dans la langue du jeu.

**Alertes** – activer ou couper toutes les alertes, ou chacune séparément, et régler les seuils par pas de 5 %. Seuils d’origine :

| Valeur | Jaune | Orange | Rouge |
|---|---|---|---|
| Santé, oxygène, faim, soif | 50 % | 25 % | 10 % |
| Carburants | – | 25 % | 10 % |
| Coque et boucliers | – | moins de 70 % | moins de 30 % |

S’y ajoutent les alertes majeures du vaisseau et les contrats à moins de 5 minutes. **Valeurs par défaut** remet tout comme au départ.

**Stream Deck** – installer ou mettre à jour le plugin, et installer les packs d’icônes (français ou anglais).

**À propos** – le projet, vos données et les mises à jour. Au démarrage, SCCP demande à GitHub le numéro de la dernière version, sans rien envoyer d’autre (GitHub voit votre adresse IP). S’il en existe une plus récente, une pastille orange apparaît sur **RÉGLAGES** et un bouton **TÉLÉCHARGER** ouvre la page de téléchargement ; l’installation reste manuelle. Décochez **Vérifier au démarrage** pour désactiver cette vérification.

### 6. Le Stream Deck

![Exemple de profil Stream Deck](images/stream-deck.png)

Le plugin fonctionne même quand SCCP est fermé.

1. Dans le logiciel Stream Deck, glissez une touche **Commande** ou **Information** de la catégorie SCCP.
2. Dans le panneau sous les touches, choisissez la commande ou l’information.

- **Commande** : la touche se remplit quand la fonction est active. Une onde la traverse à l’appui ou quand son état change en jeu. Pour les commandes sensibles, maintenez jusqu’au rouge, puis relâchez.
- **Information** : jauges (boucliers et chaque face, coque, carburants, santé, oxygène, faim, soif, boost), personnage (température corporelle, cœur, ivresse, portefeuille, CrimeStat), lieu, environnement, vol (dont force G, leurres et brouillage), vaisseau, saut quantique (préparation, calibrage, destination, distance), contrat suivi et alertes. Un bref éclat signale un changement de lieu, de saut ou d’alerte. Les seuils d’alerte sont ceux réglés dans SCCP.
- La langue des touches Information se choisit dans leur panneau.
- Pour la touche console **Joysticks**, les deux numéros se choisissent dans le panneau.
- Le plugin n’a pas de boutons − et + : il propose des touches séparées pour diminuer, augmenter, minimum et maximum.
- Le changement de page automatique n’est pas encore disponible.

**Pack d’icônes** (facultatif) : installez-le depuis SCCP (**Réglages → Stream Deck → Icônes en français** ou **en anglais**), ou prenez `SCCP-FR.streamDeckIconPack` ou `SCCP-EN.streamDeckIconPack` sur la page de téléchargement et double-cliquez dessus. Il contient des images pour vos touches **Dossier**, **Page** ou raccourci (pages, réglages, vue, commandes, informations). Ne les posez pas sur les touches **Commande** et **Information** de SCCP : l’image choisie masquerait leur affichage en direct.

### 7. En cas de problème

| Message ou symptôme | À faire |
|---|---|
| HORS LIGNE | Lancez le jeu et vérifiez **Game Telemetry**. |
| Phrase secrète introuvable | Activez la télémétrie, et indiquez le dossier du jeu à SCCP. |
| Phrase secrète refusée | Si vous l’avez régénérée, relancez le jeu puis SCCP. |
| Les boutons n’agissent pas | Vérifiez **Game Telemetry Actions**. |
| Une commande au clavier ne passe pas | Le jeu doit être la fenêtre active, et la commande doit avoir une touche. |
| Un comportement étrange après une mise à jour du jeu | L’interface de télémétrie a pu changer : signalez-le. |

Pour signaler un problème, ouvrez un message dans l’onglet **Issues** du dépôt GitHub. Les messages sont publics : n’y mettez ni phrase secrète, ni fichier `attributes.xml`, ni information personnelle.

## English

### 1. Before you start

- Install SCCP and turn telemetry on: see the [installation guide](GUIDE-INSTALLATION.md#english).
- SCCP reads the passphrase from the game settings by itself. **Do not share it.**
- Some commands are sent through the keyboard. The game must then be the active window; the key used is written under the button. “unassigned” means no key is set in the game for that command.
- Top left, **● CONNECTED** means SCCP is receiving game data.

### 2. The SCCP screen

The screenshots show the French interface.

![On foot page](images/sccp-a-pied.png)

**Tabs** (left): On foot, Flight, Scan, Mining, Salvage. An Other tab appears if a button fits none of them.

- **AUTO**: SCCP follows the situation in game and switches tabs by itself.
- **MANUAL**: you tapped another tab. Tap the tab marked MANUAL to go back to automatic.

**Centre**: on foot, your character with health, oxygen, hunger, thirst, heart rate and temperature. In flight, the ship with each shield face, speed and countermeasures.

![Flight page](images/sccp-vol.png)

**Right panel**:

- on foot: location, armistice zone, atmosphere, pressure, gravity, radiation, jurisdiction, intoxication, wallet and CrimeStat;
- in a ship: hull, fuels, boost, G-force, altitude, height above ground, vertical speed, heading, quantum travel and warning lights.

**The top banner** shows the tracked contract. The **LOGBOOK** button opens the logbook.

**Alerts**: when a value drops below a threshold, a yellow or orange banner appears. In red, the banner and the screen frame blink. Tap the banner to hide the alert; it comes back if things get worse.

**The logbook** keeps your last 30 sessions: duration, balance change, tracked contracts, locations, ships, times downed and deaths. It stays on your PC. A break of more than 30 minutes starts a new session. You can pause recording, or **CLEAR** (two taps).

### 3. Buttons

**One colour per family.** The colour tells what a button is for: flight (turquoise), navigation (indigo), combat (red), defence (green), professions (purple), doors and seats (orange), comms (blue grey), interface (grey), character (beige). Power: weapons in red, shields in blue, the rest in yellow.

**Filled button**: the function is active in game.

**Sensitive commands** (double border: eject, emergency exit…): hold for 1.5 seconds until the button turns red, then release.

**Power: − and + buttons**

| Gesture | Effect |
|---|---|
| Tap the centre | Turns the system on or off |
| Short tap on − or + | One step down or up |
| Long press on − or + | Minimum (MIN) or maximum (MAX) |

The Cooler button has no on/off: only − and + act. The game gives it no default key: set one in the game options.

**Console commands** (optional): info display (`r_DisplayInfo` 0 to 4), session QR code, performance graph and joystick order. They are hidden at first: turn them on in **Settings → Buttons**, Interface family, Console subcategory. SCCP opens the game console, types the command, confirms it and closes it. The console must stay on its default key (left of 1).

The **Joysticks** button asks for two different numbers, 1 to 8, then sends `pp_ResortDevices`. **It has not been tested in game**: it can change how your controllers are assigned, so note your setup before trying it.

**Emotes**: on the On foot page, the EMOTES button opens the list, sorted by category.

Only failures are reported: if a command cannot be sent, a message says why.

### 4. Arranging buttons: EDIT

1. Tap **EDIT** (left).
2. To **move** a button: tap it, then tap its destination.
3. To **add**: tap a **+**, then pick the command by family or with the search.
4. To **replace** or **remove**: tap the button, then REPLACE or REMOVE.
5. Tap **DONE**.

Each tab has 23 slots. A button removed from everywhere is hidden in the settings.

### 5. Settings

Tap **SETTINGS**, then pick a page on the left. **← BACK** returns to the main screen.

**Buttons** – choose which buttons are shown.

![Button settings](images/sccp-reglages.png)

- Families on the left, subcategories at the top.
- Tap a card to show or hide the button.
- **Search…** opens a keyboard; **Shown only** filters the list.
- In the Emotes family, you can remove the EMOTES button from the On foot page.

**Colours** – the interface colour: five palettes (Steel, Amber, Glacier, Scarlet, Purple) or your own colour, by touch or hexadecimal code, then **APPLY**. Button colours do not change.

**Display** – choose the screen (if there are several) and **Full screen** or **Window**. SCCP restarts to apply the change.

**Language** – French, English, German, Spanish, Portuguese (Brazil) or Italian, without restarting. Command names are SCCP's own, in the game's language.

**Alerts** – turn all alerts, or each one, on or off, and set thresholds in 5% steps. Default thresholds:

| Value | Yellow | Orange | Red |
|---|---|---|---|
| Health, oxygen, hunger, thirst | 50% | 25% | 10% |
| Fuels | – | 25% | 10% |
| Hull and shields | – | below 70% | below 30% |

Major ship warnings and contracts with less than 5 minutes left are also alerted. **Default values** restores everything.

**Stream Deck** – install or update the plugin, and install the icon packs (English or French).

**About** – the project, your data and updates. At startup, SCCP asks GitHub for the latest version number and sends nothing else (GitHub sees your IP address). If a newer one exists, an orange dot appears on **SETTINGS** and a **DOWNLOAD** button opens the download page; installing remains manual. Untick **Check at startup** to turn this check off.

### 6. Stream Deck

![Example Stream Deck profile](images/stream-deck.png)

The plugin works even when SCCP is closed.

1. In the Stream Deck software, drag a **Command** or **Information** key from the SCCP category.
2. In the panel below the keys, choose the command or the information.

- **Command**: the key fills up when the function is active. A wave crosses it when pressed or when its state changes in game. For sensitive commands, hold until red, then release.
- **Information**: gauges (shields and each face, hull, fuels, health, oxygen, hunger, thirst, boost), character (body temperature, heart rate, intoxication, wallet, CrimeStat), location, environment, flight (including G-force, decoys and noise), ship, quantum travel (spool, calibration, destination, distance), tracked contract and alerts. A short flash signals a change of location, jump or alert. Alert thresholds are those set in SCCP.
- The language of Information keys is chosen in their panel.
- For the **Joysticks** console key, both numbers are chosen in the panel.
- The plugin has no − and + buttons: it offers separate keys for decrease, increase, minimum and maximum.
- Automatic page switching is not available yet.

**Icon pack** (optional): install it from SCCP (**Settings → Stream Deck → English icons** or **French icons**), or get `SCCP-EN.streamDeckIconPack` or `SCCP-FR.streamDeckIconPack` from the download page and double-click it. It provides images for your **Folder**, **Page** or shortcut keys (pages, settings, view, commands, information). Do not put them on SCCP **Command** and **Information** keys: a chosen image would hide their live display.

### 7. Troubleshooting

| Message or symptom | What to do |
|---|---|
| Offline | Start the game and check **Game Telemetry**. |
| Passphrase not found | Turn telemetry on, and show SCCP the game folder. |
| Passphrase refused | If you regenerated it, restart the game, then SCCP. |
| Buttons do nothing | Check **Game Telemetry Actions**. |
| A keyboard command does not work | The game must be the active window, and the command must have a key. |
| Odd behaviour after a game update | The telemetry interface may have changed: please report it. |

To report a problem, open an issue in the **Issues** tab of the GitHub repository. Issues are public: never post your passphrase, the `attributes.xml` file or personal information.
