import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCoursesSchedulesGrid } from '../../services/api';
import { isHiddenCourse } from '../../data/hiddenCourses';
import './HorariosGrid.css';

const WEEK_DAYS = [
  { key: 'monday', short: 'Lunes' },
  { key: 'tuesday', short: 'Martes' },
  { key: 'wednesday', short: 'Miércoles' },
  { key: 'thursday', short: 'Jueves' },
  { key: 'friday', short: 'Viernes' },
  { key: 'saturday', short: 'Sábado' },
];

// Nombre corto y color de cada taller en el horario.
const LOOK_BY_TITLE = {
  'Óleo y Acrílico': { label: 'Óleo y Acrílico', color: '#b85c22' },
  'Acuarela / Ilustración - Dibujo': { label: 'Acuarela e Ilustración', color: '#25807a' },
  'Cerámica - Escultura': { label: 'Cerámica', color: '#f2c71d', ink: '#1a2530' },
  'Arte infantil de verano · Peques (4 a 6 años)': { label: 'Infantil Peques (4 a 6)', color: '#a8328a' },
  'Arte infantil de verano · Kids (7 a 12 años)': { label: 'Infantil Kids (7 a 12)', color: '#5d3fa8' },
  'Fotografía/video': { label: 'Fotografía y video', color: '#5c7a1f' },
  'Cómic': { label: 'Cómic', color: '#4556c9' },
};
const lookFor = (title) => LOOK_BY_TITLE[title] || { label: title, color: '#566579' };

// Clases del afiche enero-febrero 2027 que se coordinan por WhatsApp. Dejan de mostrarse al
// terminar la temporada, o apenas exista ese mismo horario en el admin.
const BY_WHATSAPP_UNTIL = '2027-02-28';
const BY_WHATSAPP = [
  { day: 'thursday', timeSlot: '18:00-20:00', label: 'Óleo y Acrílico', color: '#b85c22' },
  { day: 'tuesday', timeSlot: '12:30-14:30', label: 'Pintura Realista', color: '#6e6e6e' },
  { day: 'friday', timeSlot: '18:00-20:00', label: 'Jornada Libre', color: '#0f7f95' },
];
const whatsappUrl = (text) => `https://wa.me/56923718373?text=${encodeURIComponent(text)}`;

// Bloques del día: juntan clases que parten a horas parecidas (10:00 y 10:30) en una fila.
const BLOCKS = [
  { key: 'morning', label: 'Mañana', until: 12 },
  { key: 'noon', label: 'Mediodía', until: 15 },
  { key: 'afternoon', label: 'Tarde', until: 18 },
  { key: 'evening', label: 'Noche', until: 24 },
];
const startHour = (timeSlot) => parseInt(timeSlot, 10);
const blockOf = (timeSlot) => BLOCKS.find((b) => startHour(timeSlot) < b.until).key;

const toEntries = (courses) =>
  courses
    .flatMap((c) => c.schedules.map((s) => ({ day: s.day, timeSlot: s.timeSlot, ...lookFor(c.name) })))
    .reduce((list, e) => {
      // Peques y Kids a la misma hora es una sola clase para 4 a 12 años.
      const twin = list.find((o) => o.day === e.day && o.timeSlot === e.timeSlot && o.label.startsWith('Infantil') && e.label.startsWith('Infantil'));
      if (twin) Object.assign(twin, { label: 'Infantil (4 a 12)', color: '#d11a55' });
      else list.push(e);
      return list;
    }, []);

const ClassCell = ({ entry }) => {
  const content = (
    <>
      <span className="salon-class-name">{entry.label}</span>
      <span className="salon-class-time">{entry.timeSlot.replace('-', ' a ')}</span>
      {entry.byWhatsapp && <span className="salon-class-time">Consultar por WhatsApp</span>}
    </>
  );
  const style = { backgroundColor: entry.color, color: entry.ink };
  if (!entry.byWhatsapp) return <span className="salon-class" style={style}>{content}</span>;
  const text = `Hola, quiero información de ${entry.label} (${entry.timeSlot.replace('-', ' a ')}).`;
  return <a className="salon-class" style={style} href={whatsappUrl(text)} target="_blank" rel="noreferrer">{content}</a>;
};

const SalonGrid = ({ title, subtitle, entries }) => {
  const blocks = BLOCKS.filter((b) => entries.some((e) => blockOf(e.timeSlot) === b.key));

  return (
    <div className="salon-block">
      <div className="salon-heading">
        <h3 className="salon-title">{title}</h3>
        <p className="salon-subtitle">{subtitle}</p>
      </div>

      <div className="salon-grid-wrap">
        <table className="salon-grid">
          <thead>
            <tr>
              <th className="salon-corner" aria-label="Horario" />
              {WEEK_DAYS.map((d) => <th key={d.key} className="salon-day-header">{d.short}</th>)}
            </tr>
          </thead>
          <tbody>
            {blocks.map((block) => (
              <tr key={block.key}>
                <th className="salon-time">{block.label}</th>
                {WEEK_DAYS.map((d) => (
                  <td key={d.key} className="salon-cell">
                    <div className="salon-cell-stack">
                      {entries
                        .filter((e) => e.day === d.key && blockOf(e.timeSlot) === block.key)
                        .sort((a, b) => a.timeSlot.localeCompare(b.timeSlot))
                        .map((e) => <ClassCell key={`${e.label}-${e.timeSlot}`} entry={e} />)}
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* En el celular: lista por día, sin desplazarse hacia el lado. */}
      <div className="salon-days">
        {WEEK_DAYS.map((d) => {
          const list = entries.filter((e) => e.day === d.key).sort((a, b) => a.timeSlot.localeCompare(b.timeSlot));
          return list.length > 0 && (
            <div key={d.key} className="salon-day">
              <h4 className="salon-day-title">{d.short}</h4>
              {list.map((e) => <ClassCell key={`${e.label}-${e.timeSlot}`} entry={e} />)}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const HorariosGrid = ({ onVerTarifas, onInscribirse, showActions = true }) => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getCoursesSchedulesGrid();
        setCourses(data.filter((c) => c.active !== false && !isHiddenCourse(c.name)));
      } catch (err) {
        console.error('Error al cargar horarios:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const { salonA, salonB } = useMemo(() => {
    const isSalonA = (c) => c.name.toLowerCase().includes('óleo');
    const own = toEntries(courses.filter(isSalonA));
    const season = new Date().toLocaleDateString('en-CA') <= BY_WHATSAPP_UNTIL;
    const extra = season
      ? BY_WHATSAPP.filter((x) => !own.some((e) => e.day === x.day && e.timeSlot === x.timeSlot)).map((x) => ({ ...x, byWhatsapp: true }))
      : [];
    return { salonA: [...own, ...extra], salonB: toEntries(courses.filter((c) => !isSalonA(c))) };
  }, [courses]);

  const handleVerTarifas = () => {
    if (onVerTarifas) return onVerTarifas();
    navigate('/valores');
  };

  const handleInscribirse = () => {
    if (onInscribirse) return onInscribirse();
    navigate('/inscripcion');
  };

  return (
    <section className="horarios-section">
      <div className="horarios-container">
        <header className="horarios-header">
          <h2 className="horarios-title">HORARIOS</h2>
          <p className="horarios-subtitle">ACADEMIA DE ARTES GUSTARTE</p>
        </header>

        {loading ? (
          <p className="horarios-loading">Cargando horarios…</p>
        ) : (
          <>
            {salonA.length > 0 && (
              <SalonGrid title="SALÓN A" subtitle="PINTURA" entries={salonA} />
            )}
            {salonB.length > 0 && (
              <SalonGrid title="SALÓN B" subtitle="TÉCNICAS DE MESA" entries={salonB} />
            )}
          </>
        )}

        {showActions && (
          <div className="horarios-actions">
            <button type="button" className="horarios-cta" onClick={handleVerTarifas}>
              VER VALORES
            </button>
            <button
              type="button"
              className="horarios-cta horarios-cta--primary"
              onClick={handleInscribirse}
            >
              INSCRIBIRSE
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default HorariosGrid;
