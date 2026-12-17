// Talleres por temporada (p. ej. verano, clases hasta el 27-feb): ayudas para no
// ofrecer fechas de inicio ni duraciones cuyas clases no caben antes del fin.
// Fechas como 'YYYY-MM-DD'; se comparan como strings (el orden es el mismo).

export const addDays = (isoDate, days) => {
  const d = new Date(`${String(isoDate).slice(0, 10)}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

// ¿Caben `weeks` clases semanales partiendo en `startDate` antes de `until`?
export const fitsWeeks = (startDate, weeks, until) =>
  !until || !startDate || addDays(startDate, (weeks - 1) * 7) <= until;
