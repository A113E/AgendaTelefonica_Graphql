import { useState } from 'react'

export function useNotificacion() {
  const [mensajeError, setMensajeError] = useState(null)

  function notificar(mensaje) {
    setMensajeError(mensaje)
    setTimeout(() => setMensajeError(null), 5000)
  }

  return { mensajeError, notificar }
}
