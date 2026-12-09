/**
 * "¿Es sano?": orientación nutricional, aparte del veredicto de alérgenos.
 * Umbrales por 100 g del semáforo nutricional británico (en bebidas, la mitad). No es consejo médico.
 */
import { Producto } from '../data/productos';
import { Perfil } from './perfil';

export type NivelSalud = 'buena' | 'moderacion' | 'ocasional' | 'sin_datos';

export interface PuntoSalud {
  texto: string;
  bueno: boolean;
}

const UMBRALES = [
  { clave: 'azucares', alto: 22.5, bajo: 5, mucho: 'Mucho azúcar', poco: 'Poco azúcar' },
  { clave: 'sal', alto: 1.5, bajo: 0.3, mucho: 'Mucha sal', poco: 'Poca sal' },
  { clave: 'saturadas', alto: 5, bajo: 1.5, mucho: 'Muchas grasas saturadas', poco: 'Pocas grasas saturadas' },
] as const;

const cifra = (n: number) => String(Number(n.toFixed(1))).replace('.', ',');

export function evaluarSalud(producto: Producto, perfil: Perfil): { nivel: NivelSalud; puntos: PuntoSalud[] } {
  const n = producto.nutricion;
  const puntos: PuntoSalud[] = [];
  const bebida = /bebida|refresco|zumo|beverage|leche/i.test(`${producto.categoria} ${producto.nombre}`);
  let malos = 0;

  if (n) {
    for (const u of UMBRALES) {
      const v = n[u.clave];
      if (v == null) continue;
      const factor = bebida ? 0.5 : 1;
      if (v > u.alto * factor) {
        puntos.push({ texto: `${u.mucho}: ${cifra(v)} g por 100`, bueno: false });
        malos++;
      } else if (v <= u.bajo * factor) {
        puntos.push({ texto: u.poco, bueno: true });
      }
    }
    if ((n.fibra ?? 0) >= 6) puntos.push({ texto: 'Rico en fibra', bueno: true });
    if ((n.proteinas ?? 0) >= 10) puntos.push({ texto: `Aporta proteína: ${cifra(n.proteinas!)} g por 100`, bueno: true });
  }
  if (producto.nova === 4) {
    puntos.push({ texto: 'Producto ultraprocesado', bueno: false });
    malos++;
  }

  // Lo que depende del perfil
  const azucar = n?.azucares;
  if (perfil.dietas.includes('sin_azucar') && azucar != null && azucar > 5) {
    puntos.push({ texto: `${perfil.nombre} evita el azúcar añadido: revisa los ${cifra(azucar)} g que lleva`, bueno: false });
    malos++;
  }
  if (perfil.dietas.includes('alto_proteina') && n?.proteinas != null && n.proteinas < 10) {
    puntos.push({ texto: `Poca proteína para lo que busca ${perfil.nombre}`, bueno: false });
  }
  if (perfil.edad != null && perfil.edad < 4 && ((n?.sal ?? 0) > 0.3 || (azucar ?? 0) > 5)) {
    puntos.push({ texto: 'Para menores de 4 años conviene evitar la sal y el azúcar añadidos', bueno: false });
    malos++;
  }

  const letra = producto.nutriscore?.toLowerCase();
  if (!letra && !n && producto.nova == null) return { nivel: 'sin_datos', puntos: [] };

  let nivel: NivelSalud = 'moderacion';
  if (letra === 'd' || letra === 'e' || malos >= 2) nivel = 'ocasional';
  else if ((letra === 'a' || letra === 'b' || (!letra && n)) && malos === 0) nivel = 'buena';
  return { nivel, puntos };
}
