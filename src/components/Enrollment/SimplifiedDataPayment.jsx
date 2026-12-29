import { useEffect, useState } from 'react';
import GoogleButton from '../Account/GoogleButton';
import PhoneInput from '../Common/PhoneInput';
import { isValidPhone } from '../../utils/phone';
import '../Account/account.css';

const SimplifiedDataPayment = ({
  studentData,
  onStudentDataChange,
  completedEnrollments = [],
  currentEnrollment,
  // Al renovar con link: correo y teléfono enmascarados de su inscripción, como pista
  // (el link no entrega los datos completos).
  renewalHints = null,
  // Taller pensado para niños (ej. Arte infantil): parte marcado "un menor de edad".
  suggestMinor = false,
  // Sesión de Mi cuenta: si hay, se muestra con quién se inscribe; si no, el
  // botón opcional de Google para alumnos que ya tienen cuenta.
  accountUser = null,
  onAccountLogout,
  showGoogleLogin = false,
  onComplete,
  onBack
}) => {
  const [errors, setErrors] = useState({});
  // Al volver de Google sin poder entrar, el back agrega ?login_error= a la URL.
  const loginError = new URLSearchParams(window.location.search).get('login_error');

  // isMinor: undefined = todavía no responde quién toma el taller.
  const minorChosen = studentData.isMinor === true || studentData.isMinor === false;
  const isMinor = studentData.isMinor === true;

  useEffect(() => {
    if (suggestMinor && !minorChosen) onStudentDataChange((prev) => ({ ...prev, isMinor: prev.isMinor ?? true }));
    // Solo al entrar al paso.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleInputChange = (field, value) => {
    onStudentDataChange({ ...studentData, [field]: value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: null });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!minorChosen) newErrors.isMinor = 'Cuéntanos quién va a tomar el taller';
    if (isMinor && !studentData.guardianName?.trim()) newErrors.guardianName = 'Requerido';
    if (!studentData.firstName?.trim()) newErrors.firstName = 'Requerido';
    if (!studentData.lastName?.trim()) newErrors.lastName = 'Requerido';
    if (!studentData.email?.trim()) newErrors.email = 'Requerido';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(studentData.email)) newErrors.email = 'Email inválido';
    if (!studentData.phone?.trim()) newErrors.phone = 'Requerido';
    else if (!isValidPhone(studentData.phone)) newErrors.phone = 'Revisa el número (ej: +56 9 1234 5678)';
    if (isMinor) {
      if (!studentData.pickupName?.trim()) newErrors.pickupName = 'Requerido';
      if (!isValidPhone(studentData.pickupPhone)) newErrors.pickupPhone = 'Revisa el número (ej: +56 9 1234 5678)';
      if (studentData.imageConsent == null) newErrors.imageConsent = 'Elige una opción';
    }
    if (!studentData.acceptsRules) newErrors.acceptsRules = 'Debes aceptar el reglamento para inscribirte';
    if (!studentData.acceptsPrivacy) newErrors.acceptsPrivacy = 'Debes aceptar la política de privacidad para inscribirte';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      onComplete();
    }
  };

  const calculateTotal = () => {
    let total = 0;
    completedEnrollments.forEach(e => {
      total += e._displayInfo?.priceInfo?.finalPrice || 0;
    });
    total += currentEnrollment?.priceInfo?.finalPrice || 0;
    return total;
  };

  const isFormComplete = () => {
    return (
      minorChosen &&
      (!isMinor || (studentData.guardianName?.trim() && studentData.pickupName?.trim() && studentData.pickupPhone?.trim() && studentData.imageConsent != null)) &&
      studentData.firstName?.trim() &&
      studentData.lastName?.trim() &&
      studentData.email?.trim() &&
      studentData.phone?.trim() &&
      studentData.acceptsRules &&
      studentData.acceptsPrivacy
    );
  };

  const contactSuffix = isMinor ? ' del apoderado' : '';
  const emailAndPhone = (
    <>
      <div className="form-field">
        <label>Email{contactSuffix}</label>
        <input
          type="email"
          value={studentData.email || ''}
          onChange={(e) => handleInputChange('email', e.target.value)}
          className={errors.email ? 'error' : ''}
        />
        {errors.email && <span className="error-msg">{errors.email}</span>}
        {renewalHints?.email && !errors.email && (
          <span className="field-hint">Usa el correo con que te inscribiste ({renewalHints.email}) para conservar tu cupo.</span>
        )}
      </div>
      <div className="form-field">
        <label>Teléfono{contactSuffix}</label>
        <PhoneInput
          value={studentData.phone}
          onChange={(v) => handleInputChange('phone', v)}
          className={errors.phone ? 'error' : ''}
        />
        {errors.phone && <span className="error-msg">{errors.phone}</span>}
        {renewalHints?.phone && !errors.phone && (
          <span className="field-hint">El que tenemos registrado termina en {renewalHints.phone}.</span>
        )}
      </div>
    </>
  );

  return (
    <div className="step-container">
      <div className="step-header">
        <h2>Datos y pago</h2>
      </div>

      {accountUser ? (
        <div className="acc-enroll-banner">
          <span>Sesión iniciada con <strong>{accountUser.email}</strong>.</span>
          <button type="button" onClick={onAccountLogout}>¿No eres tú?</button>
        </div>
      ) : showGoogleLogin && (
        <div className="acc-enroll-google">
          <p>¿Ya eres alumno de Gustarte? Entra y llenamos tus datos.</p>
          <GoogleButton returnPath="/inscripcion" />
          {loginError && (
            <p className="acc-error" role="alert">
              {loginError === 'no_student'
                ? 'Esa cuenta de Google no tiene inscripciones todavía. No pasa nada: completa tus datos abajo y tu cuenta se crea al pagar.'
                : 'No pudimos entrar con Google. Completa tus datos abajo para seguir.'}
            </p>
          )}
        </div>
      )}

      <div className="form-section">
        <h3>¿Quién va a tomar el taller?</h3>
        <div className="who-choice" role="radiogroup" aria-label="¿Quién va a tomar el taller?">
          <button
            type="button"
            role="radio"
            aria-checked={studentData.isMinor === false}
            className={`who-option${studentData.isMinor === false ? ' selected' : ''}`}
            onClick={() => handleInputChange('isMinor', false)}
          >
            <strong>Yo</strong>
            <span>Soy mayor de edad y me inscribo</span>
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={isMinor}
            className={`who-option${isMinor ? ' selected' : ''}`}
            onClick={() => handleInputChange('isMinor', true)}
          >
            <strong>Un menor de edad</strong>
            <span>Soy su apoderado y lo inscribo</span>
          </button>
        </div>
        {errors.isMinor && <span className="error-msg">{errors.isMinor}</span>}
      </div>

      {minorChosen && (
        <div className="form-section">
          <h3>{isMinor ? 'Datos del alumno (el menor)' : 'Tus datos'}</h3>
          <div className="form-grid">
            <div className="form-field">
              <label>{isMinor ? 'Nombre del alumno' : 'Nombre'}</label>
              <input
                type="text"
                value={studentData.firstName || ''}
                onChange={(e) => handleInputChange('firstName', e.target.value)}
                className={errors.firstName ? 'error' : ''}
              />
              {errors.firstName && <span className="error-msg">{errors.firstName}</span>}
            </div>
            <div className="form-field">
              <label>{isMinor ? 'Apellido del alumno' : 'Apellido'}</label>
              <input
                type="text"
                value={studentData.lastName || ''}
                onChange={(e) => handleInputChange('lastName', e.target.value)}
                className={errors.lastName ? 'error' : ''}
              />
              {errors.lastName && <span className="error-msg">{errors.lastName}</span>}
            </div>
            {!isMinor && emailAndPhone}
          </div>

          {isMinor && (
            <div className="guardian-fields">
              <h3>Datos del apoderado (tú)</h3>
              <p className="field-hint">Aquí te llegan la confirmación de la inscripción y los avisos de las clases.</p>
              <div className="form-grid">
                <div className="form-field form-field-wide">
                  <label>Nombre y apellido del apoderado</label>
                  <input
                    type="text"
                    value={studentData.guardianName || ''}
                    onChange={(e) => handleInputChange('guardianName', e.target.value)}
                    className={errors.guardianName ? 'error' : ''}
                  />
                  {errors.guardianName && <span className="error-msg">{errors.guardianName}</span>}
                </div>
                {emailAndPhone}
              </div>

              <h3>¿Quién lo retira al terminar la clase?</h3>
              {studentData.guardianName?.trim() && studentData.phone?.trim() && (
                <button
                  type="button"
                  className="pickup-self"
                  onClick={() => {
                    onStudentDataChange({ ...studentData, pickupName: studentData.guardianName, pickupPhone: studentData.phone });
                    setErrors({ ...errors, pickupName: null, pickupPhone: null });
                  }}
                >
                  Lo retiro yo
                </button>
              )}
              <div className="form-grid">
                <div className="form-field">
                  <label>Nombre de quien lo retira</label>
                  <input
                    type="text"
                    value={studentData.pickupName || ''}
                    onChange={(e) => handleInputChange('pickupName', e.target.value)}
                    className={errors.pickupName ? 'error' : ''}
                  />
                  {errors.pickupName && <span className="error-msg">{errors.pickupName}</span>}
                </div>
                <div className="form-field">
                  <label>Teléfono de quien lo retira</label>
                  <PhoneInput
                    value={studentData.pickupPhone || ''}
                    onChange={(v) => handleInputChange('pickupPhone', v)}
                    className={errors.pickupPhone ? 'error' : ''}
                  />
                  {errors.pickupPhone && <span className="error-msg">{errors.pickupPhone}</span>}
                </div>
              </div>

              <fieldset className="photo-consent">
                <legend>¿Autorizas a Gustarte a publicar fotos o videos del menor en sus redes sociales?</legend>
                {[[true, 'Sí, autorizo'], [false, 'No autorizo']].map(([value, label]) => (
                  <label key={label} className="consent-check">
                    <input type="radio" name="imageConsent" checked={studentData.imageConsent === value} onChange={() => handleInputChange('imageConsent', value)} />
                    <span>{label}</span>
                  </label>
                ))}
                {errors.imageConsent && <span className="error-msg">{errors.imageConsent}</span>}
              </fieldset>
            </div>
          )}
        </div>
      )}

      <div className="form-section consent-section">
        <label className="consent-check">
          <input
            type="checkbox"
            checked={Boolean(studentData.acceptsRules)}
            onChange={(e) => handleInputChange('acceptsRules', e.target.checked)}
          />
          <span>
            He leído y acepto el <a href="/reglamento-alumno-2027.pdf" target="_blank" rel="noopener noreferrer">reglamento del alumno</a>
            {isMinor ? ' en representación del menor.' : '.'}
          </span>
        </label>
        {errors.acceptsRules && <span className="error-msg">{errors.acceptsRules}</span>}

        <label className="consent-check">
          <input
            type="checkbox"
            checked={Boolean(studentData.acceptsPrivacy)}
            onChange={(e) => handleInputChange('acceptsPrivacy', e.target.checked)}
          />
          <span>
            Acepto la <a href="/privacidad" target="_blank" rel="noopener noreferrer">política de privacidad</a> de Gustarte.
          </span>
        </label>
        {errors.acceptsPrivacy && <span className="error-msg">{errors.acceptsPrivacy}</span>}

        {!isMinor && <label className="consent-check">
          <input
            type="checkbox"
            checked={Boolean(studentData.imageConsent)}
            onChange={(e) => handleInputChange('imageConsent', e.target.checked)}
          />
          <span>
            Autorizo a Gustarte a publicar fotos o videos de las clases en que aparezca, en sus redes sociales
            y sitio web. <em>(Opcional, puedes retirarla cuando quieras.)</em>
          </span>
        </label>}
      </div>

      <div className="form-section">
        <h3>Método de pago</h3>
        <div className="payment-method-single">
          <img src="/webpay.png" alt="Webpay - Transbank" className="webpay-logo" />
          {/* <p className="payment-description">Pago seguro con tarjeta de crédito o débito</p> */}
        </div>
      </div>

      <div className="total-section">
        <h3>Total a pagar:</h3>
        <span className="total-amount">${calculateTotal().toLocaleString('es-CL')}</span>
      </div>

      <div className="step-actions">
        <button type="button" className="btn-secondary" onClick={onBack}>Volver</button>
        <button type="button" className="btn-primary" onClick={handleSubmit} disabled={!isFormComplete()}>
          Pagar
        </button>
      </div>
    </div>
  );
};

export default SimplifiedDataPayment;
