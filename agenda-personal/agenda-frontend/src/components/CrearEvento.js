import React, { useState } from "react";
import { formatApiError, formatLocalValidationError, formatNetworkError } from "../utils/errorMessages";

function CrearEvento({ usuarioId, onEventoCreado }){

const [titulo,setTitulo]=useState("")
const [descripcion,setDescripcion]=useState("")
const [fecha,setFecha]=useState("")
const [hora,setHora]=useState("")
const [mensajeError,setMensajeError]=useState("")
const [mensajeExito,setMensajeExito]=useState("")

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/
const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/

if(!usuarioId) return <p>Debes iniciar sesión para crear eventos.</p>

const crearEvento = async ()=>{

setMensajeError("")
setMensajeExito("")

if(!titulo || !fecha || !hora){
setMensajeError(formatLocalValidationError("Completa los campos obligatorios: título, fecha y hora."))
return
}

if(!titulo.trim()){
setMensajeError(formatLocalValidationError("El título no puede estar vacío."))
return
}

if(!DATE_REGEX.test(fecha) || !TIME_REGEX.test(hora)){
setMensajeError(formatLocalValidationError("El formato de fecha u hora no es válido."))
return
}

const hoy = new Date()
hoy.setHours(0,0,0,0)
const fechaEvento = new Date(`${fecha}T00:00:00`)

if(fechaEvento < hoy){
setMensajeError(formatLocalValidationError("No puedes registrar eventos con fecha anterior al día actual."))
return
}

try{

const res = await fetch("http://localhost:3000/api/v1/eventos",{
method:"POST",
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify({
titulo:titulo.trim(),
descripcion,
fecha,
hora,
usuario_id: usuarioId
})
})

const data = await res.json()

if(!res.ok || !data?.id){
setMensajeError(formatApiError(res.status, data?.mensaje, "No se pudo crear el evento."))
return
}

setMensajeExito(`Evento creado correctamente. ID: ${data.id}.`)

setTitulo("")
setDescripcion("")
setFecha("")
setHora("")

if(onEventoCreado) onEventoCreado()

}catch{
setMensajeError(formatNetworkError("Error al intentar crear el evento."))
}

}

return(

<div>

<h2>Crear Evento</h2>

{mensajeError && <p className="mensaje mensaje-error">{mensajeError}</p>}
{mensajeExito && <p className="mensaje mensaje-exito">{mensajeExito}</p>}

<input
placeholder="Titulo"
value={titulo}
onChange={(e)=>setTitulo(e.target.value)}
/>

<br/>

<input
placeholder="Descripcion"
value={descripcion}
onChange={(e)=>setDescripcion(e.target.value)}
/>

<br/>

<input
type="date"
value={fecha}
onChange={(e)=>setFecha(e.target.value)}
/>

<br/>

<input
type="time"
value={hora}
onChange={(e)=>setHora(e.target.value)}
/>

<br/>

<button className="light-btn create-event-btn" onClick={crearEvento}>
Crear Evento
</button>

</div>

)

}

export default CrearEvento