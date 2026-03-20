import React, { useState } from "react";
import { formatApiError, formatLocalValidationError, formatNetworkError } from "../utils/errorMessages";

function CrearUsuario({ onUsuarioCreado }){

const [nombre,setNombre]=useState("")
const [correo,setCorreo]=useState("")
const [contrasena,setContrasena]=useState("")
const [mensajeError,setMensajeError]=useState("")
const [mensajeExito,setMensajeExito]=useState("")

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const crearUsuario = async () =>{

setMensajeError("")
setMensajeExito("")

if(!nombre.trim() || !correo.trim() || !contrasena.trim()){
setMensajeError(formatLocalValidationError("Completa todos los campos obligatorios: nombre, correo y contraseña."))
return
}

if(!EMAIL_REGEX.test(correo.trim())){
setMensajeError(formatLocalValidationError("Escribe un correo válido. Ejemplo: nombre@correo.com"))
return
}

if(contrasena.length < 6){
setMensajeError(formatLocalValidationError("La contraseña debe tener al menos 6 caracteres."))
return
}

try{

const res = await fetch("http://localhost:3000/api/v1/usuarios",{
method:"POST",
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify({
nombre:nombre.trim(),
correo:correo.trim(),
contrasena
})
})

const data = await res.json()

if(!res.ok){
setMensajeError(formatApiError(res.status, data?.mensaje, "No se pudo crear la cuenta."))
return
}

setMensajeExito(`Cuenta creada correctamente. Tu ID es ${data.id}.`)

setNombre("")
setCorreo("")
setContrasena("")

if(onUsuarioCreado){
onUsuarioCreado()
}

}catch{
setMensajeError(formatNetworkError("Error al intentar crear la cuenta."))
}

}

return(

<div>

<h2>Crear Usuario</h2>

{mensajeError && <p className="mensaje mensaje-error">{mensajeError}</p>}
{mensajeExito && <p className="mensaje mensaje-exito">{mensajeExito}</p>}

<input
placeholder="Nombre"
value={nombre}
onChange={(e)=>setNombre(e.target.value)}
/>

<br/>

<input
placeholder="Correo"
value={correo}
onChange={(e)=>setCorreo(e.target.value)}
/>

<br/>

<input
placeholder="Contraseña"
type="password"
value={contrasena}
onChange={(e)=>setContrasena(e.target.value)}
/>

<br/>

<button onClick={crearUsuario}>
Crear Usuario
</button>

</div>

)

}

export default CrearUsuario