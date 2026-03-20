const express = require("express")
const cors = require("cors")
const fs = require("fs")
const path = require("path")
const admin = require("firebase-admin")

const app = express()

app.use(cors())
app.use(express.json())

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/
const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/

const esTextoVacio = (valor) => !String(valor || "").trim()

const fechaValida = (fecha) => {
if(!DATE_REGEX.test(fecha)) return false
const date = new Date(`${fecha}T00:00:00`)

if(Number.isNaN(date.getTime())) return false

return date.toISOString().slice(0,10) === fecha
}

const horaValida = (hora) => TIME_REGEX.test(hora)

const fechaHoyOFutura = (fecha) => {
const hoy = new Date()
hoy.setHours(0,0,0,0)

const fechaIngresada = new Date(`${fecha}T00:00:00`)
return fechaIngresada >= hoy
}

const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH || path.join(__dirname, "serviceAccountKey.json")

if (!process.env.GOOGLE_APPLICATION_CREDENTIALS && !fs.existsSync(serviceAccountPath)) {
console.error("No se encontró la credencial de Firebase. Agrega serviceAccountKey.json o define GOOGLE_APPLICATION_CREDENTIALS/FIREBASE_SERVICE_ACCOUNT_PATH.")
process.exit(1)
}

if (!admin.apps.length) {
if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
admin.initializeApp({ credential: admin.credential.applicationDefault() })
} else {
const serviceAccount = require(serviceAccountPath)
admin.initializeApp({ credential: admin.credential.cert(serviceAccount) })
}
}

const db = admin.firestore()

const getNextId = async (counterName) => {
const counterRef = db.collection("counters").doc(counterName)

const nextId = await db.runTransaction(async (tx) => {
const snap = await tx.get(counterRef)
const current = snap.exists ? Number(snap.data().lastId || 0) : 0
const nuevo = current + 1
tx.set(counterRef, { lastId: nuevo }, { merge: true })
return nuevo
})

return nextId
}

/* CREAR USUARIO */

app.post("/api/v1/usuarios", async (req,res)=>{

const {nombre,correo,contrasena} = req.body

if(esTextoVacio(nombre) || esTextoVacio(correo) || esTextoVacio(contrasena)){
return res.status(400).json({
mensaje:"Faltan campos obligatorios: nombre, correo y contraseña."
})
}

if(!EMAIL_REGEX.test(correo)){
return res.status(400).json({
mensaje:"El formato del correo no es válido."
})
}

if(String(contrasena).length < 6){
return res.status(400).json({
mensaje:"La contraseña debe tener al menos 6 caracteres."
})
}

try {
const correoNormalizado = correo.trim().toLowerCase()
const usuariosCorreo = await db.collection("usuarios")
.where("correo", "==", correoNormalizado)
.limit(1)
.get()

if(!usuariosCorreo.empty){
return res.status(409).json({
mensaje:"Este correo ya está registrado. Usa otro correo o inicia sesión."
})
}

const nuevoId = await getNextId("usuarios")

await db.collection("usuarios").doc(String(nuevoId)).set({
id: nuevoId,
nombre: nombre.trim(),
correo: correoNormalizado,
contrasena,
creadoEn: admin.firestore.FieldValue.serverTimestamp()
})

res.status(201).json({
mensaje:"Usuario creado correctamente.",
id:nuevoId
})
} catch {
return res.status(500).json({
mensaje:"No se pudo crear la cuenta por un error interno del servidor."
})
}

})

/* LOGIN */

app.post("/api/v1/login", async (req,res)=>{

const {correo,password} = req.body

if(esTextoVacio(correo) || esTextoVacio(password)){
return res.status(400).json({
mensaje:"Ingresa correo y contraseña para continuar."
})
}

try {
const correoNormalizado = correo.trim().toLowerCase()
const usuarios = await db.collection("usuarios")
.where("correo", "==", correoNormalizado)
.limit(1)
.get()

if(usuarios.empty){
return res.status(401).json({
mensaje:"Correo o contraseña incorrectos."
})
}

const usuario = usuarios.docs[0].data()

if(usuario.contrasena !== password){
return res.status(401).json({
mensaje:"Correo o contraseña incorrectos."
})
}

res.json({
id: usuario.id,
nombre: usuario.nombre,
correo: usuario.correo
})
} catch {
return res.status(500).json({
mensaje:"No se pudo iniciar sesión por un error interno del servidor."
})
}

})

/* CREAR EVENTO */

app.post("/api/v1/eventos", async (req,res)=>{

const {titulo,descripcion,fecha,hora,usuario_id} = req.body

if(esTextoVacio(titulo) || esTextoVacio(fecha) || esTextoVacio(hora) || !usuario_id){
return res.status(400).json({
mensaje:"Faltan campos obligatorios: título, fecha, hora y usuario."
})
}

if(!fechaValida(fecha) || !horaValida(hora)){
return res.status(400).json({
mensaje:"El formato de fecha u hora no es válido."
})
}

if(!fechaHoyOFutura(fecha)){
return res.status(400).json({
mensaje:"La fecha del evento no puede ser anterior al día actual."
})
}

try {
const usuarioRef = db.collection("usuarios").doc(String(usuario_id))
const usuario = await usuarioRef.get()

if(!usuario.exists){
return res.status(404).json({
mensaje:"El usuario no existe. Inicia sesión nuevamente."
})
}

const nuevoId = await getNextId("eventos")

await db.collection("eventos").doc(String(nuevoId)).set({
id: nuevoId,
titulo: titulo.trim(),
descripcion: descripcion || "",
fecha,
hora,
usuario_id: Number(usuario_id),
estado: "pendiente",
creadoEn: admin.firestore.FieldValue.serverTimestamp()
})

res.status(201).json({
mensaje:"Evento creado correctamente.",
id:nuevoId
})
} catch {
return res.status(500).json({
mensaje:"No se pudo crear el evento por un error interno del servidor."
})
}

})

/* EVENTOS POR USUARIO */

app.get("/api/v1/eventos/:usuario", async (req,res)=>{

const usuario=Number(req.params.usuario)
const { fecha, estado } = req.query

try {
const snap = await db.collection("eventos")
.where("usuario_id", "==", usuario)
.get()

let result = snap.docs.map((doc) => {
const data = doc.data()
return {
id: data.id,
titulo: data.titulo,
descripcion: data.descripcion,
fecha: data.fecha,
hora: data.hora,
usuario_id: data.usuario_id,
status: data.estado
}
})

if(fecha){
result = result.filter((e) => e.fecha === fecha)
}

if(estado){
if(estado === "realizado"){
result = result.filter((e) => e.status === "realizado" || e.status === "completado")
}else{
result = result.filter((e) => e.status === estado)
}
}

result.sort((a,b) => {
if(a.fecha === b.fecha) return a.hora.localeCompare(b.hora)
return a.fecha.localeCompare(b.fecha)
})

res.json(result)
} catch {
return res.status(500).json({
mensaje:"No se pudieron obtener los eventos por un error interno del servidor."
})
}

})

/* ACTUALIZAR EVENTO */

app.put("/api/v1/eventos/:id", async (req,res)=>{

const id=req.params.id
const {titulo,descripcion,fecha,hora,status,estado}=req.body
const estadoRecibido = status ?? estado
const estadoNormalizado = estadoRecibido === "realizado" ? "completado" : estadoRecibido
const estadosPermitidos = ["pendiente","completado"]

if(titulo !== undefined && esTextoVacio(titulo)){
return res.status(400).json({
mensaje:"Datos no válidos: el título no puede estar vacío."
})
}

if(fecha !== undefined){
if(!fechaValida(fecha) || !fechaHoyOFutura(fecha)){
return res.status(400).json({
mensaje:"Datos no válidos: la fecha debe ser válida y no anterior al día actual."
})
}
}

if(hora !== undefined && !horaValida(hora)){
return res.status(400).json({
mensaje:"Datos no válidos: el formato de hora es incorrecto."
})
}

if(estadoNormalizado !== undefined && !estadosPermitidos.includes(estadoNormalizado)){
return res.status(400).json({
mensaje:"Datos no válidos: el estado debe ser pendiente o completado."
})
}

const campos = []
const valores = []

if(titulo !== undefined){
campos.push("titulo=?")
valores.push(titulo.trim())
}

if(descripcion !== undefined){
campos.push("descripcion=?")
valores.push(descripcion)
}

if(fecha !== undefined){
campos.push("fecha=?")
valores.push(fecha)
}

if(hora !== undefined){
campos.push("hora=?")
valores.push(hora)
}

if(estadoNormalizado !== undefined){
campos.push("estado=?")
valores.push(estadoNormalizado)
}

if(campos.length === 0){
return res.status(400).json({mensaje:"No hay campos para actualizar"})
}

try {
const eventoRef = db.collection("eventos").doc(String(id))
const evento = await eventoRef.get()

if(!evento.exists){
return res.status(404).json({
mensaje:"Evento no encontrado."
})
}

const payload = {}

for(let i = 0; i < campos.length; i += 1){
const campo = campos[i].replace("=?", "")
payload[campo] = valores[i]
}

await eventoRef.update(payload)

res.json({mensaje:"Evento actualizado correctamente."})
} catch {
return res.status(500).json({
mensaje:"No se pudo actualizar el evento por un error interno del servidor."
})
}

})

/* ELIMINAR EVENTO */

app.delete("/api/v1/eventos/:id", async (req,res)=>{

const id = req.params.id

try {
const eventoRef = db.collection("eventos").doc(String(id))
const evento = await eventoRef.get()

if(!evento.exists){
return res.status(404).json({mensaje:"Evento no encontrado"})
}

await eventoRef.delete()

res.json({mensaje:"Evento eliminado correctamente."})
} catch {
return res.status(500).json({
mensaje:"No se pudo eliminar el evento por un error interno del servidor."
})
}

})

/* MARCAR EVENTO COMO COMPLETADO */

app.patch("/api/v1/eventos/:id/completar", async (req,res)=>{

const id = req.params.id

try {
const eventoRef = db.collection("eventos").doc(String(id))
const evento = await eventoRef.get()

if(!evento.exists){
return res.status(404).json({
mensaje:"Evento no encontrado."
})
}

const eventoData = evento.data()

if(eventoData.estado === "completado"){
return res.status(400).json({
mensaje:"Estado no válido: este evento ya está marcado como completado."
})
}

await eventoRef.update({ estado: "completado" })

res.json({mensaje:"Evento marcado como completado correctamente."})
} catch {
return res.status(500).json({
mensaje:"No se pudo actualizar el evento por un error interno del servidor."
})
}

})

app.listen(3000,()=>{
console.log("Servidor corriendo en http://localhost:3000")
})