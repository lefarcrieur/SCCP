// Journal de bord : ce que le jeu envoie pendant chaque session, gardé sur ce PC uniquement
const Journal = (() => {
  const SESSIONS_GARDEES = 30
  const LIGNES_GARDEES = 300
  const PAUSE = 30 * 60000          // au-delà, c'est une nouvelle session
  let journal = { actif: true, sessions: [] }
  let pret = false
  let session = null
  let dernieres = null
  let modifie = false
  let choisie = 0, pageSessions = 0, pageLignes = 0, aConfirmer = false

  // État du suivi en cours
  let vaisseau = null, lieu = null, contrat = null, mesure = 0

  function enregistrer () {
    if (!pret || !modifie) return
    modifie = false
    sccp.journalEcrire?.(journal)
  }

  function noter (type, texte = '') {
    session.lignes.push({ h: Date.now(), type, texte })
    if (session.lignes.length > LIGNES_GARDEES) session.lignes.shift()
    modifie = true
  }

  function ouvrirSession (maintenant) {
    const derniere = journal.sessions[0]
    vaisseau = lieu = contrat = null
    // SCCP relancé peu après (changement d'écran, par exemple) : la session continue
    if (derniere && maintenant - derniere.fin < PAUSE) {
      session = derniere
      vaisseau = session.dernier?.vaisseau ?? null
      lieu = session.dernier?.lieu ?? null
      contrat = session.dernier?.contrat ?? null
      return
    }
    session = { debut: maintenant, fin: maintenant, solde: null, gain: 0, contrats: 0, terre: 0, morts: 0,
      lieux: [], vaisseaux: {}, lignes: [] }
    journal.sessions = [session, ...journal.sessions].slice(0, SESSIONS_GARDEES)
    noter('debut')
  }

  function recevoir (d) {
    dernieres = d
    if (!pret || !journal.actif || !d?.perso) { mesure = 0; return }
    const maintenant = Date.now()
    if (!session || maintenant - session.fin > PAUSE) { ouvrirSession(maintenant); mesure = 0 }

    // Temps passé à bord, compté entre deux mesures
    if (vaisseau && mesure) session.vaisseaux[vaisseau] = (session.vaisseaux[vaisseau] || 0) + maintenant - mesure
    mesure = maintenant
    session.fin = maintenant

    const nom = d.vaisseau?.nom || null
    if (nom && nom !== vaisseau) { noter('vaisseau', nom); session.vaisseaux[nom] ||= 0 }
    vaisseau = nom

    const noms = d.lieu?.noms || []
    const ici = noms.slice(-2).join(' › ')
    if (ici && ici !== lieu) {
      lieu = ici
      noter('lieu', ici)
      session.lieux = [noms[noms.length - 1], ...session.lieux.filter(l => l !== noms[noms.length - 1])].slice(0, 60)
    }

    const c = d.contrat
    if (c?.suivi && c.titre) {
      const cle = [c.titre, c.donneur, c.fin].join('|')
      if (cle !== contrat) { contrat = cle; session.contrats++; noter('contrat', c.titre) }
    }

    // Variation du solde, regroupée quand plusieurs mouvements se suivent
    if (d.uec > 0 || (d.uec === 0 && session.solde !== null)) {
      if (session.solde !== null && d.uec !== session.solde) {
        const ecart = d.uec - session.solde
        session.gain += ecart
        const avant = session.lignes[session.lignes.length - 1]
        if (avant?.type === 'solde' && maintenant - avant.h < 60000) avant.texte += ecart
        else noter('solde', ecart)
      }
      session.solde = d.uec
    }

    for (const evenement of d.evenements || []) {
      if (evenement === 'ACTOR_DOWNED') { session.terre++; noter('terre', ici) }
      if (evenement === 'ACTOR_DEAD') { session.morts++; noter('mort', ici) }
    }
    session.dernier = { vaisseau, lieu, contrat }
    modifie = true
  }

  // ----- Affichage dans le panneau du journal -----
  const GRIS = '#8d989e'
  const TYPES = { debut: 'Début de session', vaisseau: 'Vaisseau', lieu: 'Arrivée', contrat: 'Contrat suivi',
    solde: 'Solde', terre: 'Mise à terre', mort: 'Mort' }
  const heure = t => new Date(t).toLocaleTimeString(langue, { hour: '2-digit', minute: '2-digit' })
  const duree = ms => Math.floor(ms / 3600000) + ' h ' + String(Math.floor(ms / 60000) % 60).padStart(2, '0')
  const argent = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toLocaleString('en-US').replace(/,/g, ' ') + ' aUEC'

  function quand (t) {
    const jour = new Date(t).toDateString()
    const hier = new Date(Date.now() - 86400000).toDateString()
    const nom = jour === new Date().toDateString() ? tr('Aujourd’hui') : jour === hier ? tr('Hier')
      : new Date(t).toLocaleDateString(langue, { day: 'numeric', month: 'short' })
    return nom + ' · ' + heure(t)
  }

  function dessiner (panneau, redessiner) {
    const element = (balise, contenu, css) => {
      const e = document.createElement(balise)
      e.textContent = contenu
      e.style.cssText = css
      panneau.append(e)
      return e
    }
    const ecrire = (contenu, x, y, taille = 20, couleur = '#dfe5e8', largeur) => element('span', contenu,
      `left:${x}px;top:${y}px;font-size:${taille}px;color:${couleur}` + (largeur ? `;width:${largeur}px` : ''))
    const boite = (x, y, l, h, ici) => element('div', '', `position:absolute;box-sizing:border-box;left:${x}px;top:${y}px;` +
      `width:${l}px;height:${h}px;border:1.5px solid ${ici ? 'var(--accent)' : '#353a41'};border-radius:4px 18px;` +
      'background:linear-gradient(180deg,#1c1f24,#0e1013)')
    const bouton = (contenu, x, y, l, h, action) => {
      const b = element('button', contenu, `left:${x}px;top:${y}px;width:${l}px;height:${h}px;font-size:20px`)
      b.onclick = () => { action(); redessiner() }
      return b
    }

    bouton(tr(journal.actif ? '✓ Enregistrement' : 'En pause'), 1600, 20, 320, 66, () => {
      journal.actif = !journal.actif
      session = null
      modifie = true
      enregistrer()
    }).style.borderColor = journal.actif ? 'var(--accent)' : '#353a41'
    // Effacer demande un deuxième appui
    bouton(tr(aConfirmer ? 'CONFIRMER ?' : 'EFFACER'), 1950, 20, 200, 66, () => {
      if (!aConfirmer) { aConfirmer = true; return }
      aConfirmer = false
      journal.sessions = []
      session = null
      choisie = pageSessions = pageLignes = 0
      modifie = true
      enregistrer()
    }).style.color = aConfirmer ? '#f0826c' : ''

    const sessions = journal.sessions
    if (!sessions.length) {
      ecrire(tr('Aucune session enregistrée pour le moment.'), 30, 130, 26, GRIS)
      return
    }
    choisie = Math.min(choisie, sessions.length - 1)
    const pages = Math.ceil(sessions.length / 4)
    pageSessions = Math.max(0, Math.min(pageSessions, pages - 1))
    sessions.slice(pageSessions * 4, pageSessions * 4 + 4).forEach((s, i) => {
      const rang = pageSessions * 4 + i
      const y = 106 + i * 128
      boite(30, y, 450, 118, rang === choisie)
      ecrire(s === session ? tr('Session en cours') : quand(s.debut), 52, y + 22, 25, '#dfe5e8', 410)
      ecrire(duree(s.fin - s.debut) + ' · ' + argent(s.gain), 52, y + 70, 18, GRIS, 410)
      const zone = bouton('', 30, y, 450, 118, () => { choisie = rang; pageLignes = 0 })
      zone.style.background = 'none'
      zone.style.borderColor = 'transparent'
    })
    if (pages > 1) {
      bouton('◀', 30, 624, 100, 52, () => { pageSessions-- })
      ecrire(tr('{p} sur {n}', { p: pageSessions + 1, n: pages }), 210, 638, 20, GRIS)
      bouton('▶', 380, 624, 100, 52, () => { pageSessions++ })
    }

    const s = sessions[choisie]
    ;[['DURÉE', duree(s.fin - s.debut)], ['SOLDE', argent(s.gain)], ['CONTRATS SUIVIS', s.contrats],
      ['LIEUX VISITÉS', s.lieux.length], ['MISES À TERRE · MORTS', s.terre + ' · ' + s.morts]].forEach(([nom, valeur], i) => {
      const x = 504 + i * 370
      boite(x, 106, 360, 104)
      ecrire(tr(nom), x + 20, 122, 15, GRIS, 320)
      ecrire(String(valeur), x + 20, 152, 32, '#dfe5e8', 320)
    })

    // Déroulé : les lignes les plus récentes d'abord visibles, dans l'ordre du temps
    boite(504, 222, 1228, 454)
    ecrire(tr('DÉROULÉ'), 528, 238, 15, 'var(--accent)')
    const total = Math.max(1, Math.ceil(s.lignes.length / 8))
    pageLignes = Math.max(0, Math.min(pageLignes, total - 1))
    const finPage = s.lignes.length - pageLignes * 8
    s.lignes.slice(Math.max(0, finPage - 8), finPage).forEach((l, i) => {
      const y = 280 + i * 48
      ecrire(heure(l.h), 528, y, 21, GRIS)
      ecrire(tr(TYPES[l.type]), 640, y, 21, '#dfe5e8', 280)
      ecrire(l.type === 'solde' ? argent(l.texte) : l.texte, 940, y, 21, '#dfe5e8', 770)
    })
    if (total > 1) {
      bouton('▲', 1560, 228, 70, 46, () => { pageLignes++ })
      bouton('▼', 1644, 228, 70, 46, () => { pageLignes-- })
    }

    boite(1744, 222, 606, 222)
    ecrire(tr('VAISSEAUX UTILISÉS'), 1768, 238, 15, 'var(--accent)')
    Object.entries(s.vaisseaux).sort((a, b) => b[1] - a[1]).slice(0, 3).forEach(([nom, temps], i) => {
      ecrire(nom, 1768, 280 + i * 50, 22, '#dfe5e8', 450)
      ecrire(duree(temps), 2250, 280 + i * 50, 22, GRIS)
    })
    boite(1744, 454, 606, 222)
    ecrire(tr('LIEUX'), 1768, 470, 15, 'var(--accent)')
    s.lieux.slice(0, 8).forEach((nom, i) =>
      ecrire(nom, 1768 + (i % 2) * 290, 510 + Math.floor(i / 2) * 40, 21, '#dfe5e8', 270))
  }

  sccp.surDonnees(recevoir)
  Promise.resolve(sccp.journalLire?.()).then(garde => {
    if (garde?.sessions) journal = garde
    pret = true
    if (dernieres) recevoir({ ...dernieres, evenements: [] })
  })
  // Le temps avance même quand le jeu n'envoie rien de nouveau
  setInterval(() => { if (dernieres) recevoir({ ...dernieres, evenements: [] }) }, 10000)
  setInterval(enregistrer, 15000)
  window.addEventListener('beforeunload', enregistrer)

  return { dessiner, enregistrer, ouvert: () => { aConfirmer = false; choisie = pageSessions = pageLignes = 0 } }
})()
