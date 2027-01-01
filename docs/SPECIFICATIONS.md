# SCCP – Spécifications techniques

Projet non officiel et indépendant, ni approuvé ni soutenu par RSI ou Cloud Imperium Games.

## 1. Vue d'ensemble
Deux programmes qui partagent le même moteur (`commun/`) et fonctionnent indépendamment :

| Élément | Technique | Identifiant |
|---|---|---|
| Application SCCP | Electron, Windows | `fr.lefarcrieur.sccp` |
| Plugin Stream Deck | SDK Elgato, Node.js 24, Stream Deck 7.1+ | `fr.lefarcrieur.sccp` (actions `.commande` et `.information`) |

Dépendances : `@grpc/grpc-js`, `@grpc/proto-loader`, `koffi` (appels Windows) ; plugin : `@elgato/streamdeck`, `opentype.js`.

## 2. Liaison avec le jeu
- Service gRPC local `sc.game.telemetry.v1.GameTelemetryService`, `127.0.0.1:2942`.
- Authentification `Bearer` avec `GameTelemetryPassphrase`, lue dans `attributes.xml` (ou la variable `SC_TELEMETRY_PASSPHRASE`). Elle n'est ni affichée ni recopiée par SCCP.
- `TelemetryStream` (données), `TriggerGameAction` (commandes), `ListTriggerableActions` (commandes disponibles).
- Reconnexion automatique toutes les 3 secondes. L'application et le plugin se connectent chacun de leur côté.

## 3. Lecture des fichiers du jeu (lecture seule)
- Dossier du jeu : recherché sur les lecteurs C à Z, ou choisi par le joueur.
- `attributes.xml` : phrase secrète.
- `actionmaps.xml` : raccourcis personnalisés.
- `user.cfg` : langue du jeu (la présence de `global.ini` est vérifiée, son contenu n'est pas lu). Les noms affichés sont ceux de SCCP (FR, DE, ES, PT, IT).

## 4. Commandes
- Si le jeu propose la commande dans l'API, SCCP l'envoie par l'API.
- Sinon, SCCP simule la touche du joueur, seulement si `StarCitizen.exe` est au premier plan. La touche est affichée sur ces boutons.
- Une commande ne part que sur action du joueur. La télémétrie ne déclenche aucune action.
- Appui maintenu de 1,5 s : `v_eject`, `v_emergency_exit`, `v_self_destruct`, `v_jettison_volatile_cargo`.
- Voyants : un bouton à état se remplit de sa couleur quand la fonction est active. Aucun état n'est fourni par le jeu pour la lampe torche et le casque.

## 5. Application
- Plein écran sur le Xeneon Edge (2560 × 720, détecté automatiquement) ou fenêtre ; choix de l'écran.
- La fenêtre reste au premier plan sans prendre le focus ; le curseur revient à sa position après un toucher.
- Onglets (à pied, vol, scan, minage, salvage…) avec changement automatique selon la situation ; disposition modifiable ; liste d'emotes.
- Panneaux d'informations : personnage, lieu et environnement, portefeuille, vaisseau (vitesse, carburants, boucliers, coque, voyage quantique), contrat suivi.
- Alertes visuelles réglables. Par défaut : santé, oxygène, faim, soif à 50 / 25 / 10 % ; carburant à 25 / 10 % ; coque et boucliers sous 70 / 30 %.
- Journal de bord : sessions (durée, solde, contrats, lieux, vaisseaux, mises à terre et morts), 30 sessions de 300 lignes au plus ; nouvelle session après 30 minutes d'interruption ; désactivable et effaçable.
- Interface : français, anglais, allemand, espagnol, portugais du Brésil, italien ; couleur d'accent au choix ; police Rajdhani.

## 6. Plugin Stream Deck
- Touche **Commande** : commande au choix ; noms dans la langue du jeu.
- Touche **Information** : donnée au choix ; langue réglable.
- Seuils d'alerte repris de l'application s'ils existent, sinon valeurs par défaut.

## 7. Données enregistrées (`%APPDATA%\sccp`)
| Fichier | Contenu |
|---|---|
| `config.json` | dossier du jeu |
| `affichage.json` | écran et mode |
| `boutons.json` | boutons activés |
| `alertes.json` | seuils |
| `journal.json` | journal de bord |

La disposition, la langue et les couleurs sont gardées dans les données locales de l'application. Aucune donnée n'est envoyée sur Internet. L'application demande seulement à GitHub, au démarrage, le numéro de la dernière version publiée (désactivable) ; une pastille et la page À propos signalent une version plus récente, sans installation automatique.

## 8. Fabrication
- `npm install`, puis `npm start` pour lancer l'application.
- `npm run installateur` : fabrique le plugin puis l'installateur dans `dist/`. Nécessite l'outil `streamdeck` d'Elgato (Elgato CLI) installé globalement.

| Dossier | Contenu |
|---|---|
| `appli/` | application |
| `commun/` | moteur, listes de commandes, schémas de RSI |
| `plugin/` | plugin Stream Deck |
| `installateur/` | textes et pages de l'installateur |
| `outils/` | génération des listes de commandes, diagnostic |
