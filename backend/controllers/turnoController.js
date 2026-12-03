const pool = require("../config/db");

const {
  enviarEmailNuevoTurno,
  enviarWhatsAppNuevoTurno,
  enviarEmailConfirmacionCliente,
  enviarWhatsAppConfirmacionCliente,
} = require("../services/notificacionService");

const HORARIOS = [
  "11:00",
  "11:45",
  "12:30",
  "13:15",
  "14:00",
  "14:45",
  "15:30",
  "16:15",
  "17:00",
  "17:45",
  "18:30",
  "19:15",
];

function fechaHoyArgentina() {
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Argentina/Buenos_Aires",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const valor = (tipo) => partes.find((parte) => parte.type === tipo).value;

  return `${valor("year")}-${valor("month")}-${valor("day")}`;
}

function fechaEsValida(fecha) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha || "")) return false;

  const [anio, mes, dia] = fecha.split("-").map(Number);
  const fechaUTC = new Date(Date.UTC(anio, mes - 1, dia));

  return (
    fechaUTC.getUTCFullYear() === anio &&
    fechaUTC.getUTCMonth() === mes - 1 &&
    fechaUTC.getUTCDate() === dia
  );
}

function diaCerrado(fecha) {
  const dia = new Date(`${fecha}T00:00:00.000Z`).getUTCDay();

  // 0 = domingo; 4 = jueves.
  return dia === 0 || dia === 4;
}

function horaYaPaso(fecha, hora) {
  if (fecha !== fechaHoyArgentina()) return false;

  const ahora = new Date(
    new Date().toLocaleString("en-US", {
      timeZone: "America/Argentina/Buenos_Aires",
    })
  );

  const [horasTurno, minutosTurno] = hora.split(":").map(Number);
  const minutosActuales = ahora.getHours() * 60 + ahora.getMinutes();
  const minutosTurnoTotal = horasTurno * 60 + minutosTurno;

  return minutosTurnoTotal <= minutosActuales;
}

async function obtenerDisponibilidad(req, res) {
  try {
    const { fecha } = req.query;

    if (!fechaEsValida(fecha)) {
      return res.status(400).json({ error: "La fecha no es válida" });
    }

    if (fecha < fechaHoyArgentina()) {
      return res
        .status(400)
        .json({ error: "No se pueden reservar fechas anteriores a hoy" });
    }

    if (diaCerrado(fecha)) {
      return res.json({ fecha, horarios: [] });
    }

    const resultado = await pool.query(
      `SELECT TO_CHAR(hora, 'HH24:MI') AS hora
       FROM turnos
       WHERE fecha = $1
         AND barbero_id = 1
         AND estado <> 'CANCELADO'`,
      [fecha]
    );

    const ocupados = new Set(resultado.rows.map((fila) => fila.hora));
    let horarios = HORARIOS.filter((hora) => !ocupados.has(hora));

    if (fecha === fechaHoyArgentina()) {
      horarios = horarios.filter((hora) => !horaYaPaso(fecha, hora));
    }

    return res.json({ fecha, horarios });
  } catch (error) {
    console.error("Error al obtener disponibilidad:", error);
    return res
      .status(500)
      .json({ error: "Error al obtener disponibilidad" });
  }
}

async function crearTurno(req, res) {
  const { servicio_id, fecha, hora, nombre, telefono, email } = req.body;

  if (!servicio_id || !fecha || !hora || !nombre || !telefono || !email) {
    return res.status(400).json({ error: "Completá todos los datos" });
  }

  if (!fechaEsValida(fecha)) {
    return res.status(400).json({ error: "La fecha no es válida" });
  }

  if (fecha < fechaHoyArgentina()) {
    return res
      .status(400)
      .json({ error: "No se puede reservar una fecha anterior a hoy" });
  }

  if (diaCerrado(fecha)) {
    return res
      .status(400)
      .json({ error: "Los jueves y domingos la barbería está cerrada" });
  }

  if (!HORARIOS.includes(hora)) {
    return res.status(400).json({ error: "El horario no es válido" });
  }

  if (horaYaPaso(fecha, hora)) {
    return res.status(400).json({ error: "Ese horario ya pasó" });
  }

  try {
    const servicioResult = await pool.query(
      `SELECT id, nombre, precio, duracion
       FROM servicios
       WHERE id = $1 AND activo = TRUE`,
      [servicio_id]
    );

    if (servicioResult.rows.length === 0) {
      return res.status(404).json({ error: "Servicio no encontrado" });
    }

    const servicio = servicioResult.rows[0];

    const ocupado = await pool.query(
      `SELECT id
       FROM turnos
       WHERE barbero_id = 1
         AND fecha = $1
         AND hora = $2
         AND estado <> 'CANCELADO'`,
      [fecha, hora]
    );

    if (ocupado.rows.length > 0) {
      return res.status(409).json({ error: "Ese horario ya está reservado" });
    }

    const resultado = await pool.query(
      `INSERT INTO turnos
         (usuario_id, barbero_id, servicio_id, fecha, hora, estado,
          cliente_nombre, cliente_telefono, cliente_email)
       VALUES
         (NULL, 1, $1, $2, $3, 'CONFIRMADO', $4, $5, $6)
       RETURNING *`,
      [servicio_id, fecha, hora, nombre, telefono, email]
    );

    const datosTurno = {
      nombre,
      telefono,
      email,
      fecha,
      hora,
      servicio: servicio.nombre,
      precio: servicio.precio,
    };

    const envios = await Promise.allSettled([
      enviarEmailNuevoTurno(datosTurno),
      enviarWhatsAppNuevoTurno(datosTurno),
      enviarEmailConfirmacionCliente(datosTurno),
      enviarWhatsAppConfirmacionCliente(datosTurno),
    ]);

    function estadoEnvio(resultadoEnvio) {
      return resultadoEnvio.status === "fulfilled" && resultadoEnvio.value
        ? "enviado"
        : "no_enviado";
    }

    if (envios.some((envio) => envio.status === "rejected")) {
      console.error("Error en alguna notificación:", envios);
    }

    return res.status(201).json({
      mensaje: "Turno reservado correctamente",
      turno: resultado.rows[0],
      notificaciones: {
        emailBarbero: estadoEnvio(envios[0]),
        whatsappBarbero: estadoEnvio(envios[1]),
        emailCliente: estadoEnvio(envios[2]),
        whatsappCliente: estadoEnvio(envios[3]),
      },
    });
  } catch (error) {
    console.error("Error al crear el turno:", error);

    if (error.code === "23505") {
      return res
        .status(409)
        .json({ error: "Ese horario acaba de ser reservado" });
    }

    return res.status(500).json({ error: "Error al crear el turno" });
  }
}

module.exports = {
  obtenerDisponibilidad,
  crearTurno,
};