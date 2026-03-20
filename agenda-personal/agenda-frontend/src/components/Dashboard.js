import React, { useState } from "react"
import CrearEvento from "./CrearEvento"
import ListaEventos from "./ListaEventos"

function Dashboard({usuario, onLogout}){

const [refreshKey, setRefreshKey] = useState(0)
const usuarioId = usuario?.id ?? usuario?.usuario_id ?? usuario?.usuarioId
const usuarioNombre = usuario?.nombre ?? usuario?.name ?? "Usuario"

const recargarEventos = () => setRefreshKey(k => k + 1)

return(

<div className="container">

<h1>Bienvenido {usuarioNombre}</h1>

<button className="logout-btn light-btn" onClick={onLogout}>
Cerrar sesión
</button>

<CrearEvento usuarioId={usuarioId} onEventoCreado={recargarEventos}/>

<ListaEventos usuario={usuarioId} refreshKey={refreshKey}/>

</div>

)

}

export default Dashboard