const mongoose = require('mongoose')

const schema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true,
        unique: true,
        minLength: 5
    },
    numero: {
        type: String,
        minLength: 5
    },
    calle: {
        type: String,
        required: true,
        minLength: 5
    },
    ciudad: {
        type: String,
        required: true,
        minLength: 3
    }
})

module.exports = mongoose.model('Persona', schema)