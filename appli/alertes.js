// Alertes visuelles : seuils réglables, bandeau et cadre visibles depuis tous les onglets
const Alertes = (() => {
  const JAUNE = '#f2d94e', ORANGE = '#f28c38', ROUGE = '#f0524a'
  const COULEURS = [null, JAUNE, ORANGE, ROUGE]
  // Seuils en %, du moins grave au plus grave ; null = pas de niveau
  const DEFAUT = {
    active: true,
    sante: { actif: true, seuils: [50, 25, 10] },
    oxygene: { actif: true, seuils: [50, 25, 10] },
    faim: { actif: true, seuils: [50, 25, 10] },
    soif: { actif: true, seuils: [50, 25, 10] },
    carburant: { actif: true, seuils: [null, 25, 10] },
    coque: { actif: true, seuils: [null, 70, 30] },
    voyants: { actif: true },
    contrat: { actif: true }
  }
  const copie = () => JSON.parse(JSON.stringify(DEFAUT))
  let reglages = copie()
  try {
    const garde = JSON.parse(localStorage.getItem('alertes'))
    for (const cle of Object.keys(DEFAUT)) {
      if (garde?.[cle] === undefined) continue
      reglages[cle] = cle === 'active' ? garde[cle] : { ...reglages[cle], ...garde[cle] }
    }
  } catch {}
  // Copie pour le plugin Stream Deck, qui applique les mêmes seuils
  sccp.garderAlertes?.(reglages)
  let dernieres = null
  const abonnes = []

  function enregistrer () {
    try { localStorage.setItem('alertes', JSON.stringify(reglages)) } catch {}
    sccp.garderAlertes?.(reglages)
    abonnes.forEach(f => f())
    evaluer(dernieres)
  }

  // 0 = normal, 1 = jaune, 2 = orange, 3 = rouge
  function niveau (cle, valeur) {
    const r = reglages[cle]
    if (!reglages.active || !r?.actif || valeur === null || valeur === undefined) return 0
    const p = Math.round(valeur * 100)
    for (let i = 2; i >= 0; i--) {
      // La coque et les boucliers s'allument « sous » le seuil, le reste « au seuil ou moins »
      if (r.seuils[i] !== null && (cle === 'coque' ? p < r.seuils[i] : p <= r.seuils[i])) return i + 1
    }
    return 0
  }

  // Un réservoir ou un bouclier qu'on n'a jamais vu rempli n'existe sans doute pas sur ce véhicule
  const vus = new Set()
  function present (vaisseau, cle, valeur) {
    const id = vaisseau + '|' + cle
    if (valeur > 0) vus.add(id)
    return vus.has(id)
  }

  function liste (d) {
    const r = []
    if (!d || !reglages.active) return r
    const ajouter = (cle, nom, n, valeur) => {
      if (n >= 2) r.push({ cle, nom, n, valeur: valeur === undefined ? '' : Math.round(valeur * 100) + ' %' })
    }
    for (const [cle, nom] of [['sante', 'Santé'], ['oxygene', 'Oxygène'], ['faim', 'Faim'], ['soif', 'Soif']]) {
      ajouter(cle, nom, niveau(cle, d.perso?.[cle]), d.perso?.[cle])
    }
    const v = d.vaisseau
    if (v) {
      for (const [cle, nom] of [['hydrogene', 'Carburant'], ['quantum', 'Carburant quantique']]) {
        const coupe = cle === 'hydrogene' ? v.calme?.moteurs : v.calme?.energie
        if (present(v.nom, cle, v[cle]) && !coupe) ajouter(cle, nom, niveau('carburant', v[cle]), v[cle])
      }
      ajouter('coque', 'Coque', niveau('coque', v.coque), v.coque)
      const faces = (v.boucliers || []).filter(n => n !== null)
      const faible = Math.min(...faces)
      if (faces.length && present(v.nom, 'boucliers', Math.max(...faces)) && !v.calme?.boucliers) {
        ajouter('boucliers', 'Boucliers', niveau('coque', faible), faible)
      }
      if (reglages.voyants.actif) {
        for (const [nom, etat] of Object.entries(v.alertes || {})) {
          // Un voyant d'un système volontairement coupé n'est pas une panne
          const coupe = { shld: v.calme?.boucliers, thr: v.calme?.moteurs, pwr: v.calme?.energie }[nom]
          if (!coupe && String(etat).startsWith('MAJOR')) r.push({ cle: 'voyant-' + nom, nom: nom.toUpperCase(), n: 3, valeur: '' })
        }
      }
    }
    const fin = d.contrat?.suivi && d.contrat.fin
    if (reglages.contrat.actif && fin && fin > Date.now() && fin - Date.now() < 300000) {
      r.push({ cle: 'contrat', nom: 'Contrat : moins de 5 minutes', n: 2, valeur: '' })
    }
    return r.sort((a, b) => b.n - a.n)
  }

  const style = document.createElement('style')
  style.textContent = `
    #scene > #bandeau-alerte { position: absolute; left: 164px; top: 14px; width: 1610px; height: 92px; z-index: 4;
      box-sizing: border-box; display: flex; align-items: center; justify-content: flex-start; gap: 36px;
      padding: 0 34px; overflow: hidden; white-space: nowrap; font-size: 32px; border: 3px solid; border-radius: 16px }
    #scene > #bandeau-alerte[hidden], #cadre-alerte[hidden] { display: none }
    #cadre-alerte { position: fixed; inset: 0; z-index: 9; pointer-events: none; box-sizing: border-box;
      border: 6px solid ${ROUGE}; box-shadow: inset 0 0 40px ${ROUGE}88 }
    /* Le bandeau reste opaque pour rester lisible : seul son fond change. Le cadre, lui, s'estompe. */
    #bandeau-alerte.rouge { animation: alerte-bandeau 1.2s ease-in-out infinite }
    #cadre-alerte { animation: alerte-clignote 1.2s ease-in-out infinite }
    @keyframes alerte-bandeau { 50% { background-color: #6a1d18 } }
    @keyframes alerte-clignote { 50% { opacity: .45 } }
    @media (prefers-reduced-motion: reduce) { #bandeau-alerte, #cadre-alerte { animation: none !important } }`
  document.head.append(style)

  const scene = document.getElementById('scene')
  const bandeau = document.createElement('button')
  bandeau.id = 'bandeau-alerte'
  bandeau.hidden = true
  const cadre = document.createElement('div')
  cadre.id = 'cadre-alerte'
  cadre.hidden = true
  scene.append(bandeau, cadre)

  // Une alerte masquée ne revient que si elle s'aggrave, ou après être repassée à la normale
  const masquees = new Map()
  let affichees = []
  bandeau.onclick = () => {
    affichees.forEach(a => masquees.set(a.cle, a.n))
    evaluer(dernieres)
  }

  let ecrit = ''
  function evaluer (d) {
    dernieres = d
    const toutes = liste(d)
    for (const cle of masquees.keys()) if (!toutes.some(a => a.cle === cle)) masquees.delete(cle)
    affichees = toutes.filter(a => a.n > (masquees.get(a.cle) || 0))
    const pire = affichees[0]?.n || 0
    bandeau.hidden = !pire
    cadre.hidden = pire < 3
    const resume = JSON.stringify([affichees, typeof langue === 'string' ? langue : ''])
    if (resume === ecrit) return
    ecrit = resume
    bandeau.replaceChildren()
    if (!pire) return
    bandeau.classList.toggle('rouge', pire === 3)
    bandeau.style.borderColor = COULEURS[pire]
    bandeau.style.background = pire === 3 ? '#3a1210' : '#33200f'
    const mot = (contenu, couleur) => {
      const s = document.createElement('span')
      s.textContent = contenu
      s.style.color = couleur
      bandeau.append(s)
    }
    mot('▲ ' + tr('ALERTE'), COULEURS[pire])
    affichees.slice(0, 4).forEach(a => mot((tr(a.nom) + ' ' + a.valeur).trim(), COULEURS[a.n]))
    if (affichees.length > 4) mot('+' + (affichees.length - 4), '#dfe5e8')
  }

  sccp.surDonnees(evaluer)
  // La fin d'un contrat approche même si le jeu n'envoie rien de nouveau
  setInterval(() => evaluer(dernieres), 1000)
  auLangue(() => evaluer(dernieres))

  return {
    JAUNE, ORANGE, ROUGE, COULEURS, niveau,
    reglages: () => reglages,
    enregistrer,
    defaut: () => { reglages = copie(); enregistrer() },
    surChangement: f => abonnes.push(f)
  }
})()
