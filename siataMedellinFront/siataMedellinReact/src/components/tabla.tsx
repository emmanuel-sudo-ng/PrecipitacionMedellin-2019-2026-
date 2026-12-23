import { useMemo, useState } from 'react';
import type { ZonaResumen } from '../types/mapa';
import {
  formatearFecha,
  normalizarNivelAlerta,
  tieneDatosZona,
} from '../utils/mapaFormato';

type ColumnaOrden =
  | 'codigoMapa'
  | 'nombreZona'
  | 'acumuladoMm'
  | 'acumuladoP1Mm'
  | 'acumuladoP2Mm'
  | 'cantidadEstaciones'
  | 'totalLecturas'
  | 'nivelAlerta';

interface Props {
  zonas: ZonaResumen[];
  codigoSeleccionado: string | null;
  onSeleccionarComuna: (codigo: string) => void;
}

export const TablaComunas = ({
  zonas,
  codigoSeleccionado,
  onSeleccionarComuna,
}: Props) => {
  const [orden, setOrden] = useState<{ col: ColumnaOrden; asc: boolean }>({
    col: 'acumuladoMm',
    asc: false,
  });
  const [filtroAlerta, setFiltroAlerta] = useState<string>('Todas');

  const filas = useMemo(() => {
    const filtradas =
      filtroAlerta === 'Todas'
        ? zonas
        : zonas.filter(
            (z) =>
              normalizarNivelAlerta(z.nivelAlerta).toLowerCase() ===
              filtroAlerta.toLowerCase()
          );

    return [...filtradas].sort((a, b) => {
      const dir = orden.asc ? 1 : -1;
      switch (orden.col) {
        case 'acumuladoMm': {
          const va = tieneDatosZona(a) ? a.acumuladoMm : -1;
          const vb = tieneDatosZona(b) ? b.acumuladoMm : -1;
          return (va - vb) * dir;
        }
        case 'acumuladoP1Mm':
        case 'acumuladoP2Mm':
        case 'cantidadEstaciones':
        case 'totalLecturas':
          return (a[orden.col] - b[orden.col]) * dir;
        case 'codigoMapa':
          return a.codigoMapa.localeCompare(b.codigoMapa, 'es', { numeric: true }) * dir;
        case 'nombreZona':
          return a.nombreZona.localeCompare(b.nombreZona, 'es') * dir;
        case 'nivelAlerta':
          return (
            normalizarNivelAlerta(a.nivelAlerta).localeCompare(
              normalizarNivelAlerta(b.nivelAlerta),
              'es'
            ) * dir
          );
      }
    });
  }, [zonas, orden, filtroAlerta]);

  const alternarOrden = (col: ColumnaOrden) => {
    const porDefectoAsc = col === 'codigoMapa' || col === 'nombreZona' || col === 'nivelAlerta';
    setOrden((prev) =>
      prev.col === col ? { col, asc: !prev.asc } : { col, asc: porDefectoAsc }
    );
  };

  const exportarCsv = () => {
    const encabezados = [
      'Codigo',
      'NombreZona',
      'CantidadEstaciones',
      'Acumulado_mm',
      'AcumuladoP1_mm',
      'AcumuladoP2_mm',
      'TotalLecturas',
      'NivelAlerta',
      'MensajeEstado',
      'UltimaActualizacion',
    ];
    const escapar = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const lineas = [
      encabezados.join(','),
      ...filas.map((z) =>
        [
          escapar(z.codigoMapa),
          escapar(z.nombreZona),
          z.cantidadEstaciones,
          z.acumuladoMm,
          z.acumuladoP1Mm,
          z.acumuladoP2Mm,
          z.totalLecturas,
          escapar(normalizarNivelAlerta(z.nivelAlerta)),
          escapar(z.mensajeEstado),
          escapar(z.ultimaActualizacion ?? ''),
        ].join(',')
      ),
    ];

    const blob = new Blob(['\uFEFF' + lineas.join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `resumen-comunas-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="tabla-panel">
      <div className="tabla-toolbar">
        <h3>Comparativa por comuna</h3>
        <div className="tabla-acciones">
          <select value={filtroAlerta} onChange={(e) => setFiltroAlerta(e.target.value)}>
            <option value="Todas">Todas las alertas</option>
            <option value="Rojo">Rojo</option>
            <option value="Naranja">Naranja</option>
            <option value="Amarillo">Amarillo</option>
            <option value="Verde">Verde</option>
            <option value="SinDatos">Sin datos</option>
          </select>
          <button type="button" onClick={exportarCsv}>
            Exportar CSV
          </button>
        </div>
      </div>

      <div className="tabla-scroll">
        <table className="tabla-comunas">
          <thead>
            <tr>
              <th onClick={() => alternarOrden('codigoMapa')}>Código</th>
              <th onClick={() => alternarOrden('nombreZona')}>Zona</th>
              <th onClick={() => alternarOrden('acumuladoMm')}>Acumulado</th>
              <th onClick={() => alternarOrden('acumuladoP1Mm')}>P1</th>
              <th onClick={() => alternarOrden('acumuladoP2Mm')}>P2</th>
              <th onClick={() => alternarOrden('cantidadEstaciones')}>Estaciones</th>
              <th onClick={() => alternarOrden('totalLecturas')}>Lecturas</th>
              <th onClick={() => alternarOrden('nivelAlerta')}>Estado</th>
              <th>Últ. actualización</th>
            </tr>
          </thead>
          <tbody>
            {filas.map((z) => {
              const conDatos = tieneDatosZona(z);
              const nivel = normalizarNivelAlerta(z.nivelAlerta);
              return (
                <tr
                  key={z.codigoMapa}
                  className={z.codigoMapa === codigoSeleccionado ? 'fila-activa' : undefined}
                  onClick={() => onSeleccionarComuna(z.codigoMapa)}
                >
                  <td>{z.codigoMapa}</td>
                  <td>{z.nombreZona}</td>
                  <td>{conDatos ? z.acumuladoMm.toFixed(1) : '—'}</td>
                  <td>{conDatos ? z.acumuladoP1Mm.toFixed(1) : '—'}</td>
                  <td>{conDatos ? z.acumuladoP2Mm.toFixed(1) : '—'}</td>
                  <td>{z.cantidadEstaciones}</td>
                  <td>{z.totalLecturas.toLocaleString('es-CO')}</td>
                  <td title={z.mensajeEstado}>{z.mensajeEstado || nivel}</td>
                  <td>{formatearFecha(z.ultimaActualizacion)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}