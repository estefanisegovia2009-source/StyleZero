const express = require("express");

const {
  obtenerDisponibilidad,
  crearTurno,
} = require("../controllers/turnoController");

const router = express.Router();

router.get("/disponibilidad", obtenerDisponibilidad);
router.post("/turnos", crearTurno);

module.exports = router;