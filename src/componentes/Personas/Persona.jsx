import { useLazyQuery } from '@apollo/client/react' // Hook de Apollo que permite ejecutar una consulta cuando sea necesario
import { useEffect, useState } from 'react'
import { BUSCAR_PERSONA } from '../../consultas'

function Persona({ personas }) {
    const [obtenerPersona, resultado] = useLazyQuery(BUSCAR_PERSONA) // Dispara la consulta y obtiene un objeto
    const [persona, setPersona] = useState(null) // Guarda el estado de la persona
    
    // Función que ejecuta la consulta
    const mostrarPersona = (nombre) => {
        obtenerPersona({ variables: { nombreBuscar: nombre } })
    }

    // Actualiza el estado local con los datos recibidos
    useEffect(() => {
        if (resultado.data) {
            setPersona(resultado.data.buscarPersona)
        }
    }, [resultado])

    if (!personas || personas.length === 0) {
      return <div>No hay personas registradas aún.</div>
    }

    // Renderizado si existe la persona en la consulta muestra la dirección
    if (persona) {
        return (
            <div>
                <h2> {persona.nombre} </h2>
                <div> {persona.direccion.calle} {persona.direccion.ciudad} </div>
                <div> {persona.numero} </div>
                <button onClick={() => setPersona(null)}> Cancelar </button>
            </div>
        )
    }

    return (
        <div>
            <h2> Personas </h2>
            {personas.map(p =>
                <div key={p.nombre}>
                    {p.nombre} {p.numero}
                    <button onClick={() => mostrarPersona(p.nombre)}> Ver Dirección </button>
                </div>
            )}
        </div>
    )
}

export default Persona