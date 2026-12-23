import type { ZonaResumen } from '../types/mapa';

export interface PeriodoDisponible {
  anio: number;
  meses: number[];
}

const API_BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

async function leerMensajeError(res: Response, fallback: string): Promise<string> {
  try {
    const body = (await res.json()) as { error?: string };
    if (body?.error) return body.error;
  } catch {
   console.log("error en la peticion")
  }
  return `${fallback} (HTTP ${res.status}).`;
}

export async function obtenerPeriodos(
  signal?: AbortSignal
): Promise<PeriodoDisponible[]> {
  const response = await fetch(`${API_BASE}/api/mapa/periodos`, { signal });

  if (!response.ok) {
    throw new Error(await leerMensajeError(response, 'No se pudieron cargar los periodos'));
  }

  return (await response.json()) as PeriodoDisponible[];
}

export async function obtenerResumenZonas(
  desde?: string,
  hasta?: string,
  signal?: AbortSignal
): Promise<ZonaResumen[]> {
  const params = new URLSearchParams();
  if (desde) params.set('desde', desde);
  if (hasta) params.set('hasta', hasta);

  const query = params.toString();
  const url = `${API_BASE}/api/mapa/resumen-zonas${query ? `?${query}` : ''}`;

  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(
      await leerMensajeError(response, 'Error al consultar el resumen de zonas')
    );
  }

  return (await response.json()) as ZonaResumen[];
}