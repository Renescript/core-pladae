import { useParams, useNavigate, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { getWorkshopBySlug, legacySlugRedirects } from '../data/workshops';
import { getCourses } from '../services/api';
import WorkshopPricing from '../components/Landing/WorkshopPricing';
import './WorkshopPage.css';

const IconPencil = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M14.5 4.5l5 5L8 21H3v-5L14.5 4.5z" />
    <path d="M13 6l5 5" />
  </svg>
);

const IconEye = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const IconPalette = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M12 2a10 10 0 0 0 0 20c1.2 0 2.2-1 2.2-2.2 0-.6-.2-1.1-.6-1.5-.4-.4-.6-.9-.6-1.5 0-1.2 1-2.2 2.2-2.2H17a5 5 0 0 0 5-5C22 6.5 17.5 2 12 2z" />
    <circle cx="6.5" cy="11.5" r="1.1" fill="currentColor" stroke="none" />
    <circle cx="9.5" cy="7.5" r="1.1" fill="currentColor" stroke="none" />
    <circle cx="14.5" cy="7.5" r="1.1" fill="currentColor" stroke="none" />
    <circle cx="17.5" cy="11.5" r="1.1" fill="currentColor" stroke="none" />
  </svg>
);

const IconCalendar = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);

const IconClock = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const IconUsers = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const HIGHLIGHT_ICONS = [IconPencil, IconEye, IconPalette];

const WEEKDAY_ORDER = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

const normalizeName = (s) =>
  (s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

// Horarios del taller leídos del admin (/api/v1/courses), igual que /horario e /inscripcion.
// Los horarios cerrados en el admin no vienen en la API, así que desaparecen solos de la página.
// Devuelve null si el curso no se encuentra (se usan los horarios fijos de workshops.js).
const scheduleFromCourse = (course, group = null) =>
  (course.sections || []).flatMap((section) =>
    (section.schedule || []).map((item) => ({
      day: section.weekday,
      start: item.start_time,
      time: `${item.start_time} – ${item.end_time}`,
      group,
    })),
  );

const sortSchedule = (items) =>
  items
    .slice()
    .sort((a, b) => WEEKDAY_ORDER.indexOf(a.day) - WEEKDAY_ORDER.indexOf(b.day) || a.start.localeCompare(b.start))
    .map(({ day, time, group }) => ({ day, time, group }));

// Taller con varios cursos (p. ej. verano Peques/Kids): un mismo horario en ambos
// grupos (el sábado "todos juntos") se muestra una vez, como "Todos".
const mergeGroups = (items) => {
  const byKey = new Map();
  items.forEach((item) => {
    const key = `${item.day}|${item.time}`;
    const prev = byKey.get(key);
    if (prev && prev.group !== item.group) prev.group = 'Todos';
    else if (!prev) byKey.set(key, { ...item });
  });
  return [...byKey.values()];
};

const WorkshopPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();

  const redirectSlug = legacySlugRedirects[slug];
  const workshop = redirectSlug ? null : getWorkshopBySlug(slug);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [slug]);

  // 'loading' mientras se consulta el admin; null si falla o no se encuentra el curso
  const [liveSchedule, setLiveSchedule] = useState('loading');
  // ids de los cursos del admin (para los botones "Inscribir Peques/Kids")
  const [courseIds, setCourseIds] = useState({});
  const workshopName = workshop?.name;
  const groupCourses = workshop?.courses;
  useEffect(() => {
    if (!workshopName) return undefined;
    let cancelled = false;
    setLiveSchedule('loading');
    getCourses()
      .then((courses) => {
        const findCourse = (name) => courses.find((c) => normalizeName(c.title) === normalizeName(name));
        if (cancelled) return;
        if (groupCourses) {
          const found = groupCourses.map((g) => ({ g, course: findCourse(g.name) })).filter((x) => x.course);
          setCourseIds(Object.fromEntries(found.map(({ g, course }) => [g.label, course.id])));
          setLiveSchedule(
            found.length
              ? sortSchedule(mergeGroups(found.flatMap(({ g, course }) => scheduleFromCourse(course, g.label))))
              : null,
          );
          return;
        }
        const course = findCourse(workshopName);
        setLiveSchedule(course ? sortSchedule(scheduleFromCourse(course)) : null);
      })
      .catch(() => {
        if (!cancelled) setLiveSchedule(null);
      });
    return () => {
      cancelled = true;
    };
  }, [workshopName, groupCourses]);

  if (redirectSlug) return <Navigate to={`/talleres/${redirectSlug}`} replace />;
  if (!workshop) return <Navigate to="/" replace />;

  const scheduleLoading = liveSchedule === 'loading';
  const schedule = Array.isArray(liveSchedule) ? liveSchedule : scheduleLoading ? [] : workshop.schedule;

  return (
    <main className="workshop-page">
      <section className="workshop-hero">
        <div className="workshop-hero-text">
          <span className="workshop-kicker">{workshop.season ? `Talleres · ${workshop.season}` : 'Talleres'}</span>

          <h1 className="workshop-title">{workshop.name}</h1>

          <p className="workshop-tagline">{workshop.description}</p>

          <p className="workshop-professor-hero">
            <span className="workshop-professor-prefix">con</span> <strong>{workshop.professor.name}</strong>
          </p>

          <ul className="workshop-highlights">
            {workshop.highlights.map((h, i) => {
              const Icon = HIGHLIGHT_ICONS[i] || IconPalette;
              return (
                <li key={i} className="workshop-highlight">
                  <div className="workshop-highlight-icon">
                    <Icon />
                  </div>
                  <div className="workshop-highlight-content">
                    <h3 className="workshop-highlight-title">{h.title}</h3>
                    <p className="workshop-highlight-text">{h.text}</p>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="workshop-cta-row">
            {groupCourses ? (
              groupCourses.map((g) => (
                <button
                  key={g.label}
                  className="workshop-cta"
                  onClick={() => navigate(courseIds[g.label] ? `/inscripcion?curso=${courseIds[g.label]}` : '/inscripcion')}
                >
                  Inscribir {g.label} <span className="workshop-cta-sub">{g.ages}</span>
                </button>
              ))
            ) : (
              <button className="workshop-cta" onClick={() => navigate('/inscripcion')}>
                Inscribirme
              </button>
            )}
          </div>

          <div className="workshop-info-bar">
            <div className="workshop-info-item">
              <IconCalendar />
              <div className="workshop-info-text">
                <span className="workshop-info-label">Materiales</span>
                <span className="workshop-info-value">{workshop.materials}</span>
              </div>
            </div>
            <div className="workshop-info-item">
              <IconClock />
              <div className="workshop-info-text">
                <span className="workshop-info-label">Duración</span>
                <span className="workshop-info-value">{workshop.duration}</span>
              </div>
            </div>
            <div className="workshop-info-item">
              <IconUsers />
              <div className="workshop-info-text">
                <span className="workshop-info-label">Modalidad</span>
                <span className="workshop-info-value">{workshop.modality}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="workshop-reel-column">
          <div className="workshop-reel-wrapper">
            {workshop.video ? (
              <video
                className="workshop-reel"
                autoPlay
                loop
                playsInline
                controls
                preload="metadata"
                poster={workshop.fallbackImage}
              >
                {workshop.video.webm && (
                  <source src={workshop.video.webm} type="video/webm" />
                )}
                <source src={workshop.video.mp4} type="video/mp4" />
              </video>
            ) : (
              <img
                className="workshop-reel"
                src={workshop.fallbackImage}
                alt={workshop.name}
              />
            )}

            <div className="workshop-reel-sticker">
              <IconUsers />
              <span>
                Clases<br />presenciales
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="workshop-meta">
        <div className="workshop-meta-card">
          <h3 className="workshop-meta-title">Profesor/a</h3>
          <p className="workshop-meta-name">{workshop.professor.name}</p>
          {workshop.professor.bio && (
            <p className="workshop-meta-text">{workshop.professor.bio}</p>
          )}
        </div>

        <div className="workshop-meta-card">
          <h3 className="workshop-meta-title">Horarios</h3>
          <div className="workshop-weekcal" aria-busy={scheduleLoading} style={scheduleLoading ? { opacity: 0.5 } : undefined}>
            {[
              { name: 'Lunes', short: 'Lun' },
              { name: 'Martes', short: 'Mar' },
              { name: 'Miércoles', short: 'Mié' },
              { name: 'Jueves', short: 'Jue' },
              { name: 'Viernes', short: 'Vie' },
              { name: 'Sábado', short: 'Sáb' },
            ].map(({ name, short }) => {
              const dayTimes = schedule.filter((s) => s.day === name);
              const active = dayTimes.length > 0;
              return (
                <div
                  key={name}
                  className={`weekcal-day ${active ? 'weekcal-day--active' : 'weekcal-day--inactive'}`}
                >
                  <span className="weekcal-day-label">{short}</span>
                  {active ? (
                    <ul className="weekcal-times">
                      {dayTimes.map((s, i) => (
                        <li key={i}>
                          {s.group && <span className={`weekcal-group weekcal-group--${normalizeName(s.group)}`}>{s.group}</span>}
                          {s.time}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <span className="weekcal-empty">—</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {groupCourses && (
          <div className="workshop-meta-card">
            <h3 className="workshop-meta-title">Grupos</h3>
            <ul className="workshop-groups">
              {groupCourses.map((g) => (
                <li key={g.label}><strong>{g.label}:</strong> niñas y niños de {g.ages}</li>
              ))}
              <li><strong>Sábado:</strong> todos juntos, de 4 a 12 años</li>
            </ul>
          </div>
        )}

        {workshop.showLearnings && workshop.learnings?.length > 0 && (
          <div className="workshop-meta-card">
            <h3 className="workshop-meta-title">Qué haremos</h3>
            <ul className="workshop-groups">
              {workshop.learnings.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <WorkshopPricing showDiscounts={!groupCourses} courseTitle={groupCourses ? groupCourses[0].name : workshop.name} workshopSchedule={scheduleLoading ? workshop.schedule : schedule} />
    </main>
  );
};

export default WorkshopPage;
