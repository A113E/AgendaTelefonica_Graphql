import { gql } from '@apollo/client'

// Consulta query para obtener las personas
export const OBTENER_PERSONAS = gql`
query {
obtenerPersonas {
nombre
numero
id
}
}
`

// Consulta para buscar una persona por su nombre y mostrar la direccion
export const BUSCAR_PERSONA = gql`
query buscarPersonaPorNombre($nombreBuscar: String!) {
buscarPersona(nombre: $nombreBuscar) {
nombre
numero
id
direccion {
calle
ciudad
}
}
}
`

// Mutación para crear una persona
export const CREAR_PERSONA = gql`
mutation crearPersona($nombre: String!, $numero: String!, $calle: String!, $ciudad: String!)
{
nuevaPersona(
nombre: $nombre,
numero: $numero,
calle: $calle,
ciudad: $ciudad
) {
id
nombre
numero
direccion {
calle
ciudad
}
}
}
`

// Mutación para editar un numero de telefono
export const EDITAR_NUMERO = gql`
mutation editarNumero($nombre: String!, $numero: String!) {
editarNumero(nombre: $nombre, numero: $numero) {
nombre
numero
direccion {
calle
ciudad
}
id
}
}
`

// Consulta para login usuario
export const INICIAR_SESION = gql`
mutation iniciarSesion($nombreUsuario: String!, $password: String!) {
login(nombreUsuario: $nombreUsuario, password: $password) { 
value
}
}
`