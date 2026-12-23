export type NivelAlerta = 'SinDatos' | 'Verde' | 'Amarillo' | 'Naranja' | 'Rojo';

export interface ZonaResumen {
  codigoMapa: string;
  nombreZona: string;
  cantidadEstaciones: number;
  acumuladoMm: number;
  acumuladoP1Mm: number;
  acumuladoP2Mm: number;
  totalLecturas: number;
  nivelAlerta: NivelAlerta;
  mensajeEstado: string;
  ultimaActualizacion: string | null;
}

export interface EstacionMapa {
  id: number | string;
  nombre: string;
  municipio?: string;
  latitud: number;
  longitud: number;
  codigoMapa?: string | null;
  acumuladoMm?: number | null;
  nivelAlerta?: string | null;
}

export interface PeriodoDisponible {
  anio: number;
  meses: number[];
}
export const NOMBRES_MESES = [
  'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
  'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic',
];