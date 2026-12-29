import { useState } from 'react';
import EditableClassList from './EditableClassList';

const EditableScheduleCalendar = ({
  technique,
  frequency,
  weeklyPlan,
  selectedSchedules,
  durationMonths,
  classDates,
  classSectionIds = [],
  originalClassDates,
  skippedDates = [],
  canContinue = true,
  onClassDatesChange,
  onValidationChange,
  onContinue,
  onBack
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const totalClasses = classDates.length;
  const isTrialClass = weeklyPlan?.weekly_classes === 1 && weeklyPlan?.number_of_classes === 1;

  const dayTranslations = {
    'Monday': 'Lunes',
    'Tuesday': 'Martes',
    'Wednesday': 'Miércoles',
    'Thursday': 'Jueves',
    'Friday': 'Viernes',
    'Saturday': 'Sábado',
    'Sunday': 'Domingo',
    'monday': 'Lunes',
    'tuesday': 'Martes',
    'wednesday': 'Miércoles',
    'thursday': 'Jueves',
    'friday': 'Viernes',
    'saturday': 'Sábado',
    'sunday': 'Domingo'
  };

  const translateDay = (day) => dayTranslations[day] || day;

  return (
    <div className="step-container">
      <div className="step-header">
        <h2>Resumen de tus clases</h2>
      </div>

      <div className="summary-card summary-card--no-hover">
        {/* <h3 className="summary-title">Tu plan</h3> */}
        {/* <div className="summary-underline"></div> */}

        <div className="summary-rows">
          <div className="summary-row">
            <span className="row-label">Técnica</span>
            <span className="row-value">{technique?.name}</span>
          </div>
            <div className="summary-row">
            <span className="row-label">Frecuencia</span>
            <span className="row-value">
              {isTrialClass ? '1 clase' : `${frequency} ${frequency === 1 ? 'vez' : 'veces'} por semana`}
            </span>
          </div>
          {!isTrialClass && (
            <>
              <div className="summary-row">
                <span className="row-label">Duración</span>
                <span className="row-value">{durationMonths} {durationMonths === 1 ? 'mes' : 'meses'}</span>
              </div>
              <div className="summary-row">
                <span className="row-label">Total de clases</span>
                <span className="row-value">{totalClasses} clases</span>
              </div>
            </>
          )}
          {selectedSchedules.map((schedule, index) => (
            <div key={index} className="summary-row">
              <span className="row-label">{index === 0 ? 'Horario' : ''}</span>
              <div className="row-value schedule-value">
                <span className="schedule-main">{translateDay(schedule.dayOfWeek)} {schedule.timeSlot}</span>
                <span className="schedule-teacher">{schedule.teacher}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="summary-dates-section">
          <div className="dates-header">
            <span className="dates-title">Fechas de tus clases</span>
            <button
              type="button"
              className="edit-dates-btn"
              onClick={() => setIsEditing(!isEditing)}
            >
              {isEditing ? 'Ocultar editor' : 'Editar recuperaciones'}
            </button>
          </div>
          <div className="dates-grid">
            {classDates.map((date, index) => {
              const dateObj = new Date(date + 'T00:00:00');
              const day = dateObj.getDate();
              const month = dateObj.toLocaleDateString('es-CL', { month: 'short' }).toUpperCase().replace('.', '');
              return (
                <div key={index} className="date-item">
                  <span className="date-day">{day}</span>
                  <span className="date-month">{month}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {isEditing && (
        <EditableClassList
          classDates={classDates}
          classSectionIds={classSectionIds}
          originalClassDates={originalClassDates}
          selectedSchedules={selectedSchedules}
          onClassDatesChange={onClassDatesChange}
          onValidationChange={onValidationChange}
          onClose={() => setIsEditing(false)}
        />
      )}

      {skippedDates.length > 0 && (
        <p className="schedule-skipped-note" style={{ fontSize: '0.9rem', opacity: 0.8 }}>
          Saltamos {skippedDates.length === 1 ? 'la clase del' : 'las clases del'}{' '}
          {skippedDates.map(d => new Date(d + 'T00:00:00').toLocaleDateString('es-CL', { day: 'numeric', month: 'short' })).join(', ')}
          {' '}porque no había cupos o la academia está cerrada, y corrimos {skippedDates.length === 1 ? 'esa clase' : 'esas clases'} a la siguiente fecha disponible.
        </p>
      )}

      <div className="step-actions">
        <button type="button" className="btn-secondary" onClick={onBack}>Volver</button>
        <button type="button" className="btn-primary" onClick={onContinue} disabled={!canContinue}>
          Continuar
        </button>
      </div>
      {!canContinue && (
        <p className="schedule-invalid-note" role="alert" style={{ color: '#8a1c13', fontSize: '0.9rem' }}>
          Tienes dos clases en la misma fecha. Cámbialas para poder continuar.
        </p>
      )}
    </div>
  );
};

export default EditableScheduleCalendar;
