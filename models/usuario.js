const mongoose = require('mongoose')

const schema = new mongoose.Schema({
    nombreUsuario: {
        type: String,
        required: true,
        unique: true,
        minLength: 3
    },
    amigos: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Persona'
        }
    ]
})

module.exports = mongoose.model('Usuario', schema)