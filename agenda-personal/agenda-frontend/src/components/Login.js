import React,{useState} from "react"
import { formatApiError, formatLocalValidationError, formatNetworkError } from "../utils/errorMessages"

function Login({setUsuario}){

const [correo,setCorreo] = useState("")
const [password,setPassword] = useState("")
const [mensajeError,setMensajeError] = useState("")

const login = async ()=>{

setMensajeError("")

if(!correo.trim() || !password.trim()){
setMensajeError(formatLocalValidationError("Ingresa tu correo y contraseña para iniciar sesión."))
return
}

try{

const res = await fetch("http://localhost:3000/api/v1/login",{
method:"POST",
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify({
correo:correo.trim(),
password
})
})

const data = await res.json()

if(!res.ok){
setMensajeError(formatApiError(res.status, data?.mensaje, "No se pudo iniciar sesión."))
return
}

const usuarioNormalizado = data.usuario || data.user || data

setUsuario({
...usuarioNormalizado,
id: usuarioNormalizado.id ?? usuarioNormalizado.usuario_id ?? usuarioNormalizado.usuarioId,
nombre: usuarioNormalizado.nombre ?? usuarioNormalizado.name
})

}catch{
setMensajeError(formatNetworkError("Error al intentar iniciar sesión."))
}

}

return(

<div className="card">

<h2>Iniciar Sesión</h2>

{mensajeError && <p className="mensaje mensaje-error">{mensajeError}</p>}

<input
placeholder="Correo"
value={correo}
onChange={(e)=>setCorreo(e.target.value)}
/>

<input
type="password"
placeholder="Contraseña"
value={password}
onChange={(e)=>setPassword(e.target.value)}
/>

<button onClick={login}>
Entrar
</button>

</div>

)

}

export default Login