import { useState } from 'react';
import { useMutation } from '@apollo/client/react'
import { CREAR_PERSONA } from '../../consultas';
import { OBTENER_PERSONAS } from '../../consultas';

function PersonaForm({ notificar }) {
    // Estados de cada campo del formulario
    const [nombre, setNombre] = useState('')
    const [numero, setNumero] = useState('')
    const [calle, setCalle] = useState('')
    const [ciudad, setCiudad] = useState('')

    // Hook de apollo para hacer mutaciones
    const [ crearPersona ] = useMutation(CREAR_PERSONA, {
        onError: (error) => {
            const mensaje = error.graphQLErrors.map(e => e.mensaje).join('\n')
            notificar(mensaje)
        },
        // Actualiza manualmente la caché (actualiza la consulta obtenerPersonas)
        update: (cache, response) => {
            cache.updateQuery({ query: OBTENER_PERSONAS }, ({ obtenerPersonas }) => {
                return {
                    obtenerPersonas: obtenerPersonas.concat(response.data.nuevaPersona)
                }
            })
        }
    })

    // Controlador de eventos para añadir la persona
    function submit(e) {
        e.preventDefault()

        crearPersona({ variables: { nombre, 
            numero: numero.length > 0 ? numero : undefined,
            calle, 
            ciudad } }) // Las variables de consulta reciben sus valores al hacer la consulta

        // Limpiar los campos del formularios 
        setNombre('')
        setNumero('')
        setCalle('')
        setCiudad('')
    }

    return (
        <div>
            <h2> Añadir Persona </h2>
            <form onSubmit={submit}>
                <div>
                    nombre:
                    <input value={nombre} onChange={({ target }) => setNombre(target.value)} />
                </div>
                <div>
                    numero:
                    <input value={numero} onChange={({ target }) => setNumero(target.value)} />
                </div>
                <div>
                    calle:
                    <input value={calle} onChange={({ target }) => setCalle(target.value)} />
                </div>
                <div>
                    ciudad:
                    <input value={ciudad} onChange={({ target }) => setCiudad(target.value)} />
                </div>
                <button type='submit'> añadir </button>
            </form>
        </div>
    )
}

export default PersonaForm