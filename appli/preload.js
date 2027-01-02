const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('sccp', {
  rendreCurseur: () => ipcRenderer.send('rendre-curseur'),
    affichage: quoi => ipcRenderer.send('affichage', quoi),
      catalogue: () => ipcRenderer.invoke('catalogue'),
      basculer: action => ipcRenderer.invoke('basculer', action),
  surEtat: fonction => ipcRenderer.on('etat', (_, texte) => fonction(texte)),
  surOnglet: fonction => ipcRenderer.on('onglet', (_, nom) => fonction(nom)),
    surVoyants: fonction => ipcRenderer.on('voyants', (_, liste) => fonction(liste)),
  journalLire: () => ipcRenderer.invoke('journal-lire'),
  journalEcrire: journal => ipcRenderer.invoke('journal-ecrire', journal),
  nomsJeu: () => ipcRenderer.invoke('noms-jeu'),
  textesJeu: () => ipcRenderer.invoke('textes-jeu'),
  garderAlertes: reglages => ipcRenderer.invoke('alertes-garder', reglages),
  etatPlugin: () => ipcRenderer.invoke('etat-plugin'),
  installerPlugin: () => ipcRenderer.invoke('installer-plugin'),
  installerIcones: langue => ipcRenderer.invoke('installer-icones', langue),
  surDonnees: fonction => ipcRenderer.on('donnees', (_, donnees) => fonction(donnees)),
  verifierMaj: () => ipcRenderer.invoke('maj-verifier'),
  telechargerMaj: () => ipcRenderer.invoke('maj-telecharger'),
  boutons: () => ipcRenderer.invoke('boutons'),
  action: (nom, choix) => ipcRenderer.invoke('action', nom, choix)
})