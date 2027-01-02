const affichage = require('./affichage')
const clavier = require('../commun/clavier')
const { dialog } = require('electron')
const installation = require('../commun/installation')

async function demanderDossier () {
  while (!installation.trouverReglages()) {
    const choix = await dialog.showOpenDialog({
      title: 'Choisis le dossier StarCitizen (ou LIVE)',
      properties: ['openDirectory']
    })
    if (choix.canceled) return
    if (!installation.enregistrerDossier(choix.filePaths[0])) {
      await dialog.showMessageBox({ message: 'Réglages du jeu introuvables dans ce dossier.' })
    }
  }
}

const telemetrie = require('../commun/telemetrie')
const { app, BrowserWindow, screen, ipcMain, shell } = require('electron')
const path = require('path')
const koffi = require('koffi')

const user32 = koffi.load('user32.dll')
koffi.struct('POINT', { x: 'int32', y: 'int32' })
const GetCursorPos = user32.func('bool __stdcall GetCursorPos(_Out_ POINT *p)')
const SetCursorPos = user32.func('bool __stdcall SetCursorPos(int x, int y)')

if (!app.requestSingleInstanceLock()) app.exit()
app.whenReady().then(() => {
    const options = affichage.options(screen)

  const win = new BrowserWindow({
    thickFrame: false,
    ...options,
    focusable: false,
    icon: path.join(__dirname, 'icone.ico'),
    alwaysOnTop: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js') }
  })
  win.loadFile(path.join(__dirname, 'index.html'), { query: { ecrans: JSON.stringify(affichage.liste(screen)) } })
  win.setSkipTaskbar(false)
  win.setAlwaysOnTop(true, 'screen-saver')
  win.once('ready-to-show', () => win.moveTop())
    demanderDossier()

     win.webContents.once('did-finish-load', () => {
    const envoyer = (canal, valeur) => {
      if (!win.isDestroyed()) win.webContents.send(canal, valeur)
    }
        telemetrie.demarrer(t => envoyer('etat', t), o => envoyer('onglet', o), v => envoyer('voyants', v), d => envoyer('donnees', d))
  })

  // Retient la dernière position de la souris hors de la fenêtre SCCP
  let derniere = null
  const suivi = setInterval(() => {
    const p = {}
    if (!GetCursorPos(p)) return
    const r = screen.dipToScreenRect(win, win.getBounds())
    const dedans = p.x >= r.x && p.x < r.x + r.width &&
                   p.y >= r.y && p.y < r.y + r.height
    if (!dedans) derniere = p
  }, 50)
  win.on('closed', () => clearInterval(suivi))

  const lire = () => require('./catalogue').catalogue().filter(b => b.actif)
  ipcMain.handle('boutons', async () => {
    const api = await telemetrie.listerActions()
    return lire().map(b => {
      if (b.console || api?.has(b.action)) return b
      if (b.touche !== undefined) return { ...b, combinaison: clavier.lireTouche(b.action, b.touche) }
      return { ...b, absent: !!api }
    })
  })
  ipcMain.handle('action', async (_, action, choix) => {
    // − et + d'un bouton d'énergie : permis quand ce bouton est actif
    const parent = require('../commun/familles').porteur(action)
    const bouton = lire().find(b => b.action === action) ||
      require('./catalogue').catalogue(true).find(b => b.action === action &&
        (action.startsWith('emote_') || lire().some(p => p.action === parent)))
    if (!bouton) return 'Bouton inactif'
    // Le texte envoyé vient toujours de console.json ; la fenêtre ne choisit que les deux numéros
    if (bouton.console) return clavier.executerConsole(bouton.console, choix?.a, choix?.b)
    const api = await telemetrie.listerActions()
    if (bouton.touche !== undefined && !api?.has(action)) {
      return clavier.taper(action, bouton.touche, bouton.maintien, bouton.double)
    }
    return telemetrie.declencher(action)
  })

  ipcMain.on('affichage', (_, quoi) => {
    affichage.changer(quoi, screen)
    app.relaunch({ args: process.argv.slice(1).filter(a => a !== '--fenetre') })
    app.exit()
  })

  require('./catalogue').brancher(ipcMain)
  require('./maj')(() => win)
  // Ouvre le fichier du plugin : le logiciel Stream Deck se charge de l'installation
  const packIcones = (langue = app.getLocale().startsWith('fr') ? 'FR' : 'EN') => {
    return path.join(app.isPackaged ? process.resourcesPath : path.join(__dirname, '..'), 'icones', 'SCCP-' + langue + '.streamDeckIconPack')
  }
  // Le pack d'icônes seul, même quand le plugin est déjà installé
  ipcMain.handle('installer-icones', async (e, choix) => {
    const pack = packIcones(choix === 'FR' ? 'FR' : 'EN')
    if (!require('fs').existsSync(pack)) return 'absent'
    win.setAlwaysOnTop(false)
    setTimeout(() => { if (!win.isDestroyed()) win.setAlwaysOnTop(true, 'screen-saver') }, 60000)
    return await shell.openPath(pack) ? 'echec' : 'ok'
  })
  ipcMain.handle('installer-plugin', async () => {
    const dossier = app.isPackaged ? process.resourcesPath : path.join(__dirname, '..', 'dist')
    const fichier = path.join(dossier, 'plugin', 'fr.lefarcrieur.sccp.streamDeckPlugin')
    if (!require('fs').existsSync(fichier)) return 'absent'
    // SCCP laisse passer la fenêtre de confirmation de Stream Deck devant lui pendant une minute
    win.setAlwaysOnTop(false)
    setTimeout(() => { if (!win.isDestroyed()) win.setAlwaysOnTop(true, 'screen-saver') }, 60000)
    if (await shell.openPath(fichier)) return 'echec'
    // Puis le pack d'icônes, dans la langue de Windows (français, sinon anglais)
    const pack = packIcones()
    if (require('fs').existsSync(pack)) setTimeout(() => shell.openPath(pack), 4000)
    return 'ok'
  })
  // Plugin absent, à jour ou plus ancien que celui fourni avec SCCP (lecture seule)
  ipcMain.handle('etat-plugin', () => {
    const fs = require('fs')
    const lire = f => { try { return fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '').trim() } catch { return '' } }
    const manifeste = lire(path.join(app.getPath('appData'), 'Elgato', 'StreamDeck', 'Plugins', 'fr.lefarcrieur.sccp.sdPlugin', 'manifest.json'))
    let installee = ''
    try { installee = JSON.parse(manifeste).Version || '' } catch {}
    if (!installee) return 'absent'
    const dossier = app.isPackaged ? process.resourcesPath : path.join(__dirname, '..', 'dist')
    const fournie = lire(path.join(dossier, 'plugin', 'version.txt'))
    return fournie.localeCompare(installee, 'en', { numeric: true }) > 0 ? 'ancien' : 'installe'
  })
  ipcMain.on('rendre-curseur', () => {
    setTimeout(() => {
      if (derniere) SetCursorPos(derniere.x, derniere.y)
    }, 50)
  })
})