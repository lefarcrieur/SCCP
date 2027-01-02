// Écran de réglages : boutons affichés, couleurs, affichage, à propos
;(() => {
  const PALETTES = [['Acier (défaut)', '#b4c2ce'], ['Ambre', '#e6ad3e'], ['Glacier', '#7fd6ff'],
    ['Écarlate', '#ff6f61'], ['Violet', '#b79bff']]
  const PAGES = [['Boutons', 'screen'], ['Couleurs', 'bulb'], ['Affichage', 'map'], ['Langue', 'globe'], ['Alertes', null], ['Stream Deck', 'screen'], ['À propos', 'shield']]

  let page = 'Boutons'
  let liste = []
  let reelles = {}            // touches réellement utilisées par les boutons affichés
  let categorie = 'vol'
  let sous = ''
  let seulement = false
  let recherche = ''
  let numero = 0
  let clavier = false
  let saisie = couleurChoisie().slice(1)
  let teinte = 0, saturation = 0, clarte = 0

  const style = document.createElement('style')
  style.textContent = `
    #reglages { left: 0; top: 0; width: 2560px; height: 720px; z-index: 10;
      background: radial-gradient(circle, #1d222a 1.3px, transparent 1.5px) 0 0 / 20px 20px, #07090b }
    #reglages button { position: absolute; display: flex; align-items: center; justify-content: center; gap: 12px;
      white-space: nowrap; overflow: hidden; background: linear-gradient(180deg, #171b20, #0e1114); border-radius: 4px 16px }
    #reglages button.ici { border-color: var(--accent); color: #fff;
      box-shadow: inset 0 0 22px color-mix(in srgb, var(--accent) 22%, transparent) }
    #reglages svg { width: 28px; height: 28px; flex: none }
    #reglages .texte { white-space: nowrap; pointer-events: none }
    #reglages button.gauche { justify-content: flex-start; padding-left: 22px }
    #reglages button.colonne { flex-direction: column; gap: 8px }
    #reglages button.colonne svg { width: 56px; height: 56px }
    #reglages button.carte { display: block; border-width: 2px; border-radius: 6px 22px }
    #reglages button.carte.oui { border-color: #3fae76; background: linear-gradient(180deg, #14352a, #0d1a17) }
    #reglages .carte span, #reglages .carte i { position: absolute; font-style: normal; pointer-events: none; text-align: left }
    #reglages .carte { border-left-width: 8px !important }
    #reglages button.famille { flex-direction: column; gap: 3px; font-size: 17px; border-bottom-width: 3px }
    #reglages button.famille svg { width: 26px; height: 26px }
    #reglages .famille small { position: absolute; right: 9px; top: 5px; font-size: 13px; color: #8b9199 }
    #reglages .carte svg { position: absolute; left: 22px; top: 38px; width: 52px; height: 52px; color: #8b9199 }
    #reglages .carte.oui svg { color: #7ee0ac }
    #reglages .inter { left: 372px; top: 46px; width: 68px; height: 34px; border-radius: 17px; background: #2a3037 }
    #reglages .inter::after { content: ''; position: absolute; left: 5px; top: 5px; width: 24px; height: 24px;
      border-radius: 50%; background: #8b9199 }
    #reglages .oui .inter { background: #238a57 }
    #reglages .oui .inter::after { left: 39px; background: #fff }
    #reglages .zone { touch-action: none; cursor: crosshair }
    #reglages .repere { pointer-events: none; border: 4px solid #fff; box-shadow: 0 0 6px #000 }
  `
  document.head.append(style)

  const ecran = document.createElement('div')
  ecran.id = 'reglages'
  ecran.hidden = true
  document.getElementById('scene').append(ecran)

  // --- Petits outils de dessin ---
  function poser (element, x, y, l, h) {
    Object.assign(element.style, { left: x + 'px', top: y + 'px', width: l + 'px', height: h + 'px' })
    ecran.append(element)
    return element
  }
  function ecrire (x, y, contenu, taille = 20, couleur = '#dfe5e8') {
    const t = creer('span', contenu, 'texte')
    Object.assign(t.style, { position: 'absolute', left: x + 'px', top: y + 'px', fontSize: taille + 'px', color: couleur })
    ecran.append(t)
    return t
  }
  function touche (x, y, l, h, contenu, action, classe = '', taille = 22) {
    const b = creer('button', contenu, classe)
    b.style.fontSize = taille + 'px'
    b.onclick = action
    return poser(b, x, y, l, h)
  }
  const puis = quoi => () => { quoi(); dessiner() }

  // --- Page Boutons ---
  function carte (b, x, y) {
    const [, icone, couleur] = styleDe(b)
    const c = touche(x, y, 466, 128, '', async () => {
      b.actif = await sccp.basculer(b.action)
      dessiner()
    }, 'carte' + (b.actif ? ' oui' : ''))
    c.style.borderLeftColor = couleur
    const ligne = (contenu, haut, taille, teinte) => {
      const s = creer('span', contenu)
      Object.assign(s.style, { left: '90px', top: haut + 'px', fontSize: taille + 'px', color: teinte,
        width: '270px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' })
      c.append(s)
      return s
    }
    const image = dessin(icone)
    image.style.color = couleur
    c.append(image)
    // Les noms traduits du jeu peuvent être longs : ils passent alors sur deux lignes
    const titre = ligne(nomDe(b), 20, 26, '#dfe5e8')
    if (nomDe(b).length > 18) {
      Object.assign(titre.style, { top: '10px', fontSize: '19px', whiteSpace: 'normal', lineHeight: '1.15', maxHeight: '44px' })
    }
    ligne(tr(b.actif ? '✓ Affiché' : 'Masqué'), 62, 18, b.actif ? '#5fd68a' : '#6c737b')
    if (b.console) ligne('Console', 92, 15, '#8b9199')
    if (b.touche !== undefined) {
      const combinaison = reelles[b.action] ?? b.touche
      ligne(combinaison ? tr('Clavier : {t}', { t: touches(combinaison) }) : tr('Clavier : aucune touche'), 92, 15, '#8b9199')
    }
    c.append(creer('i', '', 'inter'))
  }

  function pageBoutons () {
    ecrire(330, 24, tr('Choisis les boutons affichés'), 32)
    ecrire(330, 76, tr('Touche une carte pour l’ajouter ou la retirer.'), 19, '#8b9199')

    if (categorie === 'emotes' && !recherche) {
      touche(1100, 28, 620, 66, (menuEmotes() ? '✓ ' : '') + tr('Bouton EMOTES sur la page On foot'), puis(() => {
        try { localStorage.setItem('menuEmotes', menuEmotes() ? 'non' : 'oui') } catch {}
      }), menuEmotes() ? 'ici' : '', 21)
    }

    // À gauche, les familles, dans la couleur de leurs boutons
    const choisir = (c, s = '') => puis(() => { categorie = c; sous = s; recherche = ''; numero = 0 })
    ;[...Familles.CLASSEMENT, ['tous', 'Toutes', 'bag', '#dfe5e8']].forEach(([cle, nom, icone, couleur], i) => {
      const b = touche(322 + (i % 2) * 147, 116 + Math.floor(i / 2) * 99, 139, 91, '', choisir(cle), 'famille', 17)
      const image = dessin(icone)
      image.style.color = couleur
      const nombre = cle === 'tous' ? liste.length : liste.filter(x => Familles.groupe(x) === cle).length
      b.append(image, tr(nom), creer('small', String(nombre)))
      b.style.borderBottomColor = couleur
      if (!recherche && cle === categorie) {
        b.style.borderColor = couleur
        b.style.background = couleur + '26'
      }
    })

    const champ = touche(1760, 28, 480, 66, '', puis(() => { clavier = !clavier; numero = 0 }),
      'gauche' + (clavier ? ' ici' : ''), 21)
    champ.append(dessin('scan'), recherche ? recherche.toUpperCase() : tr('Rechercher…'))
    touche(2260, 28, 280, 66, tr('Affichés seulement'), puis(() => { seulement = !seulement; numero = 0 }),
      seulement ? 'ici' : '', 20)

    const famille = liste.filter(b => categorie === 'tous' || Familles.groupe(b) === categorie)
    const resultats = (recherche
      ? liste.filter(b => sansAccent(nomDe(b) + ' ' + b.libelle + ' ' + b.action).includes(recherche))
      : famille.filter(b => !sous || Familles.sousGroupe(b) === sous)
    ).filter(b => !seulement || b.actif)

    // En haut, les sous-catégories (masquées pendant une recherche ou la saisie au clavier)
    const classe = Familles.CLASSEMENT.find(c => c[0] === categorie)
    const avecSous = !recherche && !clavier && categorie !== 'tous'
    if (avecSous) {
      const noms = ['', ...classe[4].map(s => s[0]), ...(classe[4].length ? ['Divers'] : [])]
        .filter(n => !n || famille.some(b => Familles.sousGroupe(b) === n))
      const large = Math.min(230, Math.floor((1914 - (noms.length - 1) * 10) / noms.length))
      noms.forEach((n, i) => {
        const nombre = n ? famille.filter(b => Familles.sousGroupe(b) === n).length : famille.length
        touche(626 + i * (large + 10), 116, large, 64, tr(n || 'Tout') + '  ' + nombre, choisir(categorie, n),
          n === sous ? 'ici' : '', large < 220 ? 17 : 20)
      })
    }

    const haut = avecSous ? 196 : 120
    const parPage = clavier ? 8 : 12
    const pages = Math.max(1, Math.ceil(resultats.length / parPage))
    numero = (numero + pages) % pages
    resultats.slice(numero * parPage, (numero + 1) * parPage)
      .forEach((b, i) => carte(b, 626 + (i % 4) * 482, haut + Math.floor(i / 4) * 138))
    if (!resultats.length) {
      ecrire(626, haut + 40, tr(recherche ? 'Aucune commande trouvée.' : 'Aucune commande dans cette catégorie.'), 24, '#8b9199')
    }

    if (clavier) {
      const taper = t => puis(() => { recherche = t; numero = 0 })
      ;rangeesClavier().forEach((rangee, r) => {
        [...rangee].forEach((l, i) => touche(626 + i * 130, 452 + r * 84, 120, 76, l.toUpperCase(), taper(recherche + l), '', 27))
      })
      touche(1406, 620, 120, 76, '⌫', taper(recherche.slice(0, -1)), '', 27)
      touche(1940, 452, 200, 76, tr('Espace'), taper(recherche + ' '))
      touche(1940, 536, 200, 76, tr('Effacer'), taper(''))
      touche(1940, 620, 200, 76, 'OK', puis(() => { clavier = false; numero = 0 }), 'ici')
      touche(2180, 452, 90, 76, '◀', puis(() => { numero-- }))
      touche(2450, 452, 90, 76, '▶', puis(() => { numero++ }))
      ecrire(2300, 476, tr('{p} sur {n}', { p: numero + 1, n: pages }), 22)
    } else {
      touche(1270, 620, 90, 76, '◀', puis(() => { numero-- }))
      ecrire(1420, 644, tr('Page {p} sur {n}', { p: numero + 1, n: pages }), 24)
      touche(1640, 620, 90, 76, '▶', puis(() => { numero++ }))
      ecrire(2260, 646, tr('{n} boutons affichés', { n: liste.filter(b => b.actif).length }), 22, '#8b9199')
    }
  }

  // --- Page Couleurs ---
  const versHex = (t, s, v) => {
    const f = n => {
      const k = (n + t / 60) % 6
      return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))).toString(16).padStart(2, '0')
    }
    return f(5) + f(3) + f(1)
  }
  function depuisHex (h) {
    const [r, v, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
    const max = Math.max(r, v, b), ecart = max - Math.min(r, v, b)
    let t = 0
    if (ecart) t = max === r ? ((v - b) / ecart + 6) % 6 : max === v ? (b - r) / ecart + 2 : (r - v) / ecart + 4
    teinte = t * 60
    saturation = max ? ecart / max : 0
    clarte = max
  }
  // Une couleur trop sombre rendrait les textes illisibles
  const lisible = h => [0.299, 0.587, 0.114].reduce((s, p, i) => s + p * parseInt(h.slice(i * 2, i * 2 + 2), 16), 0) > 80

  function zoneTactile (x, y, l, h, fond, agir) {
    const z = poser(creer('div', '', 'zone'), x, y, l, h)
    z.style.background = fond
    z.style.borderRadius = '14px'
    const lire = e => {
      const r = z.getBoundingClientRect()
      const borne = n => Math.max(0, Math.min(1, n))
      agir(borne((e.clientX - r.left) / r.width), borne((e.clientY - r.top) / r.height))
      saisie = versHex(teinte, saturation, clarte)
    }
    z.onpointerdown = e => { z.setPointerCapture(e.pointerId); lire(e) }
    z.onpointermove = e => { if (z.hasPointerCapture(e.pointerId)) { lire(e); majApercu() } }
    z.onpointerup = e => { lire(e); dessiner() }
    return z
  }

  let majApercu = () => {}

  function pageCouleurs () {
    ecrire(330, 24, tr('Couleur de l’interface'), 32)
    ecrire(330, 76, tr('Les boutons activés se remplissent de leur propre couleur.'), 19, '#8b9199')
    ecrire(330, 130, tr('PALETTES'), 18, '#8b9199')
    PALETTES.forEach(([nom, couleur], i) => {
      const b = touche(330, 166 + i * 108, 380, 92, '', puis(() => {
        teinter(couleur); saisie = couleur.slice(1); depuisHex(saisie)
      }), 'gauche' + (couleurChoisie() === couleur ? ' ici' : ''), 23)
      const pastille = creer('i', '')
      Object.assign(pastille.style, { width: '44px', height: '44px', borderRadius: '50%', background: couleur,
        boxShadow: '0 0 14px ' + couleur, marginRight: '10px' })
      b.append(pastille, tr(nom))
    })

    ecrire(780, 130, tr('MA COULEUR'), 18, '#8b9199')
    const carre = zoneTactile(780, 166, 600, 426,
      'linear-gradient(180deg, transparent, #000), linear-gradient(90deg, #fff, transparent), #' + versHex(teinte, 1, 1),
      (x, y) => { saturation = x; clarte = 1 - y })
    const barre = zoneTactile(780, 616, 600, 40, 'linear-gradient(90deg,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)',
      x => { teinte = x * 359.9 })
    const rond = poser(creer('div', '', 'repere'), 0, 0, 30, 30)
    rond.style.borderRadius = '50%'
    const curseur = poser(creer('div', '', 'repere'), 0, 610, 22, 52)
    curseur.style.borderRadius = '11px'

    ecrire(1430, 130, tr('CODE HEXADÉCIMAL'), 18, '#8b9199')
    const champ = poser(creer('button', ''), 1430, 166, 478, 80)
    champ.style.fontSize = '38px'
    ;[...'0123456789ABCDEF'].forEach((c, i) => {
      touche(1430 + (i % 6) * 80, 262 + Math.floor(i / 6) * 86, 70, 76, c, puis(() => {
        saisie = saisie.length >= 6 ? c : saisie + c
        if (saisie.length === 6) depuisHex(saisie)
      }), '', 27)
    })
    touche(1750, 434, 150, 76, '⌫', puis(() => { saisie = saisie.slice(0, -1) }), '', 27)
    const complet = saisie.length === 6
    const appliquer = touche(1430, 576, 478, 80, tr('APPLIQUER'), puis(() => {
      if (complet && lisible(saisie)) teinter('#' + saisie.toLowerCase())
    }), 'ici', 24)
    if (!complet || !lisible(saisie)) {
      appliquer.disabled = true
      appliquer.style.opacity = '.4'
      ecrire(1430, 670, tr(complet ? 'Couleur trop sombre pour rester lisible.' : 'Il faut 6 caractères.'), 18, '#f0826c')
    }

    ecrire(1970, 130, tr('APERÇU'), 18, '#8b9199')
    const cadre = poser(creer('div', '', 'cadre'), 1970, 166, 570, 490)
    const onglet = poser(creer('button', 'ON FOOT', 'colonne'), 2000, 200, 160, 120)
    onglet.prepend(dessin('helmet'))
    const titre = ecrire(2000, 370, 'ENVIRONMENT', 19)
    ecrire(2000, 400, 'Area18', 36)
    const jauge = poser(creer('div', ''), 2000, 500, 340, 8)

    majApercu = () => {
      champ.textContent = '# ' + saisie.toUpperCase()
      carre.style.background = 'linear-gradient(180deg, transparent, #000), linear-gradient(90deg, #fff, transparent), #' + versHex(teinte, 1, 1)
      rond.style.left = (780 + saturation * 600 - 15) + 'px'
      rond.style.top = (166 + (1 - clarte) * 426 - 15) + 'px'
      curseur.style.left = (780 + teinte / 360 * 600 - 11) + 'px'
      const essai = saisie.length === 6 ? '#' + saisie : couleurChoisie()
      onglet.style.borderColor = essai
      onglet.style.boxShadow = 'inset 0 0 22px ' + essai + '33'
      titre.style.color = essai
      jauge.style.background = essai
    }
    majApercu()
  }

  // --- Page Affichage ---
  function pageAffichage () {
    ecrire(330, 24, tr('Affichage'), 32)
    ecrire(330, 76, tr('Choisis l’écran et la taille de SCCP.'), 19, '#8b9199')
    let infos = null
    try { infos = JSON.parse(new URLSearchParams(location.search).get('ecrans')) } catch {}
    if (!infos) {
      ecrire(330, 160, tr('La liste des écrans n’est pas disponible (ligne loadFile de index.js).'), 22, '#f0826c')
      touche(330, 500, 416, 100, tr('Écran suivant'), () => sccp.affichage('ecran'), '', 26)
      touche(770, 500, 416, 100, tr('Plein écran / Fenêtre'), () => sccp.affichage('mode'), '', 26)
      return
    }
    const nombre = infos.ecrans.length
    if (nombre > 1) {
      ecrire(330, 140, tr('ÉCRAN'), 18, '#8b9199')
      const largeur = Math.min(416, Math.floor((2210 - (nombre - 1) * 24) / nombre))
      let autre = 1
      infos.ecrans.forEach((e, i) => {
        const nom = e.xeneon ? 'Xeneon Edge' : e.principal ? tr('Écran principal') : tr('Écran {n}', { n: ++autre })
        const b = touche(330 + i * (largeur + 24), 180, largeur, 230, '',
          () => { if (!e.actif) sccp.affichage({ ecran: e.cle }) }, 'colonne' + (e.actif ? ' ici' : ''), 26)
        const petit = creer('small', e.largeur + ' × ' + e.hauteur)
        petit.style.cssText = 'font-size:20px;color:#8b9199'
        b.append(dessin('screen'), nom, petit, creer('small', e.actif ? tr('✓ Utilisé') : ''))
      })
    }
    ecrire(330, 460, tr('MODE'), 18, '#8b9199')
    ;[['Plein écran', true, 330], ['Fenêtre', false, 770]].forEach(([nom, valeur, x]) => {
      const ici = infos.pleinEcran === valeur
      touche(x, 500, 416, 100, (ici ? '✓ ' : '') + tr(nom),
        () => { if (!ici) sccp.affichage({ pleinEcran: valeur }) }, ici ? 'ici' : '', 26)
    })
    ecrire(330, 640, tr('SCCP redémarre quand tu changes d’écran ou de mode.'), 20, '#8b9199')
  }

  // --- Page Langue ---
  function pageLangue () {
    ecrire(330, 24, 'Langue / Language', 32)
    ecrire(330, 76, tr('Langue des menus et messages.'), 19, '#8b9199')
    Object.entries(LANGUES).forEach(([code, nom], i) => {
      touche(330 + (i % 3) * 440, 160 + Math.floor(i / 3) * 184, 416, 160, (code === langue ? '✓ ' : '') + nom,
        puis(() => changerLangue(code)), code === langue ? 'ici' : '', 34)
    })
    ecrire(330, 560, tr('Le changement est immédiat, sans redémarrage.'), 20, '#8b9199')
    ecrire(330, 600, tr('Les noms des commandes sont ceux de SCCP, dans la langue du jeu.'), 20, '#8b9199')
  }

  // --- Page Alertes ---
  function pageAlertes () {
    const r = Alertes.reglages()
    const changer = puis(() => Alertes.enregistrer())
    ecrire(330, 24, tr('Alertes visuelles'), 32)
    ecrire(330, 76, tr('Touche − ou + pour changer un seuil (par pas de 5 %).'), 19, '#8b9199')
    touche(2160, 28, 370, 66, (r.active ? '✓ ' : '') + tr(r.active ? 'Alertes activées' : 'Alertes désactivées'),
      () => { r.active = !r.active; changer() }, r.active ? 'ici' : '', 22)
    ;[['JAUNE', Alertes.JAUNE], ['ORANGE', Alertes.ORANGE], ['ROUGE CLIGNOTANT', Alertes.ROUGE]].forEach(([nom, c], k) =>
      ecrire(750 + k * 440, 122, tr(nom), 19, c))
    const interrupteur = (cle, x, y, l) => touche(x, y, l, 56, r[cle].actif ? tr('✓ Active') : tr('Inactive'),
      () => { r[cle].actif = !r[cle].actif; changer() }, r[cle].actif ? 'ici' : '', 20)
    ;[['sante', 'Santé'], ['oxygene', 'Oxygène'], ['faim', 'Faim'], ['soif', 'Soif'], ['carburant', 'Carburants'],
      ['coque', 'Coque et boucliers']].forEach(([cle, nom], i) => {
      const y = 152 + i * 68
      ecrire(330, y + 14, tr(nom), 24)
      const s = r[cle].seuils
      s.forEach((v, k) => {
        const x = 690 + k * 440
        if (v === null) return ecrire(x + 156, y + 12, '—', 26, '#8b9199')
        // Un seuil ne dépasse jamais ses voisins : jaune > orange > rouge
        const bouger = pas => () => {
          const min = k < 2 ? s[k + 1] + 5 : 0
          const max = k > 0 && s[k - 1] !== null ? s[k - 1] - 5 : 100
          s[k] = Math.min(max, Math.max(min, v + pas))
          changer()
        }
        touche(x, y, 90, 56, '−', bouger(-5), '', 30)
        ecrire(x + 112, y + 12, (cle === 'coque' ? '< ' : '≤ ') + v + ' %', 26)
        touche(x + 250, y, 90, 56, '+', bouger(5), '', 30)
      })
      interrupteur(cle, 2040, y, 220)
    })
    ;[['voyants', 'Alertes majeures du vaisseau', 330], ['contrat', 'Contrat : moins de 5 minutes', 1130]].forEach(([cle, nom, x]) => {
      ecrire(x, 578, tr(nom), 22)
      interrupteur(cle, x + 490, 564, 220)
    })
    ecrire(330, 660, tr('Touche le bandeau d’alerte pour le masquer.'), 19, '#8b9199')
    touche(2160, 644, 370, 60, tr('Valeurs par défaut'), puis(() => Alertes.defaut()), '', 21)
  }

  // --- Page Stream Deck ---
  let retourPlugin = ''
  let etatDeck = 'absent'
  async function relireDeck () {
    const etat = await sccp.etatPlugin()
    if (etat === etatDeck) return
    etatDeck = etat
    retourPlugin = ''
    if (!ecran.hidden && page === 'Stream Deck') dessiner()
  }
  // Retour depuis le logiciel Stream Deck : on relit l'état du plugin
  window.addEventListener('focus', relireDeck)

  function pageDeck () {
    relireDeck()
    ecrire(330, 24, tr('Plugin Stream Deck'), 32)
    ecrire(330, 76, tr('Utilise SCCP sur les touches de ton Stream Deck, même quand SCCP est fermé.'), 19, '#8b9199')
    const titre = { absent: 'Installer le plugin', ancien: 'Mettre à jour le plugin', installe: 'Installer le plugin' }[etatDeck]
    const bouton = touche(330, 160, 620, 120, tr(titre), async () => {
      const resultat = await sccp.installerPlugin()
      retourPlugin = { ok: 'Confirme maintenant dans le logiciel Stream Deck.',
        absent: 'Fichier du plugin introuvable.',
        echec: 'Impossible d’ouvrir le fichier. Le logiciel Stream Deck est-il installé ?' }[resultat]
      dessiner()
    }, 'ici', 34)
    if (etatDeck === 'installe') {
      bouton.disabled = true
      bouton.style.opacity = '0.35'
      retourPlugin = 'Le plugin est déjà installé.'
    }
    ecrire(330, 320, tr('Le logiciel Stream Deck (7.1 ou plus récent) s’ouvre et te demande de confirmer.'), 22)
    ecrire(330, 362, tr('Pour le réinstaller, désinstalle-le d’abord dans le logiciel Stream Deck.'), 22)
    ecrire(330, 404, tr('Pour le retirer, passe par le logiciel Stream Deck.'), 22)
    for (const [x, langue, nom] of [[330, 'FR', 'Icônes en français'], [650, 'EN', 'Icônes en anglais']]) {
      touche(x, 450, 300, 80, tr(nom), async () => {
        const resultat = await sccp.installerIcones(langue)
        retourPlugin = { ok: 'Confirme maintenant dans le logiciel Stream Deck.',
          absent: 'Fichier des icônes introuvable.',
          echec: 'Impossible d’ouvrir le fichier. Le logiciel Stream Deck est-il installé ?' }[resultat]
        dessiner()
      }, 'ici', 24)
    }
    if (retourPlugin) ecrire(330, 565, tr(retourPlugin), 24, 'var(--accent)')
    ecrire(330, 640, tr('Projet non officiel et indépendant, ni approuvé ni soutenu par RSI ou Cloud Imperium Games.'), 18, '#8b9199')
  }

  // --- Mises à jour ---
  let majActive = true
  try { majActive = localStorage.getItem('maj') !== 'non' } catch {}
  let maj = null
  function pastille () {
    const bouton = document.getElementById('ouvrir-reglages')
    bouton.querySelector('.pastille')?.remove()
    if (!majActive || !maj?.nouvelle) return
    const point = creer('i', '', 'pastille')
    point.style.cssText = 'position:absolute;right:14px;top:8px;width:18px;height:18px;border-radius:9px;background:#e8b45c;box-shadow:0 0 12px #e8b45c'
    bouton.append(point)
  }
  async function verifierMaj () {
    maj = null
    if (majActive) maj = await sccp.verifierMaj()
    pastille()
    if (!ecran.hidden && page === 'À propos') dessiner()
  }

  // --- Page À propos ---
  function pageAPropos () {
    ecrire(330, 24, tr('À propos'), 32)
    ecrire(330, 130, 'SCCP – Star Citizen Control Panel', 30)
    ecrire(330, 184, tr('Projet non officiel et indépendant, ni approuvé ni soutenu par RSI ou Cloud Imperium Games.'), 22, '#aab2ba')
    ecrire(330, 280, tr('TES DONNÉES'), 18, '#8b9199')
    ecrire(330, 318, tr('SCCP lit les fichiers du jeu sans les modifier.'), 22)
    ecrire(330, 356, tr('La télémétrie reste sur ton PC.'), 22)
    ecrire(330, 394, tr('SCCP n’envoie aucune donnée : il demande seulement à GitHub le numéro de la dernière version.'), 22)

    ecrire(330, 476, tr('MISES À JOUR'), 18, '#8b9199')
    const etat = !majActive ? tr('Vérification désactivée.') : !maj ? tr('Vérification en cours…')
      : maj.erreur ? tr('Vérification impossible pour le moment.')
        : maj.nouvelle ? tr('Version {v} disponible (installée : {i})', { v: maj.publiee, i: maj.installee })
          : tr('SCCP est à jour ({i}).', { i: maj.installee })
    const disponible = majActive && maj?.nouvelle
    ecrire(330, 518, etat, 28, disponible ? '#e8b45c' : '#dfe5e8')
    if (disponible) touche(330, 580, 330, 82, tr('TÉLÉCHARGER'), () => sccp.telechargerMaj(), '', 24).style.borderColor = '#e8b45c'
    touche(disponible ? 690 : 330, 580, 520, 82, (majActive ? '✓ ' : '') + tr('Vérifier au démarrage'), () => {
      majActive = !majActive
      try { localStorage.setItem('maj', majActive ? 'oui' : 'non') } catch {}
      verifierMaj()
      dessiner()
    })
  }

  function dessiner () {
    ecran.replaceChildren()
    ecrire(30, 24, tr('RÉGLAGES'), 28)
    const trait = poser(creer('div', ''), 294, 20, 2, 680)
    trait.style.background = '#4a535d'
    PAGES.forEach(([nom, icone], i) => {
      const b = touche(20, 80 + i * 75, 250, 68, '', puis(() => { page = nom; clavier = false }),
        'gauche' + (nom === page ? ' ici' : ''))
      b.append(icone ? dessin(icone) : creer('span', '▲'), tr(nom))
    })
    touche(20, 620, 250, 82, tr('← RETOUR'), () => { ecran.hidden = true; charger() }, '', 24)
    ;({ Boutons: pageBoutons, Couleurs: pageCouleurs, Affichage: pageAffichage, Langue: pageLangue, Alertes: pageAlertes, 'Stream Deck': pageDeck, 'À propos': pageAPropos })[page]()
  }

  document.getElementById('ouvrir-reglages').onclick = async () => {
    liste = await sccp.catalogue()
    reelles = {}
    for (const b of await sccp.boutons()) if (b.combinaison !== undefined) reelles[b.action] = b.combinaison
    saisie = couleurChoisie().slice(1)
    depuisHex(saisie)
    ecran.hidden = false
    dessiner()
  }

  // Le changement de langue réécrit le bouton RÉGLAGES : on repose la pastille ensuite
  auLangue(pastille)
  verifierMaj()
})()
