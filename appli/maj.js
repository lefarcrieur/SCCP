// Signale qu'une version plus récente est publiée. Seul le numéro est demandé à GitHub : rien n'est envoyé.
const { app, net, shell, ipcMain } = require('electron')

const DERNIERE = 'https://api.github.com/repos/lefarcrieur/SCCP/releases/latest'
const PAGE = 'https://github.com/lefarcrieur/SCCP/releases/latest'
const plusRecente = (a, b) => a.localeCompare(b, 'en', { numeric: true }) > 0

async function verifier () {
  const installee = app.getVersion()
  try {
    const reponse = await net.fetch(DERNIERE, { signal: AbortSignal.timeout(8000),
      headers: { accept: 'application/vnd.github+json' } })
    if (!reponse.ok) throw new Error(reponse.status)
    const publiee = String((await reponse.json()).tag_name).replace(/^v/, '')
    // Un numéro d'une forme inattendue n'est pas affiché
    if (!/^\d+\.\d+\.\d+$/.test(publiee)) throw new Error('numéro')
    return { installee, publiee, nouvelle: plusRecente(publiee, installee) }
  } catch {
    return { installee, erreur: true }
  }
}

module.exports = fenetre => {
  ipcMain.handle('maj-verifier', verifier)
  ipcMain.handle('maj-telecharger', () => {
    // SCCP laisse passer le navigateur devant lui
    const win = fenetre()
    win.setAlwaysOnTop(false)
    setTimeout(() => { if (!win.isDestroyed()) win.setAlwaysOnTop(true, 'screen-saver') }, 60000)
    return shell.openExternal(PAGE)
  })
}
