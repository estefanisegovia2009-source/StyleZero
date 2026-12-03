import { useState } from "react";
import { ArrowLeft, Clock, Check } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { addDays, format } from "date-fns";
import { es } from "date-fns/locale";

type Servicio = {
  id: number;
  nombre: string;
  precio: number;
  duracion: string;
};

const servicios: Servicio[] = [
  {
    id: 1,
    nombre: "Corte de Cabello",
    precio: 20000,
    duracion: "45 min",
  },
  {
    id: 2,
    nombre: "Corte + Barba",
    precio: 23000,
    duracion: "45 min",
  },
  {
    id: 3,
    nombre: "Barba",
    precio: 11000,
    duracion: "15 min",
  },
];

function Reservar() {
  const navigate = useNavigate();

  const [paso, setPaso] = useState(1);

  const [servicio, setServicio] = useState<Servicio | null>(null);
  const [fecha, setFecha] = useState("");
  const [hora, setHora] = useState("");

  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [email, setEmail] = useState("");

  const horarios = [
    "10:00",
    "10:45",
    "11:30",
    "12:15",
    "13:00",
    "13:45",
    "14:30",
    "15:15",
    "16:00",
    "16:45",
    "17:30",
    "18:15",
    "19:00",
    "19:45",
  ];
  const hoy = new Date();

const proximosDias = Array.from({ length: 7 }, (_, index) =>
  addDays(hoy, index)
);

function seleccionarFecha(dia: Date) {
  const fechaFormateada = format(dia, "yyyy-MM-dd");
  setFecha(fechaFormateada);
}

  function volver() {
    if (paso === 1) {
      navigate("/");
      return;
    }

    setPaso(paso - 1);
  }

  function continuarServicio() {
    if (!servicio) {
      toast.error("Elegí un servicio");
      return;
    }

    setPaso(2);
  }

  function continuarFecha() {
    if (!fecha) {
      toast.error("Elegí una fecha");
      return;
    }

    setPaso(3);
  }

  function continuarHora() {
    if (!hora) {
      toast.error("Elegí un horario");
      return;
    }

    setPaso(4);
  }

  function confirmarTurno() {
    if (!nombre || !telefono || !email) {
      toast.error("Completá todos los datos");
      return;
    }

    const turno = {
      id: Date.now(),
      servicio,
      fecha,
      hora,
      nombre,
      telefono,
      email,
      estado: "RESERVADO",
    };

    const guardados = JSON.parse(
      localStorage.getItem("turnos") || "[]"
    );

    guardados.push(turno);

    localStorage.setItem(
      "turnos",
      JSON.stringify(guardados)
    );

    toast.success("Turno reservado correctamente");

    setPaso(5);
  }

  return (
    <main className="booking">
      <header className="booking-header">
        <button
          onClick={volver}
          className="round-button"
        >
          <ArrowLeft size={22} />
        </button>

        <div className="booking-title">
          <span>
            {paso <= 4 ? `${paso}/4` : "✓"}
          </span>

          {paso === 1 && "Servicios"}
          {paso === 2 && "Fecha"}
          {paso === 3 && "Horario"}
          {paso === 4 && "Tus datos"}
          {paso === 5 && "Confirmado"}
        </div>

        <div />
      </header>

      <section className="booking-content">

        {/* PASO 1 */}

        {paso === 1 && (
          <>
            <h2>Elegí tu servicio</h2>

            <p className="subtitle">
              Seleccioná el servicio que querés reservar.
            </p>

            <div className="services-list">
              {servicios.map((item) => (
                <article
                  key={item.id}
                  className={
                    servicio?.id === item.id
                      ? "service-card selected"
                      : "service-card"
                  }
                  onClick={() => setServicio(item)}
                >
                  <div>
                    <h3>{item.nombre}</h3>

                    <div className="service-info">
                      <Clock size={17} />

                      <span>{item.duracion}</span>

                      <strong>
                        ${item.precio.toLocaleString("es-AR")}
                      </strong>
                    </div>
                  </div>

                  <div className="service-select">
                    {servicio?.id === item.id ? (
                      <Check size={20} />
                    ) : (
                      "+"
                    )}
                  </div>
                </article>
              ))}
            </div>

            <button
              className="continue-button"
              onClick={continuarServicio}
            >
              Continuar
            </button>
          </>
        )}

        {/* PASO 2 */}

        {paso === 2 && (
          <>
            <h2>Elegí una fecha</h2>

            <p className="subtitle">
              Seleccioná el día en el que querés venir.
            </p>

            <input
              type="date"
              className="input"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
            />

            <button
              className="continue-button"
              onClick={continuarFecha}
            >
              Continuar
            </button>
          </>
        )}

        {/* PASO 3 */}

        {paso === 3 && (
          <>
            <h2>Elegí un horario</h2>

            <p className="subtitle">
              Los turnos son cada 45 minutos.
            </p>

            <div className="hours-grid">
              {horarios.map((item) => (
                <button
                  key={item}
                  className={
                    hora === item
                      ? "hour selected"
                      : "hour"
                  }
                  onClick={() => setHora(item)}
                >
                  <Clock size={18} />

                  {item}
                </button>
              ))}
            </div>

            <button
              className="continue-button"
              onClick={continuarHora}
            >
              Continuar
            </button>
          </>
        )}

        {/* PASO 4 */}

        {paso === 4 && (
          <>
            <h2>Completá tus datos</h2>

            <p className="subtitle">
              Usaremos estos datos para confirmar tu turno.
            </p>

            <div className="form">
              <label>
                Nombre y apellido

                <input
                  type="text"
                  className="input"
                  value={nombre}
                  onChange={(e) =>
                    setNombre(e.target.value)
                  }
                  placeholder="Tu nombre"
                />
              </label>

              <label>
                WhatsApp

                <input
                  type="tel"
                  className="input"
                  value={telefono}
                  onChange={(e) =>
                    setTelefono(e.target.value)
                  }
                  placeholder="11 1234 5678"
                />
              </label>

              <label>
                Email

                <input
                  type="email"
                  className="input"
                  value={email}
                  onChange={(e) =>
                    setEmail(e.target.value)
                  }
                  placeholder="ejemplo@email.com"
                />
              </label>
            </div>

            {servicio && (
              <div className="booking-summary">
                <small>Tu reserva</small>

                <strong>
                  {servicio.nombre}
                </strong>

                <span>
                  {fecha} · {hora}
                </span>

                <strong>
                  ${servicio.precio.toLocaleString("es-AR")}
                </strong>
              </div>
            )}

            <button
              className="continue-button"
              onClick={confirmarTurno}
            >
              Confirmar turno
            </button>
          </>
        )}

        {/* PASO 5 */}

        {paso === 5 && (
          <div className="success-box">
            <div className="success-icon">
              <Check size={34} />
            </div>

            <h2>Turno reservado</h2>

            <p>
              Tu turno con Uriel fue reservado correctamente.
            </p>

            {servicio && (
              <div className="booking-summary">
                <strong>{servicio.nombre}</strong>

                <span>{fecha}</span>

                <span>{hora}</span>

                <span>{nombre}</span>

                <strong>
                  ${servicio.precio.toLocaleString("es-AR")}
                </strong>
              </div>
            )}

            <button
              className="continue-button"
              onClick={() => navigate("/")}
            >
              Volver al inicio
            </button>
          </div>
        )}
      </section>
    </main>
  );
}

export default Reservar;