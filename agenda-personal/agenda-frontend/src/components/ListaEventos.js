import React,{useState,useEffect} from "react"
import { formatApiError, formatLocalValidationError, formatNetworkError } from "../utils/errorMessages"

function ListaEventos({usuario, refreshKey}){

const [eventos,setEventos] = useState([])
const [mensajeError,setMensajeError] = useState("")
const [mensajeExito,setMensajeExito] = useState("")
const [filtroFecha,setFiltroFecha] = useState("")
const [filtroEstado,setFiltroEstado] = useState("todos")
const [editandoId,setEditandoId] = useState(null)
const [eventoEditado,setEventoEditado] = useState({
titulo:"",
descripcion:"",
fecha:"",
hora:"",
status:"pendiente"
})

const normalizarEstado = (valor)=>{
const estado = String(valor || "").toLowerCase()
if(estado === "completado") return "realizado"
return estado || "pendiente"
}

useEffect(()=>{

if(!usuario){
setEventos([])
return
}

const cargarEventos = async ()=>{

setMensajeError("")

const params = new URLSearchParams()

if(filtroFecha) params.append("fecha", filtroFecha)
if(filtroEstado !== "todos") params.append("estado", filtroEstado)

const query = params.toString()
const url = `http://localhost:3000/api/v1/eventos/${usuario}${query ? `?${query}` : ""}`

try{
const res = await fetch(url)
const data = await res.json()

if(!res.ok){
setEventos([])
setMensajeError(formatApiError(res.status, data?.mensaje, "No se pudieron obtener los eventos."))
return
}

setEventos(Array.isArray(data) ? data : [])

}catch{
setEventos([])
setMensajeError(formatNetworkError("No fue posible obtener tus eventos."))
}

}

cargarEventos()

const intervalId = setInterval(cargarEventos, 4000)

return ()=> clearInterval(intervalId)

},[usuario, refreshKey, filtroFecha, filtroEstado])

const completarEvento = async (id)=>{

setMensajeError("")
setMensajeExito("")

try{

const res = await fetch(`http://localhost:3000/api/v1/eventos/${id}/completar`,{
method:"PATCH"
})

const data = await res.json()

if(!res.ok){
setMensajeError(formatApiError(res.status, data?.mensaje, "No se pudo actualizar el estado del evento."))
return
}

setEventos(prev =>
prev.map(e => e.id === id ? { ...e, status:"realizado" } : e)
)

setMensajeExito(data?.mensaje || "Evento marcado como realizado.")

}catch{
setMensajeError(formatNetworkError("Error al intentar marcar el evento como completado."))
}

}

const iniciarEdicion = (evento)=>{
setEditandoId(evento.id)
setEventoEditado({
titulo: evento.titulo || "",
descripcion: evento.descripcion || "",
fecha: evento.fecha || "",
hora: evento.hora || "",
status: normalizarEstado(evento.status)
})
}

const guardarEdicion = async (id)=>{
setMensajeError("")
setMensajeExito("")

if(!eventoEditado.titulo || !eventoEditado.fecha || !eventoEditado.hora){
setMensajeError(formatLocalValidationError("Título, fecha y hora son obligatorios."))
return
}

try{

const res = await fetch(`http://localhost:3000/api/v1/eventos/${id}`,{
method:"PUT",
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify(eventoEditado)
})

const data = await res.json()

if(!res.ok){
setMensajeError(formatApiError(res.status, data?.mensaje, "No se pudo actualizar el evento."))
return
}

setEventos(prev =>
prev.map(e => e.id === id ? { ...e, ...eventoEditado } : e)
)
setEditandoId(null)
setMensajeExito(data?.mensaje || "Evento actualizado correctamente.")

}catch{
setMensajeError(formatNetworkError("Error al intentar actualizar el evento."))
}
}

const eliminarEvento = async (id)=>{
setMensajeError("")
setMensajeExito("")

const confirmar = window.confirm("¿Seguro que quieres eliminar este evento?")

if(!confirmar) return

try{

const res = await fetch(`http://localhost:3000/api/v1/eventos/${id}`,{
method:"DELETE"
})

const data = await res.json()

if(!res.ok){
setMensajeError(formatApiError(res.status, data?.mensaje, "No se pudo eliminar el evento."))
return
}

setEventos(prev => prev.filter(e => e.id !== id))
setMensajeExito(data?.mensaje || "Evento eliminado correctamente.")

}catch{
setMensajeError(formatNetworkError("Error al intentar eliminar el evento."))
}
}

return(

<div className="card eventos-card">

<h2>Mis Eventos</h2>

{mensajeError && <p className="mensaje mensaje-error">{mensajeError}</p>}
{mensajeExito && <p className="mensaje mensaje-exito">{mensajeExito}</p>}

<div className="filtros">
<input
type="date"
value={filtroFecha}
onChange={(e)=>setFiltroFecha(e.target.value)}
/>

<select
value={filtroEstado}
onChange={(e)=>setFiltroEstado(e.target.value)}
>
<option value="todos">Todos los estados</option>
<option value="pendiente">Pendiente</option>
<option value="realizado">Realizado</option>
</select>

<button onClick={()=>{
setFiltroFecha("")
setFiltroEstado("todos")
}}>
Limpiar filtros
</button>
</div>

{eventos.map((evento)=>(

<div className="evento" key={evento.id}>
{editandoId === evento.id ? (
<>
<input
placeholder="Titulo"
value={eventoEditado.titulo}
onChange={(e)=>setEventoEditado(prev => ({...prev, titulo:e.target.value}))}
/>

<input
placeholder="Descripcion"
value={eventoEditado.descripcion}
onChange={(e)=>setEventoEditado(prev => ({...prev, descripcion:e.target.value}))}
/>

<input
type="date"
value={eventoEditado.fecha}
onChange={(e)=>setEventoEditado(prev => ({...prev, fecha:e.target.value}))}
/>

<input
type="time"
value={eventoEditado.hora}
onChange={(e)=>setEventoEditado(prev => ({...prev, hora:e.target.value}))}
/>

<select
value={eventoEditado.status}
onChange={(e)=>setEventoEditado(prev => ({...prev, status:e.target.value}))}
>
<option value="pendiente">Pendiente</option>
<option value="realizado">Realizado</option>
</select>

<div className="evento-acciones">
<button onClick={()=>guardarEdicion(evento.id)}>Guardar</button>
<button onClick={()=>setEditandoId(null)}>Cancelar</button>
</div>
</>
) : (
<>
<strong>{evento.titulo}</strong>
<p>{evento.descripcion}</p>
<p>Fecha: {evento.fecha} - Hora: {evento.hora}</p>
<p>Estado: {normalizarEstado(evento.status)}</p>
<div className="evento-acciones">
<button onClick={()=>iniciarEdicion(evento)}>Editar</button>
{normalizarEstado(evento.status) === "pendiente" && (
<button onClick={()=>completarEvento(evento.id)}>
Marcar como realizado
</button>
)}
<button onClick={()=>eliminarEvento(evento.id)}>
Eliminar
</button>
</div>
</>
)}
</div>

))}

</div>

)

}

export default ListaEventos