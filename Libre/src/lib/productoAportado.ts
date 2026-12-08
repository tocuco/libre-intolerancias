import { Producto } from '../data/productos';
import { Aportacion } from './comunidad';

/** Ficha escrita por un usuario: se comprueba por el texto de los ingredientes y nunca sale como "apto". */
export function productoDeAportacion(a: Aportacion): Producto {
  return {
    id: `com-${a.ean}`,
    nombre: a.nombre,
    categoria: 'Añadido por la comunidad',
    codigoBarras: a.ean,
    ingredientes: a.ingredientes,
    alergenos: [],
    trazas: [],
    precioAprox: 0,
    calidad: 3,
    supermercados: [],
    sinVerificar: true,
    fuente: 'Aportado por un usuario de Libre (sin comprobar)',
    fechaVerificacion: a.actualizado_en.slice(0, 10),
  };
}
