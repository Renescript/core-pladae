import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCourses } from '../../services/api';
import { isHiddenCourse } from '../../data/hiddenCourses';
const CoursesShowcase = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Foto, página de "Más info", nombre corto y etiqueta de cada curso, según su título.
  const courseInfo = (courseTitle) => {
    const t = courseTitle.toLowerCase();
    if (t.includes('verano') && t.includes('peques')) {
      return { image: '/cursos/verano-peques-3.jpg', slug: 'arte-infantil-verano', name: 'Arte infantil de verano', tag: 'Peques · 4 a 6 años', text: 'Pintura, grabado y escultura en enero y febrero. Todos los niveles.' };
    }
    if (t.includes('verano') && t.includes('kids')) {
      return { image: '/cursos/verano-kids-2.jpg', slug: 'arte-infantil-verano', name: 'Arte infantil de verano', tag: 'Kids · 7 a 12 años', text: 'Pintura, grabado y escultura en enero y febrero. Todos los niveles.' };
    }
    if (t.includes('óleo') || t.includes('oleo') || t.includes('acrílico')) return { image: '/oleo.jpg', slug: 'oleo-y-acrilico' };
    if (t.includes('acuarela') || t.includes('dibujo') || t.includes('ilustración')) return { image: '/acuarela.jpg', slug: 'acuarela-dibujo' };
    if (t.includes('escultura') || t.includes('cerámica') || t.includes('ceramica')) return { image: '/escultura.jpg', slug: 'ceramica-escultura' };
    if (t.includes('infantil')) return { image: '/cursos/arte-infantil-2.jpg', slug: 'arte-infantil' };
    if (t.includes('cómic') || t.includes('comic')) return { image: '/comic.jpg', slug: 'comic' };
    if (t.includes('fotograf')) return { image: '/cursos/fotografia.jpg', name: 'Fotografía y video', text: 'Laboratorio permanente de fotografía, video y edición. Con tu celular o cualquier cámara.' };
    return { image: '/gus4.jpeg' };
  };

  // Descripción sin emojis ni el "Impartido por…" (la profe ya va abajo).
  const cleanDescription = (text) =>
    String(text || '')
      .split(/\n|Impartido por/i)[0]
      .replace(/\p{Extended_Pictographic}|‍|️/gu, '')
      .trim();

  // Duración de la sesión según el primer horario del curso (p. ej. "1,5 hrs por sesión").
  const sessionLength = (course) => {
    const slot = course.sections?.[0]?.schedule?.[0];
    if (!slot?.start_time || !slot?.end_time) return null;
    const toMin = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
    const hours = (toMin(slot.end_time) - toMin(slot.start_time)) / 60;
    if (!(hours > 0)) return null;
    return `${String(hours).replace('.', ',')} ${hours === 1 ? 'hr' : 'hrs'} por sesión`;
  };

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoading(true);
        const data = await getCourses();
        setCourses(
          [...data]
            .filter((c) => c.active !== false && !isHiddenCourse(c.title))
            // El taller de verano primero (es la campaña de ahora); el resto por id.
            .sort((a, b) => (Number(!!b.available_until) - Number(!!a.available_until)) || a.id - b.id)
        );
        setError(null);
      } catch (err) {
        console.error('Error al cargar cursos:', err);
        setError('No se pudieron cargar los cursos');
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  const renderHeader = () => (
    <div className="courses-header">
      <p className="courses-label">TALLERES DISPONIBLES</p>
      <h2 className="courses-title">Nuestros Cursos</h2>
    </div>
  );

  if (loading) {
    return (
      <section className="courses-section">
        {renderHeader()}
        <div className="loading-message">
          <div className="spinner"></div>
          <p>Cargando cursos...</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="courses-section">
        {renderHeader()}
        <div className="error-message">
          <p>{error}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="courses-section">
      <div className="courses-container">
        {renderHeader()}

        <div className="courses-grid">
          {courses.map((course) => {
            const instructor = course.sections?.[0]?.teacher_name || 'Por asignar';
            const info = courseInfo(course.title);
            const length = sessionLength(course);

            return (
              <article key={course.id} className="showcase-card">
                <div className="course-image-container">
                  <img
                    src={info.image}
                    alt={info.name || course.title}
                    className="course-image"
                    loading="lazy"
                  />
                  {info.tag && <span className="course-tag">{info.tag}</span>}
                </div>
                <div className="course-content">
                  <h3 className="course-name">{info.name || course.title}</h3>
                  <p className="course-description">
                    {info.text || cleanDescription(course.description) || 'Aprende técnicas artísticas con instructores profesionales.'}
                  </p>
                  <div className="course-meta">
                    <span className="course-meta-item">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                        <circle cx="12" cy="7" r="4"/>
                      </svg>
                      {instructor}
                    </span>
                    {length && <span className="course-meta-item">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10"/>
                        <polyline points="12,6 12,12 16,14"/>
                      </svg>
                      {length}
                    </span>}
                  </div>
                  <div className="showcase-cta-row">
                    {info.slug && (
                      <button
                        className="showcase-cta showcase-cta--secondary"
                        onClick={() => navigate(`/talleres/${info.slug}`)}
                      >
                        Más info
                      </button>
                    )}
                    <button className="showcase-cta" onClick={() => navigate(`/inscripcion?curso=${course.id}`)}>
                      Inscríbete
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default CoursesShowcase;
