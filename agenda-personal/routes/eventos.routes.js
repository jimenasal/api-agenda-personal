const express = require('express');

const router = express.Router();

const eventosController = require('../controllers/eventos.controller');

router.get('/', eventosController.obtenerEventos);

router.post('/', eventosController.crearEvento);

router.put('/:id', eventosController.actualizarEvento);

router.delete('/:id', eventosController.eliminarEvento);

router.patch('/:id/completar', eventosController.completarEvento);

module.exports = router;