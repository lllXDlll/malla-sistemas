// Caso de uso: simular que un curso se desaprueba (HU22). Da lo mismo que un cambio real (R10),
// pero no recibe el repositorio de progreso: no puede guardar ni cambiar estados.
import { consecuenciasAlDesaprobar } from '../dominio/caminos.js';

export function simularDesaprobado({ cursos, codigo }) {
  return { codigo, ...consecuenciasAlDesaprobar(cursos, codigo) };
}
