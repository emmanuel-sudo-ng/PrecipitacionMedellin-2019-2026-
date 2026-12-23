import { useMemo } from 'react';
import type { ZonaResumen } from '../types/mapa';
import { normalizarNivelAlerta, tieneDatosZona } from '../utils/mapaFormato';

interface Props {
  zonas: ZonaResumen[];
}

export const Card = ({zonas} : Props) => {
    const metricas = useMemo(() => {
    const conDatos = zonas.filter(tieneDatosZona);
    const maxima = conDatos.reduce<ZonaResumen | null>(
      (acc, z) => (!acc || z.acumuladoMm > acc.acumuladoMm ? z : acc),
      null
    );
    const promedio =
      conDatos.length > 0
        ? conDatos.reduce((acc, z) => acc + z.acumuladoMm, 0) / conDatos.length
        : null;
    const enAlerta = zonas.filter((z) => {
      const nivel = normalizarNivelAlerta(z.nivelAlerta);
      return nivel === 'Naranja' || nivel === 'Rojo';
    }).length;
    const totalEstaciones = zonas.reduce((acc, z) => acc + z.cantidadEstaciones, 0);
    const totalLecturas = zonas.reduce((acc, z) => acc + z.totalLecturas, 0);

    return {
      maxima,
      promedio,
      enAlerta,
      totalConDatos: conDatos.length,
      totalEstaciones,
      totalLecturas,
    };
  }, [zonas]);

  return (
    <section className="kpi-grid">
      <article className="kpi-card">
        <span className="kpi-label">Máximo acumulado</span>
        <strong className="kpi-valor">
          {metricas.maxima ? `${metricas.maxima.acumuladoMm.toFixed(1)} mm` : '—'}
        </strong>
        <span className="kpi-sub">
          {metricas.maxima
            ? `Comuna ${metricas.maxima.codigoMapa} · ${metricas.maxima.nombreZona}`
            : 'Sin lecturas'}
        </span>
      </article>

      <article className="kpi-card">
        <span className="kpi-label">Promedio zonas</span>
        <strong className="kpi-valor">
          {metricas.promedio != null ? `${metricas.promedio.toFixed(1)} mm` : '—'}
        </strong>
        <span className="kpi-sub">
          {metricas.totalConDatos} de {zonas.length} con datos
        </span>
      </article>

      <article className="kpi-card kpi-card-alerta">
        <span className="kpi-label">En alerta (Naranja/Rojo)</span>
        <strong className="kpi-valor">{metricas.enAlerta}</strong>
        <span className="kpi-sub">Zonas prioritarias</span>
      </article>

      <article className="kpi-card">
        <span className="kpi-label">Estaciones en zonas</span>
        <strong className="kpi-valor">{metricas.totalEstaciones}</strong>
        <span className="kpi-sub">
          {metricas.totalLecturas.toLocaleString('es-CO')} lecturas en el rango
        </span>
      </article>
    </section>
  );
}