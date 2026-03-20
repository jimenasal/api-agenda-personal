const eventos = require('../data/eventos');

// validar fecha
function fechaValida(fecha) {
    const hoy = new Date();
    const fechaIngresada = new Date(fecha);

    hoy.setHours(0,0,0,0);

    return fechaIngresada >= hoy;
}

// GET todos
exports.obtenerEventos = (req, res) => {

    const { fecha, estado } = req.query;

    let resultado = eventos;

    if (fecha) {
        resultado = resultado.filter(e => e.fecha === fecha);
    }

    if (estado) {
        resultado = resultado.filter(e => e.estado === estado);
    }

    res.status(200).json(resultado);
};

// POST crear evento
exports.crearEvento = (req, res) => {

    const { titulo, descripcion, fecha, hora, usuarioId } = req.body;

    if (!titulo || !fecha || !hora || !usuarioId) {
        return res.status(400).json({
            message: "Campos obligatorios faltantes"
        });
    }

    if (!fechaValida(fecha)) {
        return res.status(400).json({
            message: "La fecha no puede ser anterior al día actual"
        });
    }

    const nuevoEvento = {
        id: eventos.length + 1,
        titulo,
        descripcion: descripcion || "",
        fecha,
        hora,
        estado: "pendiente",
        usuarioId
    };

    eventos.push(nuevoEvento);

    res.status(201).json(nuevoEvento);
};

// PUT actualizar evento
exports.actualizarEvento = (req, res) => {

    const { id } = req.params;

    const { titulo, descripcion, fecha, hora, estado } = req.body;

    const evento = eventos.find(e => e.id == id);

    if (!evento) {
        return res.status(404).json({
            message: "Evento no encontrado"
        });
    }

    if (fecha && !fechaValida(fecha)) {
        return res.status(400).json({
            message: "Fecha inválida"
        });
    }

    evento.titulo = titulo || evento.titulo;
    evento.descripcion = descripcion || evento.descripcion;
    evento.fecha = fecha || evento.fecha;
    evento.hora = hora || evento.hora;
    evento.estado = estado || evento.estado;

    res.status(200).json(evento);
};

// DELETE
exports.eliminarEvento = (req, res) => {

    const { id } = req.params;

    const index = eventos.findIndex(e => e.id == id);

    if (index === -1) {
        return res.status(404).json({
            message: "Evento no encontrado"
        });
    }

    eventos.splice(index, 1);

    res.status(200).json({
        message: "Evento eliminado correctamente"
    });
};

// PATCH completar
exports.completarEvento = (req, res) => {

    const { id } = req.params;

    const evento = eventos.find(e => e.id == id);

    if (!evento) {
        return res.status(404).json({
            message: "Evento no encontrado"
        });
    }

    evento.estado = "completado";

    res.status(200).json(evento);
};