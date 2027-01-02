// Panneau de réglage des touches : les listes viennent de listes.js, écrit par le plugin
let socket, moi, reglage = {}, langue
const listes = window.LISTES
const type = document.body.dataset.type
const cle = type === 'commande' ? 'commande' : 'info'
const el = id => document.getElementById(id)
const envoyer = message => socket?.readyState === 1 && socket.send(JSON.stringify(message))

window.connectElgatoStreamDeckSocket = (port, uuid, evenement, info, infoAction) => {
  moi = uuid
  reglage = JSON.parse(infoAction).payload.settings || {}
  socket = new WebSocket('ws://127.0.0.1:' + port)
  socket.onopen = () => {
    envoyer({ event: evenement, uuid })
    envoyer({ event: 'getGlobalSettings', context: uuid })
  }
  socket.onmessage = m => {
    const e = JSON.parse(m.data)
    if (e.event !== 'didReceiveGlobalSettings' || type === 'commande') return
    const choisie = e.payload.settings.langue
    if (listes?.langues[choisie]) langue = choisie
    dessiner()
  }
  dessiner()
}

// Sans accents ni majuscules, pour la recherche
const simple = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

function groupes (t) {
  if (type !== 'commande') {
    return [['vaisseau', ['nomVaisseau', 'coque', 'hydrogene', 'quantum', 'boost', 'forceG', 'leurres', 'brouillage']],
      ['boucliers', ['boucliers', 'bouclierAvant', 'bouclierArriere', 'bouclierGauche', 'bouclierDroit']],
      ['personnage', ['sante', 'oxygene', 'faim', 'soif', 'tempCorps', 'coeur', 'ivresse', 'portefeuille', 'crimestat']],
      ['lieu', ['lieu', 'juridiction', 'armistice']], ['environnement', ['air', 'temperature', 'pression', 'gravite', 'radiation']],
      ['Flight', ['vitesse', 'altitude', 'hauteur', 'montee', 'cap']],
      ['sautAlertes', ['saut', 'destination', 'distance', 'preparation', 'calibrage', 'alertes']],
      ['contrat', ['objectif', 'tempsContrat', 'objectifs']]]
      .map(([g, cles]) => ({ nom: t[g], choix: cles.map(c => ({ id: c, nom: t[c] })) }))
  }
  return ['On foot', 'Flight', 'Scan', 'Mining', 'Salvage', 'Autres', 'Emotes'].map(c => ({
    nom: t[c],
    choix: listes.commandes.filter(x => x.categorie === c)
      .map(x => ({ id: x.id, nom: x.clavier === null ? x.nom : x.nom + '   ⌨ ' + (x.clavier || t.nonAssigne) }))
      .sort((a, b) => a.nom.localeCompare(b.nom, langue))
  }))
}

function remplir () {
  const cherche = simple(el('recherche')?.value || '')
  const liste = el('choix')
  liste.replaceChildren()
  for (const groupe of groupes(listes.textes[langue])) {
    const trouves = groupe.choix.filter(c => simple(c.nom + ' ' + c.id).includes(cherche))
    if (!trouves.length) continue
    const g = document.createElement('optgroup')
    g.label = groupe.nom
    for (const c of trouves) g.append(new Option(c.nom, c.id, false, c.id === reglage[cle]))
    liste.append(g)
  }
  if (!reglage[cle]) liste.selectedIndex = -1
  liste.querySelector('option:checked')?.scrollIntoView({ block: 'nearest' })
}

function dessiner () {
  if (!listes) {
    document.body.textContent = 'SCCP : liste introuvable. Quittez puis relancez le logiciel Stream Deck.'
    return
  }
  const t = listes.textes[langue]
  for (const n of document.querySelectorAll('[data-texte]')) n.textContent = t[n.dataset.texte]
  if (el('recherche')) el('recherche').placeholder = t.mot
  el('langue')?.replaceChildren(...Object.entries(listes.langues).map(([code, nom]) => new Option(nom, code, false, code === langue)))
  remplir()
  montrerJoysticks()
}

// Le bouton d'inversion demande les deux numéros à échanger
function montrerJoysticks () {
  if (!el('joysticks')) return
  el('joysticks').hidden = reglage.commande !== 'console_joysticks'
  for (const [id, defaut] of [['j1', 1], ['j2', 2]]) {
    const choisi = Number(reglage[id] || defaut)
    el(id).replaceChildren(...[1, 2, 3, 4, 5, 6, 7, 8].map(n => new Option(n, n, false, n === choisi)))
  }
}

// Les commandes suivent la langue du jeu, les informations celle choisie ici
langue = type === 'commande' ? listes?.langueCommandes : listes?.langue
if (listes) {
  el('choix').onchange = () => {
    reglage = { ...reglage, [cle]: el('choix').value }
    envoyer({ event: 'setSettings', context: moi, payload: reglage })
    montrerJoysticks()
  }
  for (const id of ['j1', 'j2']) {
    if (el(id)) {
      el(id).onchange = () => {
        reglage = { ...reglage, [id]: Number(el(id).value) }
        envoyer({ event: 'setSettings', context: moi, payload: reglage })
      }
    }
  }
  if (el('langue')) el('langue').onchange = () => {
    langue = el('langue').value
    envoyer({ event: 'setGlobalSettings', context: moi, payload: { langue } })
    dessiner()
  }
  if (el('recherche')) el('recherche').oninput = remplir
}
dessiner()
