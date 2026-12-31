const fs = require('fs')
const path = require('path')
const commun = nom => path.join(__dirname, '..', 'commun', nom)
const grpc = require('@grpc/grpc-js')
const loader = require('@grpc/proto-loader')

const api = grpc.loadPackageDefinition(loader.loadSync('sc/game/telemetry/v1/api.proto', {
  includeDirs: [commun('proto')], keepCase: true
})).sc.game.telemetry.v1

// Libellés anglais de StarDeck
const infos = {}
for (const bloc of fs.readFileSync(path.join(__dirname, 'stardeck', 'assets.toml'), 'utf8').split('[[asset]]').slice(1)) {
  const lire = cle => (bloc.match(new RegExp('^' + cle + '\\s*=\\s*"([^"]*)"', 'm')) || [])[1]
  infos[lire('action')] = {
    libelle: lire('label'),
    page: lire('category'),
    confirmer: /^hold_to_confirm\s*=\s*true/m.test(bloc)
  }
}

const anciens = fs.existsSync(commun('boutons.json')) ? JSON.parse(fs.readFileSync(commun('boutons.json'), 'utf8')) : []
const actifsAuDepart = ['toggle_flashlight', 'mobiglas', 'v_starmap', 'visor_wipe']

const client = new api.GameTelemetryService('127.0.0.1:2942', grpc.credentials.createInsecure())
const meta = new grpc.Metadata()
meta.set('authorization', 'Bearer ' + require('../commun/telemetrie').lirePhrase())

client.ListTriggerableActions({}, meta, { deadline: Date.now() + 5000 }, (erreur, reponse) => {
  if (erreur) return console.log('Echec :', erreur.details)
  const boutons = reponse.actions.map(a => {
    const info = infos[a.action_name] || {}
    const ancien = anciens.find(b => b.action === a.action_name)
    return ancien || {
      libelle: info.libelle || a.action_name,
      action: a.action_name,
      page: info.page || a.category,
      actif: actifsAuDepart.includes(a.action_name),
      confirmer: info.confirmer || false
    }
  })
  // Garde les boutons ajoutés à la main ou absents de la liste du jeu
  boutons.push(...anciens.filter(b => !boutons.some(n => n.action === b.action)))
  fs.writeFileSync(commun('boutons.json'), JSON.stringify(boutons, null, 2))
  console.log(boutons.length + ' boutons écrits dans boutons.json')
})