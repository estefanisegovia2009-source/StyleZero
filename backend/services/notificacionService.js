const nodemailer = require("nodemailer");
const twilio = require("twilio");

function crearTransporter() {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_APP_PASSWORD) {
    return null;
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_APP_PASSWORD,
    },
  });
}

function direccionWhatsApp(numero) {
  if (!numero) return null;

  const limpio = String(numero).trim();
  if (limpio.startsWith("whatsapp:")) return limpio;

  return `whatsapp:${limpio.startsWith("+") ? limpio : `+${limpio}`}`;
}

function crearMensaje(turno, esCliente) {
  const precio = Number(turno.precio).toLocaleString("es-AR");

  if (esCliente) {
    return `Hola ${turno.nombre}, tu turno en UrielBarber quedó confirmado.\n\n` +
      `Servicio: ${turno.servicio}\nFecha: ${turno.fecha}\n` +
      `Hora: ${turno.hora}\nPrecio: $${precio}\n\n¡Te esperamos!`;
  }

  return `NUEVO TURNO - URIELBARBER\n\nCliente: ${turno.nombre}\n` +
    `Teléfono: ${turno.telefono}\nEmail: ${turno.email}\n` +
    `Servicio: ${turno.servicio}\nFecha: ${turno.fecha}\n` +
    `Hora: ${turno.hora}\nPrecio: $${precio}`;
}

async function enviarEmailNuevoTurno(turno) {
  const transporter = crearTransporter();
  if (!transporter || !process.env.NOTIFY_EMAIL) return false;

  await transporter.sendMail({
    from: `"UrielBarber" <${process.env.EMAIL_USER}>`,
    to: process.env.NOTIFY_EMAIL,
    subject: `Nuevo turno - ${turno.fecha} ${turno.hora}`,
    text: crearMensaje(turno, false),
  });

  return true;
}

async function enviarWhatsAppNuevoTurno(turno) {
  if (
    !process.env.TWILIO_ACCOUNT_SID ||
    !process.env.TWILIO_AUTH_TOKEN ||
    !process.env.TWILIO_WHATSAPP_FROM ||
    !process.env.BARBER_WHATSAPP
  ) return false;

  const clienteTwilio = twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
  );

  await clienteTwilio.messages.create({
    from: direccionWhatsApp(process.env.TWILIO_WHATSAPP_FROM),
    to: direccionWhatsApp(process.env.BARBER_WHATSAPP),
    body: crearMensaje(turno, false),
  });

  return true;
}

async function enviarEmailConfirmacionCliente(turno) {
  const transporter = crearTransporter();
  if (!transporter || !turno.email) return false;

  await transporter.sendMail({
    from: `"UrielBarber" <${process.env.EMAIL_USER}>`,
    to: turno.email,
    subject: "Tu turno en UrielBarber quedó confirmado",
    text: crearMensaje(turno, true),
  });

  return true;
}

async function enviarWhatsAppConfirmacionCliente(turno) {
  if (
    !process.env.TWILIO_ACCOUNT_SID ||
    !process.env.TWILIO_AUTH_TOKEN ||
    !process.env.TWILIO_WHATSAPP_FROM ||
    !turno.telefono
  ) return false;

  const telefono = String(turno.telefono).replace(/[\s()-]/g, "");
  if (!/^\+\d{10,15}$/.test(telefono)) return false;

  const clienteTwilio = twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
  );

  await clienteTwilio.messages.create({
    from: direccionWhatsApp(process.env.TWILIO_WHATSAPP_FROM),
    to: direccionWhatsApp(telefono),
    body: crearMensaje(turno, true),
  });

  return true;
}

module.exports = {
  enviarEmailNuevoTurno,
  enviarWhatsAppNuevoTurno,
  enviarEmailConfirmacionCliente,
  enviarWhatsAppConfirmacionCliente,
};