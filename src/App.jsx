import { useApolloClient, useQuery } from '@apollo/client/react'
import Persona from './componentes/Personas/Persona'
import PersonaForm from './componentes/Personas/PersonaForm'
import NumeroForm from './componentes/Numeros/NumeroForm'
import Notificacion from './componentes/Otros/Notificacion'
import { OBTENER_PERSONAS } from './consultas'
import { useNotificacion } from './hooks/notificacion'
import { useState, useEffect } from 'react'
import LoginForm from './componentes/Usuarios/LoginForm'

function App() {
  // Estados
  const { mensajeError, notificar } = useNotificacion()
  const [token, setToken] = useState(null)

  // Efecto para obtener el token al recargar la pagina
  useEffect(() => {
    const tokenGuardado = localStorage.getItem('Token de usuario')
    if (tokenGuardado) {
      setToken(tokenGuardado)
    }
  }, [])

  // Obtener la consulta
  const resultado = useQuery(OBTENER_PERSONAS)
  const cliente = useApolloClient() // Reestablecer la caché al cerrar sesión

  // Manejo de cargas
  if (resultado.loading) {
    return <div> Cargando personas... </div>
  }
  if (resultado.error) {
    return <div> Error al obtener las personas </div>
  }

  // Función para cerrar sesión
  function logout() {
    setToken(null) // Limpia el token del componente
    localStorage.clear() // Limpia el token del estado local
    cliente.resetStore() // Limpia el token del cliente
  }

  // Si token no esta definido renderiza el componente Login
  if(!token) {
    return (
      <>
      <Notificacion mensajeError={mensajeError} />
      <LoginForm setToken={setToken} notificar={notificar} />
      </>
    )
  }

  return (
    <div>
      <h1> Agenda Telefónica App </h1>
      <Notificacion mensajeError={mensajeError} />
      <Persona personas={resultado.data.obtenerPersonas} />
      <button onClick={logout}> cerrar sesión </button>
      <PersonaForm notificar={notificar}/>
      <NumeroForm />
    </div>
  )
}

export default App
