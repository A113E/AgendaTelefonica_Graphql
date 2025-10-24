function Notificacion({ mensajeError }) {
    if (!mensajeError) return null

    return (
        <div style={{ color: 'red' }}>
            {mensajeError}
        </div>
    )
}

export default Notificacion