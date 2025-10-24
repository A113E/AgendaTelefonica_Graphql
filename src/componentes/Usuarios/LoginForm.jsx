import { useEffect, useState } from 'react';
import { useMutation } from '@apollo/client/react';
import { INICIAR_SESION } from '../../consultas';

function LoginForm({ notificar, setToken }) {
    const [nombreUsuario, setNombreUsuario] = useState('')
    const [password, setPassword] = useState('')

    const [ login, resultado ] = useMutation(INICIAR_SESION, {
        onError: (error) => {
            notificar(error.graphQLErrors[0].message)
        }
    })

    // Guardar el valor del token en el estado del componente App y en el almacenamiento local
    useEffect(() => {
        if (resultado.data) {
            const token = resultado.data.login.value
            setToken(token)
            localStorage.setItem('Token de usuario', token)
        }
    }, [resultado.data]) // eslint-disable-line

    // Función para logear usuario
    async function submit(e) {
        e.preventDefault()

        login({ variables: { nombreUsuario, password } })
    }

    return (
        <div>
            <h2> Iniciar Sesión </h2>
            <form onSubmit={submit}>
                <div>
                    Nombre de usuario:
                    <input value={nombreUsuario}  autoComplete='nombreUsuario' onChange={({ target }) => setNombreUsuario(target.value)} />
                </div>
                <div>
                    Contraseña:
                    <input type='password' value={password} autoComplete='password' onChange={({ target }) => setPassword(target.value)} />
                </div> 
                <button type='submit'> inciar </button>
            </form>
        </div>
    )
}

export default LoginForm