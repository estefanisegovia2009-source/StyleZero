import { Link } from "react-router-dom";
import { ArrowRight, MapPin, ShoppingBag } from "lucide-react";

function Inicio() {
  return (
    <main className="inicio-page">
      <header className="inicio-header">
        <div className="brand">
          <span className="brand-main">Uriel</span>
          <span className="brand-sub">Reserva Turno con Uriel</span>
        </div>

        <a
          className="location-button"
          href="https://www.google.com/maps/search/?api=1&query=Av.+Gral.+Francisco+Fernández+de+la+Cruz+822,+CABA"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Ver ubicación de Uriel Barber Studio en Google Maps"
        >
          <MapPin size={20} />
        </a>
      </header>

      <section className="hero-section">
        <span className="hero-label">BARBERÍA · BUENOS AIRES</span>

        <div className="hero-actions">
          <Link to="/reservar" className="btn-primary">
            Reservar turno
            <ArrowRight size={22} />
          </Link>

         <p>
          Reservá tu turno con Uriel elegí el servicio que mejor va con vos.
          Cortes, diseño, y barba.
        </p>
          {/*
<Link to="/productos" className="btn-secondary">
  <ShoppingBag size={20} />
  Ver productos
</Link>
*/}
        </div>
      </section>

      <section className="home-info">
       {/* <div className="info-card">
          <span>HORARIO</span>
          <strong>10:00 a 20:30</strong>
        </div>

        <div className="info-card">
          <span>TURNOS</span>
          <strong>Cada 45 minutos</strong>
        </div>

        <div className="info-card">
          <span>SERVICIOS</span>
          <strong>Corte · Diseño · Color</strong>
        </div>*/}
      </section> 
    </main>
  );
}

export default Inicio;
