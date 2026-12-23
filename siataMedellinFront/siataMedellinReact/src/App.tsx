import { useMemo, useState } from 'react';
import { MapaComunas } from './components/mapaComuna';
import { Card } from './components/tarjetas';
import { TablaComunas } from './components/tabla';
import type { EstacionMapa } from './types/mapa';
import {NOMBRES_MESES} from './types/mapa'
import {
  formatearFecha,
  normalizarNivelAlerta,
  tieneDatosZona,
} from './utils/mapaFormato';
import './App.css';
import { Footer } from './components/footer';
import { usePeriodos } from './hooks/usePeriodos';
import { useResumenZonas } from './hooks/useResumenZonas';



const ESTACIONES_BASE: EstacionMapa[] = [];




export function App() {
  const [anioSeleccionado, setAnioSeleccionado] = useState<number | null>(null);
  const [mesSeleccionado, setMesSeleccionado] = useState<number | null>(null); 
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [recargaKey, setRecargaKey] = useState<number>(0);
  const [codigoSeleccionado, setCodigoSeleccionado] = useState<string | null>(null);
  


  const {zonas, setZonas} = useResumenZonas({anioSeleccionado,mesSeleccionado,setCargando, setError,recargaKey})
 const {periodos, setRecargaPeriodosKey} = usePeriodos({setCargando, setError , setMesSeleccionado, setAnioSeleccionado,setZonas})

  const mesesDelAnio = useMemo(
    () => periodos.find((p) => p.anio === anioSeleccionado)?.meses ?? [],
    [periodos, anioSeleccionado]
  );

  const cambiarAnio = (nuevoAnio: number) => {
    setAnioSeleccionado(nuevoAnio);
    const mesesDisponibles = periodos.find((p) => p.anio === nuevoAnio)?.meses ?? [];

    if (mesSeleccionado !== null && !mesesDisponibles.includes(mesSeleccionado)) {
      setMesSeleccionado(mesesDisponibles[mesesDisponibles.length - 1] ?? null);
    }
  };

  const manejarActualizar = () => {
    if (anioSeleccionado === null) {
      setRecargaPeriodosKey((n) => n + 1);
    } else {
      setRecargaKey((n) => n + 1);
    }
  };

  const zonaSeleccionada = useMemo(
    () =>
      codigoSeleccionado
        ? zonas.find((z) => z.codigoMapa === codigoSeleccionado) ?? null
        : null,
    [zonas, codigoSeleccionado]
  );

  const estacionesZona = useMemo(
    () =>
      codigoSeleccionado
        ? ESTACIONES_BASE.filter((e) => e.codigoMapa === codigoSeleccionado)
        : [],
    [codigoSeleccionado]
  );

  return (
    <main className="app-container">
      <header className="app-header">
        <div>
          <h1>Monitoreo Meteorológico - Medellín (SIATA)</h1>
          <p className="app-subtitulo">
            Acumulados de precipitación y nivel de alerta por comuna según año y mes.
            Los datos corresponden al SIATA comprendidos desde el año 2019-2026
          </p>
        </div>

        <button
          type="button"
          className="btn-primario"
          onClick={manejarActualizar}
          disabled={cargando}
        >
          {cargando ? 'Actualizando…' : 'Actualizar'}
        </button>
      </header>

      <section className="filtros-bar filtros-periodos" aria-label="Filtros por año y mes">
        {periodos.length === 0 ? (
          <span className="panel-estado">
            {cargando ? 'Cargando periodos disponibles…' : 'No hay periodos registrados.'}
          </span>
        ) : (
          <>
            <div className="filtros-grupo">
              <span className="filtros-etiqueta">Año</span>
              <br></br>
              <div className="filtros-rapidos">
                {periodos.map((p) => (
                  <button
                    key={p.anio}
                    type="button"
                    className={`rango-btn ${anioSeleccionado === p.anio ? 'rango-btn-activo' : ''}`}
                    onClick={() => cambiarAnio(p.anio)}
                  >
                    {p.anio}
                  </button>
                ))}
              </div>
            </div>

            {anioSeleccionado !== null && (
              <div className="filtros-grupo">
                <span className="filtros-etiqueta">Mes ({anioSeleccionado})</span>
                <div className="filtros-rapidos">
                  <button
                    type="button"
                    className={`rango-btn ${mesSeleccionado === null ? 'rango-btn-activo' : ''}`}
                    onClick={() => setMesSeleccionado(null)}
                  >
                    Todo el año
                  </button>
                  {mesesDelAnio.map((mes) => (
                    <button
                      key={mes}
                      type="button"
                      className={`rango-btn ${mesSeleccionado === mes ? 'rango-btn-activo' : ''}`}
                      onClick={() => setMesSeleccionado(mes)}
                    >
                      {NOMBRES_MESES[mes - 1]}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {error && (
        <div className="alerta-error" role="alert">
          {error}
        </div>
      )}

      <div className={cargando ? 'contenido-cargando' : undefined} aria-busy={cargando}>
  <Card zonas={zonas} />
</div>

      <section className="dashboard-grid">
        <div className="mapa-cargando-contenedor">
    <MapaComunas
      zonas={zonas}
      estaciones={ESTACIONES_BASE}
      codigoSeleccionado={codigoSeleccionado}
      onSeleccionarComuna={setCodigoSeleccionado}
    />
    {cargando && (
      <div className="mapa-cargando-overlay" role="status" aria-live="polite">
        <div className="mapa-cargando-pill">
          <span className="spinner" aria-hidden="true" />
          <span>Cargando datos del periodo…</span>
        </div>
      </div>
    )}
  </div>

        <aside
    className={`panel-detalle${cargando ? ' contenido-cargando' : ''}`}
    aria-busy={cargando}
  >
          <div className="panel-detalle-header">
            <h3>
              {zonaSeleccionada
                ? `Comuna ${zonaSeleccionada.codigoMapa} · ${zonaSeleccionada.nombreZona}`
                : 'Detalle de zona'}
            </h3>
            {codigoSeleccionado && (
              <button
                type="button"
                onClick={() => setCodigoSeleccionado(null)}
                aria-label="Limpiar selección"
              >
                ✕
              </button>
            )}
          </div>

          {!codigoSeleccionado ? (
            <p className="panel-estado">
              Haz clic en una comuna del mapa o en una fila de la tabla para ver su detalle en el
              periodo seleccionado.
            </p>
          ) : !zonaSeleccionada ? (
            <p className="panel-estado">
              No hay resumen disponible para el código <strong>{codigoSeleccionado}</strong> en el
              periodo seleccionado.
            </p>
          ) : (
            <div className="detalle-contenido">
              <div className="detalle-estado">
                Estado:{' '}
                <strong>
                  {zonaSeleccionada.mensajeEstado ||
                    normalizarNivelAlerta(zonaSeleccionada.nivelAlerta)}
                </strong>
              </div>

              <dl className="detalle-lista">
                <div>
                  <dt>Acumulado total</dt>
                  <dd>
                    {tieneDatosZona(zonaSeleccionada)
                      ? `${zonaSeleccionada.acumuladoMm.toFixed(1)} mm`
                      : '—'}
                  </dd>
                </div>
                <div>
                  <dt>P1 / P2</dt>
                  <dd>
                    {tieneDatosZona(zonaSeleccionada)
                      ? `${zonaSeleccionada.acumuladoP1Mm.toFixed(1)} / ${zonaSeleccionada.acumuladoP2Mm.toFixed(1)} mm`
                      : '—'}
                  </dd>
                </div>
                <div>
                  <dt>Estaciones (API)</dt>
                  <dd>{zonaSeleccionada.cantidadEstaciones}</dd>
                </div>
                <div>
                  <dt>Lecturas</dt>
                  <dd>{zonaSeleccionada.totalLecturas.toLocaleString('es-CO')}</dd>
                </div>
                <div>
                  <dt>Últ. actualización</dt>
                  <dd>{formatearFecha(zonaSeleccionada.ultimaActualizacion)}</dd>
                </div>
              </dl>

              {estacionesZona.length > 0 && (
                <div className="detalle-estaciones">
                  <h4>Estaciones ubicadas en el mapa</h4>
                  <ul>
                    {estacionesZona.map((est) => (
                      <li key={est.id}>
                        {est.nombre} ({est.latitud.toFixed(4)}, {est.longitud.toFixed(4)})
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </aside>
      </section>

     <div className={cargando ? 'contenido-cargando' : undefined} aria-busy={cargando}>
  <TablaComunas
    zonas={zonas}
    codigoSeleccionado={codigoSeleccionado}
    onSeleccionarComuna={setCodigoSeleccionado}
  />
</div>
<Footer />
    </main>

  );
}

export default App;