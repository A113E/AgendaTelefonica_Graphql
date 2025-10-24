import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'

// Importaciones Apollo Client
import { 
  ApolloClient, // Objeto principal del cliente
  createHttpLink,  // Define como se conecta el sevidor (HTTP o HTTPS)
  InMemoryCache, // Sistema de caché de Apollo
} from '@apollo/client'

import {
  ApolloProvider, // Envuelve a la aplicacion con el cliente
} from '@apollo/client/react'

import { setContext } from '@apollo/client/link/context'

// Para establecer el token en el encabezado para cada solicitud al servidor
const authLink = setContext((_, {headers}) => {
  const token = localStorage.getItem('Token de usuario')
  return {
    headers: {
      ...headers,
      authorization: token ? `Bearer ${token}` : null
    }
  }
})

const httpLink = createHttpLink({
      uri: 'http://localhost:4000'
})

// Configuración del cliente Apollo
const client = new ApolloClient({
  cache: new InMemoryCache(), // Configura un almacenamiento temporal en memoria RAM para guardar las respuestas de las consultas GraphQL
  link: authLink.concat(httpLink)
})


createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ApolloProvider client={client}>
    <App />
    </ApolloProvider>
  </StrictMode>,
)
