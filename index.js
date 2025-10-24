// Crear un servidor GraphQL con Apollo-Server
const { ApolloServer } = require('@apollo/server')
const { startStandaloneServer } = require('@apollo/server/standalone')
const { GraphQLError } = require('graphql')
const mongoose = require('mongoose')
const Persona = require('./models/persona')
const Usuario = require('./models/usuario')
require('dotenv').config()
const jwt = require('jsonwebtoken')

mongoose.set('strictQuery', false)
const MONGODB_URI = process.env.MONGODB_URI
console.log('Conectando a', MONGODB_URI)

// Conexión a MongoDB
mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ Conectado a MongoDB'))
  .catch(error => console.error('❌ Error al conectar con MongoDB:', error.message))

// -------------------------
// ESQUEMA GRAPHQL
// -------------------------
const typeDefs = `
  type Direccion {
    calle: String!
    ciudad: String!
  }

  type Persona {
    nombre: String!
    numero: String
    direccion: Direccion!
    id: ID!
  }

  enum YesNo {
    YES
    NO
  }

  type Usuario {
    nombreUsuario: String!
    amigos: [Persona!]!
    id: ID!
  }

  type Token {
    value: String!
  }

  type Query {
    personaCount: Int!
    obtenerPersonas(numero: YesNo): [Persona!]!
    buscarPersona(nombre: String!): Persona
    yo: Usuario
  }

  type Mutation {
    nuevaPersona(
      nombre: String!
      numero: String
      calle: String!
      ciudad: String!
    ): Persona

    editarNumero(
      nombre: String!
      numero: String!
    ): Persona

    crearUsuario(
      nombreUsuario: String!
    ) : Usuario

    login(
      nombreUsuario: String!
      password: String!
    ) : Token

    nuevoAmigo(
      nombre: String!
    ) : Usuario
  }
`

// -------------------------
// RESOLVERS
// -------------------------
const resolvers = {
  Query: {
    // Total de personas
    personaCount: async () => Persona.collection.countDocuments(),

    // Usuario logeado
    yo: async (root, args, context) => {
        return context.usuarioActual
    },

    // Obtener todas las personas, o filtrar por si tienen número o no
    obtenerPersonas: async (root, args) => {
      const personas = await Persona.find({})
      if (!args.numero) return personas

      return Persona.find({ numero: { $exists: args.numero === 'YES'  }})
    },

    // Buscar una persona por nombre
    buscarPersona: async (root, args) => {
      return await Persona.findOne({ nombre: args.nombre })
    }
  },

  // Mapeo de la dirección
  Persona: {
    direccion: (root) => ({
      calle: root.calle,
      ciudad: root.ciudad
    })
  },

  Mutation: {
    // Crear nueva persona
    nuevaPersona: async (root, args, context) => {
      const personaExiste = await Persona.findOne({ nombre: args.nombre })
      if (personaExiste) {
        throw new GraphQLError('El nombre ya existe en la agenda', {
          extensions: {
            code: 'BAD_USER_INPUT',
            invalidArgs: args.nombre
          }
        })
      }

      // Validar número único si se proporciona
      if (args.numero) {
        const numeroExiste = await Persona.findOne({ numero: args.numero })
        if (numeroExiste) {
          throw new GraphQLError('El número de teléfono debe ser único', {
            extensions: {
              code: 'BAD_USER_INPUT',
              invalidArgs: args.numero
            }
          })
        }
      }

      const persona = new Persona({
        nombre: args.nombre,
        numero: args.numero,
        calle: args.calle,
        ciudad: args.ciudad
      })
      // Verificar si el usuario está logeado
      const usuarioActual = context.usuarioActual

      if (!usuarioActual) {
        throw new GraphQLError('Usuario no autentificado', {
            extensions: {
                code: 'BAD_USER_INPUT'
            }
        })
      }

      try {
        await persona.save()
        usuarioActual.amigos = usuarioActual.amigos.concat(persona) // La persona creada se agrega a la lista de amigos del usuario que lo creó
        await usuarioActual.save()
      } catch (error) {
        throw new UserInputError(error.message, {
            invalidArgs: args
        })
      }
      return persona
    },

    // Editar número de una persona existente
    editarNumero: async (root, args) => {
      const persona = await Persona.findOne({ nombre: args.nombre })
      if (!persona) return null

      persona.numero = args.numero

      try {
        await persona.save()
      } catch (error) {
        throw new UserInputError(error.message, {
            invalidArgs: args
        })
      }
      return persona
    },

    // Crear un nuevo usuario
    crearUsuario: async (root, args) => {
        const usuario = new Usuario({ nombreUsuario: args.nombreUsuario })

        try {
            await usuario.save()
        } catch (error) {
            throw new GraphQLError('Error al crear usuario', {
                extensions: {
                    code: 'BAD_USER_INPUT',
                    invalidArgs: args.nombre,
                    error
                }
            })
        }
        return usuario
    },

    // Login usuario
    login: async (root, args) => {
        const usuario = await Usuario.findOne({ nombreUsuario: args.nombreUsuario })

        if (!usuario || args.password !== 'secret') {
            throw new GraphQLError('Credenciales incorrectas', {
                extensions: {
                    code: 'BAD_USER_INPUT'
                }
            })
        }

        const usuarioToken = {
            nombreUsuario: args.nombreUsuario,
            id: usuario._id
        }

        return { value: jwt.sign(usuarioToken, process.env.JWT_SECRET) }
    },

    nuevoAmigo: async (root, args, { usuarioActual }) => {
        // Comprueba si esa persona ya está en la lista de amigos
        const esAmigo = (persona) => 
            usuarioActual.amigos.map(a => a._id.toString()).includes(persona._id.toString())

        if (!usuarioActual) {
            throw new GraphQLError('credenciales incorrectas', {
                extensions: {
                    code: 'BAD_USER_INPUT'
                }
            })
        }

        // Busca la persona con el argumento recibido
        const persona = await Persona.findOne({ nombre: args.nombre })
        if (esAmigo(persona)) {
            throw new GraphQLError('Esta persona ya es tu amigo', {
                extensions: { code: 'BAD_USER_INPUT' }
            })
        } else {
            usuarioActual.amigos = usuarioActual.amigos.concat(persona)
        }


        try {
            await usuarioActual.save()
        } catch (error) {
            throw new GraphQLError('Error al añadir amigo', {
                code: 'BAD_USER_INPUT',
                invalidArgs: args.nombre,
                error
            })
        }
        return usuarioActual
    }
  }
}

// -------------------------
// CREACIÓN DEL SERVIDOR
// -------------------------
const server = new ApolloServer({
  typeDefs,
  resolvers
})

// -------------------------
// INICIO DEL SERVIDOR
// -------------------------
startStandaloneServer(server, {
  listen: { port: 4000 },
  context: async ({ req, res }) => {
    const auth = req ? req.headers.authorization : null
    if (auth && auth.startsWith('Bearer ')) {
        const decodedToken = jwt.verify(
            auth.substring(7), process.env.JWT_SECRET
        )
        const usuarioActual = await Usuario.findById(decodedToken.id).populate('amigos')
        return { usuarioActual }
    }
  },
}).then(({ url }) => {
  console.log(`🚀 Servidor listo en ${url}`)
})

