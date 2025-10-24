import { useEffect, useState } from 'react';
import { useMutation } from '@apollo/client/react';

import { EDITAR_NUMERO } from '../../consultas';

function NumeroForm({ notificar }) {
    // Estados para los campos del formulario
    const [nombre, setNombre] = useState('')
    const [numero, setNumero] = useState('')

    // Hook para usar la consulta
    const [ cambiarNumero, resultado ] = useMutation(EDITAR_NUMERO, {
        onError: (error) => {
            const mensaje = error.graphQLErrors.map(e => e.mensaje).join('\n')
            notificar(mensaje)
        }
    })

    // Manejar el error si no exite el nombre de una persona
    useEffect(() => {
        if (resultado.data && resultado.data.editarNumero === null) {
            notificar(`Persona con nombre "${nombre}" no encontrada`)
        }
    }, [resultado.data]) // eslint-disable-line 

    // Manejador de evento para cambiar el numero
    function submit(e) {
        e.preventDefault()

        cambiarNumero({ variables: { nombre, numero } })

        setNombre('')
        setNumero('')
    }

    return (
        <div>
            <h2> Cambiar Número </h2>
            <form onSubmit={submit}>
                <div>
                    nombre:
                    <input value={nombre} onChange={({ target }) => setNombre(target.value)} />
                </div>
                <div>
                    numero:
                    <input value={numero} onChange={({ target }) => setNumero(target.value)} />
                </div>
                <button type='submit'> cambiar </button>
            </form>
        </div>
    )
}

export default NumeroForm