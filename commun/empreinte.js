// Empreinte courte d'un texte : permet de reconnaître l'anglais d'origine sans embarquer les textes du jeu
const crypto = require('crypto')
module.exports = texte => crypto.createHash('sha1').update(texte).digest('hex').slice(0, 12)
