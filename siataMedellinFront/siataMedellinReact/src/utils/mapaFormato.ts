import type { NivelAlerta, ZonaResumen } from '../types/mapa';

export function normalizarNivelAlerta(valor: unknown): NivelAlerta {
  const texto = String(valor ?? '')
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, '');

  switch (texto) {
    case 'verde':
      return 'Verde';
    case 'amarillo':
      return 'Amarillo';
    case 'naranja':
      return 'Naranja';
    case 'rojo':
      return 'Rojo';
    default:
      return 'SinDatos';
  }
}

export function tieneDatosZona(zona: ZonaResumen): boolean {
  return normalizarNivelAlerta(zona.nivelAlerta) !== 'SinDatos' || zona.totalLecturas > 0;
}

export function formatearFecha(fechaIso: string | null): string {
  if (!fechaIso) return '—';
  const fecha = new Date(fechaIso);
  if (Number.isNaN(fecha.getTime())) return '—';
  return fecha.toLocaleString('es-CO', {
    dateStyle: 'short',
    timeStyle: 'short',
  });
}