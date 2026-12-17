// Cursos que no se muestran en la web (inicio, valores, inscripción), aunque sigan en el admin.
// Arte infantil regular: reemplazado por el taller de verano en ene-feb 2027 (volver en marzo).
// Arte Experimental: pedido de René, 17-dic-2026.
const HIDDEN_TITLES = ['arte infantil', 'arte experimental'];

export const isHiddenCourse = (title) =>
  HIDDEN_TITLES.includes(String(title || '').trim().toLowerCase());
