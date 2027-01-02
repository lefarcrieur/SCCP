# SCCP – Star Citizen Control Panel

[Français](#français) · [English](#english)

## Français

Panneau de commandes gratuit pour Star Citizen : une application pour écran tactile (Corsair Xeneon Edge ou fenêtre) et un plugin Elgato Stream Deck.

**Projet non officiel et indépendant, ni approuvé ni soutenu par Roberts Space Industries (RSI) ou Cloud Imperium Games.**

### Ce que fait SCCP
- envoie au jeu les commandes que vous touchez ou sur lesquelles vous appuyez ;
- propose, en option, des boutons pour des commandes console (affichage des infos, performances, joysticks) ;
- affiche l'état de votre personnage, de votre vaisseau et les fonctions actives ;
- règle l'énergie (armes, boucliers, propulseurs, alimentation, refroidissement) avec des boutons − et + ;
- donne une couleur à chaque famille de commandes et les classe par familles et sous-catégories dans les réglages ;
- sur le Stream Deck, affiche aussi le lieu, l'environnement, les instruments de vol, le saut quantique et les alertes, avec de brèves animations ;
- tient un journal de bord sur votre PC (application) ;
- signale quand une nouvelle version est disponible (application) ;
- affiche ses propres noms de commandes dans la langue du jeu, et reprend vos raccourcis clavier.

### Aperçu

Images avec des données simulées. Voir aussi le **mode d'emploi** ([en ligne](docs/MODE-EMPLOI.md) ou [PDF](docs/MODE-EMPLOI.pdf)).

![Page On foot](docs/images/sccp-a-pied.png)

![Page Flight](docs/images/sccp-vol.png)

![Réglages](docs/images/sccp-reglages.png)

![Profil Stream Deck](docs/images/stream-deck.png)

### Limites
- dépend de l'interface de télémétrie de Star Citizen, qui peut changer à chaque mise à jour du jeu ;
- les commandes au clavier demandent que le jeu soit la fenêtre active ;
- Windows uniquement ;
- c'est à vous de paramétrer les boutons et les seuils, et de les vérifier en jeu.

### À venir
- **Changement de page automatique sur le Stream Deck** selon la situation (à pied, vol, scan, minage, recyclage).
- **Fonction de groupe** : voir la santé à pied, les boucliers et la coque de ses amis, sur invitation et avec l'accord de chacun. Elle ne sera développée que si RSI l'autorise.
- **Autres évolutions du plugin Stream Deck**, dans de futures mises à jour.

Ces fonctions ne sont pas encore disponibles et aucune date n'est prévue.

### Installation
**[⬇ Télécharger SCCP](https://github.com/lefarcrieur/SCCP/releases/latest)**

Voir le [guide d'installation](docs/GUIDE-INSTALLATION.md).

Des **packs d'icônes** Stream Deck (français et anglais) sont proposés en option : ils s'installent avec SCCP ou depuis la page de téléchargement.

### Vos données
SCCP lit les fichiers du jeu sans les modifier. La télémétrie, les réglages et le journal de bord restent sur votre PC. Aucune donnée n'est envoyée sur Internet. Au démarrage, SCCP demande seulement à GitHub le numéro de la dernière version (GitHub voit alors votre adresse IP) ; vous pouvez désactiver cette vérification dans Réglages → À propos.

### Aide et questions sur les données
Ouvrez un message dans l'onglet **Issues** de ce dépôt GitHub.
Les messages y sont **publics** : n'y mettez jamais votre phrase secrète de télémétrie, le fichier `attributes.xml` ni d'informations personnelles.

## English

Free control panel for Star Citizen: an application for a touch screen (Corsair Xeneon Edge or a window) and an Elgato Stream Deck plugin.

**Unofficial, independent project, neither endorsed nor supported by Roberts Space Industries (RSI) or Cloud Imperium Games.**

### What SCCP does
- sends the game the commands you tap or press;
- offers optional buttons for console commands (info display, performance, joysticks);
- shows the state of your character, your ship and active functions;
- adjusts power (weapons, shields, thrusters, power supply, coolers) with − and + buttons;
- gives each command family its own colour and sorts commands by family and subcategory in the settings;
- on the Stream Deck, also shows location, environment, flight instruments, quantum travel and alerts, with short animations;
- keeps a logbook on your PC (application);
- tells you when a new version is available (application);
- shows its own command names in the game's language, and uses your key bindings.

### Preview

Images use simulated data. See also the **user guide** ([online](docs/MODE-EMPLOI.md#english) or [PDF](docs/MODE-EMPLOI.pdf)).

![On foot page](docs/images/sccp-a-pied.png)

![Flight page](docs/images/sccp-vol.png)

![Settings](docs/images/sccp-reglages.png)

![Stream Deck profile](docs/images/stream-deck.png)

### Limits
- relies on Star Citizen's telemetry interface, which may change with any game update;
- keyboard commands need the game to be the active window;
- Windows only;
- setting up buttons and thresholds, and checking them in game, is up to you.

### Coming later
- **Automatic page switching on the Stream Deck** depending on the situation (on foot, flight, scan, mining, salvage).
- **Group feature**: see your friends' health on foot, shields and hull, by invitation and with everyone's consent. It will only be built if RSI allows it.
- **Other Stream Deck plugin improvements**, in future updates.

These features are not available yet and no date is planned.

### Installation
**[⬇ Download SCCP](https://github.com/lefarcrieur/SCCP/releases/latest)**

See the [installation guide](docs/GUIDE-INSTALLATION.md#english).

Optional Stream Deck **icon packs** (English and French) are available: install them with SCCP or from the download page.

### Your data
SCCP reads game files without modifying them. Telemetry, settings and logbook stay on your PC. No data is sent over the Internet. At startup, SCCP only asks GitHub for the latest version number (GitHub then sees your IP address); you can turn this check off in Settings → About.

### Support and privacy contact
Open an issue in the **Issues** tab of this GitHub repository.
Issues are **public**: never post your telemetry passphrase, the `attributes.xml` file or personal information.

## Crédits et licences / Credits and licences
- Code de SCCP / SCCP code: MIT (`LICENSE`). Détails des éléments tiers / third-party details: `THIRD-PARTY-NOTICES.md`.
- Schémas de télémétrie / telemetry schemas: RSI, *Star Citizen Developer Terms and Licence* (`commun/proto/LICENSE`).
- Une partie des correspondances des voyants vient de / part of the status light mapping comes from SC-Xeneon (github.com/brocosoup/sc-xeneon), MIT, Copyright (c) 2026 brocosoup.
- Police / font: Rajdhani (`appli/polices/LICENSE`).
