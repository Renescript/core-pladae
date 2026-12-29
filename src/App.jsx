import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import LandingPage from './pages/LandingPage';
import WorkshopPage from './pages/WorkshopPage';
import PreciosPage from './pages/PreciosPage';
import HorarioPage from './pages/HorarioPage';
import EnrollmentPage from './pages/EnrollmentPage';
import CopyEnrollmentPage from './pages/CopyEnrollmentPage';
import TestEnrollmentPage from './pages/TestEnrollmentPage';
import CalendarTestPage from './pages/CalendarTestPage';
import PaymentSuccess from './components/Enrollment/PaymentSuccess';
import PaymentFailure from './components/Enrollment/PaymentFailure';
import SpecialSessionPage from './pages/SpecialSessionPage';
import PrivacidadPage from './pages/PrivacidadPage';
import MiCuentaPage from './pages/MiCuentaPage';
import RecuperarClasePage from './pages/RecuperarClasePage';
import { visibleWorkshops as workshops } from './data/workshops';
import PromoBanner from './components/Common/PromoBanner';
import './App.css';

const AccountIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
  </svg>
);

function AppHeader() {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [coursesOpen, setCoursesOpen] = useState(false);

  const handleLogoClick = () => {
    navigate('/');
  };

  const handleWorkshopClick = (slug) => {
    navigate(`/talleres/${slug}`);
    setCoursesOpen(false);
  };

  // No mostrar header en las páginas de enrollment y pago
  const hideHeaderPaths = ['/enrollment', '/copy-enrollment', '/inscripcion', '/calendar-test', '/payment/success', '/payment/failure'];
  if (hideHeaderPaths.includes(location.pathname)) {
    return null;
  }

  return (
    <nav className="nav-main nav-transparent">
      <div className="nav-container-flat">
        <div className="nav-logo" onClick={handleLogoClick}>
          <img src="/gustarte-logo-1.png" alt="Gustarte" className="nav-logo-img" />
        </div>

        <div className="nav-links">
          <a href="#about" className="nav-link">
            Quiénes somos
          </a>

          <div
            className="nav-dropdown"
            onMouseEnter={() => setCoursesOpen(true)}
            onMouseLeave={() => setCoursesOpen(false)}
          >
            <button
              className="nav-link nav-dropdown-trigger"
              onClick={() => setCoursesOpen(!coursesOpen)}
              aria-expanded={coursesOpen}
            >
              Nuestros cursos
              <svg className="nav-dropdown-chevron" width="10" height="6" viewBox="0 0 10 6" fill="none">
                <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            {coursesOpen && (
              <div className="nav-dropdown-menu">
                {workshops.map((w) => (
                  <button
                    key={w.slug}
                    className="nav-dropdown-item"
                    onClick={() => handleWorkshopClick(w.slug)}
                  >
                    {w.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          <a href="#contact" className="nav-link">
            Contacto
          </a>
          <button className="nav-link nav-account-link" onClick={() => navigate('/mi-cuenta')}>
            <AccountIcon />
            Mi cuenta
          </button>
          <button className="nav-cta-btn" onClick={() => navigate('/inscripcion')}>
            Inscríbete
          </button>
        </div>

        <button className="nav-mobile-account" onClick={() => { navigate('/mi-cuenta'); setMobileMenuOpen(false); }}>
          <AccountIcon />
          Mi cuenta
        </button>
        <button
          className="nav-mobile-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="3" y1="6" x2="21" y2="6"/>
            <line x1="3" y1="12" x2="21" y2="12"/>
            <line x1="3" y1="18" x2="21" y2="18"/>
          </svg>
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="nav-mobile-menu">
          <a href="/#about" className="nav-mobile-item" onClick={() => setMobileMenuOpen(false)}>Quiénes somos</a>
          {workshops.map((w) => (
            <button key={w.slug} className="nav-mobile-item nav-mobile-sub" onClick={() => { handleWorkshopClick(w.slug); setMobileMenuOpen(false); }}>
              {w.name}
            </button>
          ))}
          <a href="/#contact" className="nav-mobile-item" onClick={() => setMobileMenuOpen(false)}>Contacto</a>
          <button className="nav-mobile-item" onClick={() => { navigate('/mi-cuenta'); setMobileMenuOpen(false); }}>Mi cuenta</button>
          <button className="nav-cta-btn nav-mobile-cta" onClick={() => { navigate('/inscripcion'); setMobileMenuOpen(false); }}>Inscríbete</button>
        </div>
      )}
    </nav>
  );
}

function AppFooter() {
  const location = useLocation();

  // No mostrar footer en las páginas de enrollment y pago
  const hideFooterPaths = ['/enrollment', '/copy-enrollment', '/inscripcion', '/calendar-test', '/payment/success', '/payment/failure'];
  if (hideFooterPaths.includes(location.pathname)) {
    return null;
  }

  return (
    <footer className="app-footer">
      <div className="footer-container">
        <div className="footer-content">
          <div className="footer-section footer-brand">
            <img src="/logo-update.png" alt="Gustarte" className="footer-logo-img" />
            <p className="footer-description">
              Arte para todos.
            </p>
          </div>
          <div className="footer-section">
            <h4>Contacto</h4>
            <p>contacto@gustarte.cl</p>
            <p>+56 9 2371 8373</p>
            <p>Av. Chacabuco 960, Concepción</p>
            <p>Depto 301 — 3er piso (tocar citófono)</p>
          </div>
          <div className="footer-section">
            <h4>Horarios</h4>
            <p>Lun - Vie: 9:00 - 21:00</p>
            <p>Sáb: 9:00 - 14:00</p>
          </div>
          <div className="footer-section">
            <h4>Síguenos</h4>
            <div className="social-links">
              <a href="#" className="social-link">Instagram</a>
              <a href="#" className="social-link">Facebook</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2024 GUSTARTE. Todos los derechos reservados.</p>
          <p><a href="/mi-cuenta">Mi cuenta</a> · <a href="/reglamento-alumno-2027.pdf" target="_blank" rel="noopener noreferrer">Reglamento del alumno</a> · <a href="/privacidad">Política de privacidad</a></p>
        </div>
      </div>
    </footer>
  );
}

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <PromoBanner />
        <AppHeader />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/talleres/:slug" element={<WorkshopPage />} />
          <Route path="/sesiones/:slug" element={<SpecialSessionPage />} />
          <Route path="/valores" element={<PreciosPage />} />
          <Route path="/precios" element={<Navigate to="/valores" replace />} />
          <Route path="/horario" element={<HorarioPage />} />
          <Route path="/privacidad" element={<PrivacidadPage />} />
          <Route path="/mi-cuenta" element={<MiCuentaPage />} />
          <Route path="/mi-cuenta/recuperar/:id" element={<RecuperarClasePage />} />
          <Route path="/enrollment" element={<EnrollmentPage />} />
          <Route path="/copy-enrollment" element={<CopyEnrollmentPage />} />
          <Route path="/inscripcion" element={<TestEnrollmentPage />} />
          <Route path="/calendar-test" element={<CalendarTestPage />} />
          <Route path="/payment/success" element={<PaymentSuccess />} />
          <Route path="/payment/failure" element={<PaymentFailure />} />
        </Routes>
        <AppFooter />
      </div>
    </BrowserRouter>
  );
}

export default App;
