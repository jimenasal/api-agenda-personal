import React, { useEffect, useState } from "react";
import Login from "./components/Login";
import CrearUsuario from "./components/CrearUsuario";
import Dashboard from "./components/Dashboard";
import "./App.css";

function App() {

const [usuario,setUsuario] = useState(()=>{
const guardado = localStorage.getItem("usuario")
if(!guardado) return null

try{
return JSON.parse(guardado)
}catch{
localStorage.removeItem("usuario")
return null
}
})
const [registro,setRegistro] = useState(false)

useEffect(()=>{
if(usuario){
localStorage.setItem("usuario", JSON.stringify(usuario))
}else{
localStorage.removeItem("usuario")
}
},[usuario])

const cerrarSesion = ()=>{
setUsuario(null)
setRegistro(false)
localStorage.removeItem("usuario")
}

const irALoginTrasRegistro = ()=>{
setRegistro(false)
}

if(!usuario){

return(

<div className="container">

<h1>Agenda Personal</h1>

{registro ? (

<>
<CrearUsuario onUsuarioCreado={irALoginTrasRegistro}/>
<button className="light-btn create-account-btn" onClick={()=>setRegistro(false)}>
Iniciar sesión
</button>
</>

):(

<>
<Login setUsuario={setUsuario}/>
<button className="light-btn create-account-btn" onClick={()=>setRegistro(true)}>
Crear cuenta
</button>
</>

)}

</div>

)

}

return <Dashboard usuario={usuario} onLogout={cerrarSesion}/>

}

export default App