import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Feature, FeatureCollection } from 'geojson';
import type { EstacionMapa, NivelAlerta, ZonaResumen } from '../types/mapa';
import {
  formatearFecha,
  normalizarNivelAlerta,
  tieneDatosZona,
} from '../utils/mapaFormato';

const COLORES_ALERTA: Record<NivelAlerta, string> = {
  Verde: '#22c55e',
  Amarillo: '#eab308',
  Naranja: '#f97316',
  Rojo: '#ef4444',
  SinDatos: '#cbd5e1',
};

const ETIQUETAS_ALERTA: Record<NivelAlerta, string> = {
  Verde: 'Verde',
  Amarillo: 'Amarillo',
  Naranja: 'Naranja',
  Rojo: 'Rojo',
  SinDatos: 'Sin datos',
};

const ESTACIONES_VACIAS: EstacionMapa[] = [];

function aNumeroSeguro(valor: unknown): number {
  const num = Number(valor);
  return Number.isFinite(num) ? num : 0;
}


function obtenerCodigoComunaPorDefecto(
  props: Record<string, unknown> | null
): string {
  const valor = props?.comuna;
  return valor != null ? String(valor).trim() : '';
}

interface Props {
  zonas: ZonaResumen[];
  estaciones?: EstacionMapa[];
  codigoSeleccionado?: string | null;
  onSeleccionarComuna?: (codigo: string | null) => void;
  obtenerCodigoComuna?: (props: Record<string, unknown> | null) => string;
  rangosLeyenda?: Partial<Record<Exclude<NivelAlerta, 'SinDatos'>, string>>;
  geoJsonUrl?: string;
}

export const MapaComunas =({
  zonas,
  estaciones = ESTACIONES_VACIAS,
  codigoSeleccionado = null,
  onSeleccionarComuna,
  obtenerCodigoComuna = obtenerCodigoComunaPorDefecto,
  rangosLeyenda,
  geoJsonUrl = '/limite_catastral_de_comun.json',
}: Props) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const comunasLayerRef = useRef<L.LayerGroup>(L.layerGroup());
  const estacionesLayerRef = useRef<L.LayerGroup>(L.layerGroup());
  const boundsMedellinRef = useRef<L.LatLngBounds | null>(null);
  const [geoData, setGeoData] = useState<FeatureCollection | null>(null);
  const [geoError, setGeoError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setGeoError(null);

    fetch(geoJsonUrl, { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`No se pudo cargar ${geoJsonUrl} (HTTP ${res.status})`);
        }
        const contentType = res.headers.get('content-type') ?? '';
        if (contentType.includes('text/html')) {
          throw new Error(
            `La ruta ${geoJsonUrl} devolvió HTML en lugar de GeoJSON. Verifica el nombre del archivo en public/.`
          );
        }
        return (await res.json()) as FeatureCollection;
      })
      .then((data) => {
        if (!Array.isArray(data?.features) || data.features.length === 0) {
          throw new Error(`El archivo ${geoJsonUrl} no contiene polígonos.`);
        }
        console.log(data.features[0].properties)
        setGeoData(data);
      })
      .catch((err: unknown) => {
        if (err instanceof Error && err.name === 'AbortError') return;
        const msg = err instanceof Error ? err.message : 'Error cargando el GeoJSON.';
        console.error('Error cargando GeoJSON:', err);
        setGeoError(msg);
      });

    return () => controller.abort();
  }, [geoJsonUrl]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    });

    const map = L.map(containerRef.current, {
      center: [6.2442, -75.5812],
      zoom: 12,
      layers: [osm, comunasLayerRef.current, estacionesLayerRef.current],
    });

    L.control
      .layers(
        undefined,
        { Comunas: comunasLayerRef.current, Estaciones: estacionesLayerRef.current },
        { position: 'topright', collapsed: true }
      )
      .addTo(map);

    mapRef.current = map;

    return () => {
      comunasLayerRef.current.clearLayers();
      estacionesLayerRef.current.clearLayers();
      map.remove();
      mapRef.current = null;
      boundsMedellinRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !geoData) return;

    comunasLayerRef.current.clearLayers();
    const mapaPorCodigo = new Map(zonas.map((z) => [z.codigoMapa, z]));

    try {
      const geoLayer = L.geoJSON(geoData, {
        style: (feature?: Feature) => {
          const codigo = obtenerCodigoComuna(
            (feature?.properties as Record<string, unknown> | null) ?? null
          );
          const zona = mapaPorCodigo.get(codigo);
          const nivel = normalizarNivelAlerta(zona?.nivelAlerta);
          const seleccionada = codigo !== '' && codigo === codigoSeleccionado;

          return {
            fillColor: COLORES_ALERTA[nivel],
            weight: seleccionada ? 3.5 : 1.5,
            opacity: 1,
            color: seleccionada ? '#0f172a' : '#475569',
            fillOpacity: seleccionada ? 0.8 : nivel !== 'SinDatos' ? 0.6 : 0.35,
          };
        },
        onEachFeature: (feature, layer) => {
          const codigo = obtenerCodigoComuna(
            (feature.properties as Record<string, unknown> | null) ?? null
          );
          const zona = mapaPorCodigo.get(codigo);
          const nivel = normalizarNivelAlerta(zona?.nivelAlerta);

          if (zona) {
            const conDatos = tieneDatosZona(zona);
            const acum = aNumeroSeguro(zona.acumuladoMm);
            const p1 = aNumeroSeguro(zona.acumuladoP1Mm);
            const p2 = aNumeroSeguro(zona.acumuladoP2Mm);
            const lecturas = aNumeroSeguro(zona.totalLecturas);
            const estacionesZona = aNumeroSeguro(zona.cantidadEstaciones);

            const acumuladoTexto = conDatos
              ? `${acum.toFixed(1)} mm (P1: ${p1.toFixed(1)} · P2: ${p2.toFixed(1)})`
              : '—';
            const estadoTexto = zona.mensajeEstado || ETIQUETAS_ALERTA[nivel];

            layer.bindTooltip(
              `<strong>Comuna ${zona.codigoMapa} · ${zona.nombreZona}</strong><br/>` +
                `Acumulado: ${acumuladoTexto}<br/>` +
                `Estaciones: ${estacionesZona} · Lecturas: ${lecturas.toLocaleString('es-CO')}<br/>` +
                `Estado: ${estadoTexto}<br/>` +
                `Actualizado: ${formatearFecha(zona.ultimaActualizacion)}`,
              { sticky: true }
            );
          } else {
            layer.bindTooltip('Sin datos disponibles', { sticky: true });
          }

          layer.on({
            click: () => {
              onSeleccionarComuna?.(codigo === codigoSeleccionado ? null : codigo);
            },
            mouseover: (e) => {
              if (codigo !== codigoSeleccionado && 'setStyle' in e.target) {
                (e.target as L.Path).setStyle({ weight: 2.5, color: '#1e293b' });
                (e.target as L.Path).bringToFront();
              }
            },
            mouseout: () => {
              geoLayer.resetStyle(layer);
            },
          });

          if (codigo !== '' && codigo === codigoSeleccionado && layer instanceof L.Path) {
            layer.bringToFront();
          }
        },
      });

      geoLayer.addTo(comunasLayerRef.current);
      setGeoError((prev) => (prev ? null : prev));

      if (!boundsMedellinRef.current && geoLayer.getBounds().isValid()) {
        boundsMedellinRef.current = geoLayer.getBounds();
        map.fitBounds(boundsMedellinRef.current, { padding: [20, 20] });
      }
    } catch (err) {
      console.error('Error dibujando polígonos:', err);
      setGeoError('No se pudieron dibujar los polígonos. Revisa la consola del navegador.');
    }
  }, [geoData, zonas, codigoSeleccionado, onSeleccionarComuna, obtenerCodigoComuna]);

  useEffect(() => {
    estacionesLayerRef.current.clearLayers();

    estaciones.forEach((est) => {
      const nivel = normalizarNivelAlerta(est.nivelAlerta);
      const marker = L.circleMarker([est.latitud, est.longitud], {
        radius: 6,
        fillColor: nivel === 'SinDatos' ? '#0f172a' : COLORES_ALERTA[nivel],
        color: '#ffffff',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.95,
      });

      const detalleMm =
        est.acumuladoMm != null
          ? `<br/>Acumulado: ${aNumeroSeguro(est.acumuladoMm).toFixed(1)} mm`
          : '';
      const municipio = est.municipio ? ` (${est.municipio})` : '';
      marker.bindTooltip(`<strong>${est.nombre}</strong>${municipio}${detalleMm}`, {
        direction: 'top',
      });

      const { codigoMapa } = est;
      if (codigoMapa) {
        marker.on('click', () => onSeleccionarComuna?.(codigoMapa));
      }

      marker.addTo(estacionesLayerRef.current);
    });
  }, [estaciones, onSeleccionarComuna]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const conteo: Record<NivelAlerta, number> = {
      Verde: 0,
      Amarillo: 0,
      Naranja: 0,
      Rojo: 0,
      SinDatos: 0,
    };
    zonas.forEach((z) => {
      conteo[normalizarNivelAlerta(z.nivelAlerta)] += 1;
    });

    const leyenda = new L.Control({ position: 'bottomright' });
    leyenda.onAdd = () => {
      const div = L.DomUtil.create('div', 'mapa-leyenda');
      const niveles: NivelAlerta[] = ['Verde', 'Amarillo', 'Naranja', 'Rojo', 'SinDatos'];

      div.innerHTML =
        `<div class="mapa-leyenda-titulo">Nivel de alerta</div>` +
        niveles
          .map((nivel) => {
            const rango =
              nivel !== 'SinDatos' && rangosLeyenda?.[nivel]
                ? ` <span class="mapa-leyenda-rango">${rangosLeyenda[nivel]}</span>`
                : '';
            return (
              `<div class="mapa-leyenda-item">` +
              `<span class="mapa-leyenda-color" style="background:${COLORES_ALERTA[nivel]}"></span>` +
              `<span>${ETIQUETAS_ALERTA[nivel]}${rango}</span>` +
              `<strong class="mapa-leyenda-conteo">${conteo[nivel]}</strong>` +
              `</div>`
            );
          })
          .join('');
      return div;
    };

    leyenda.addTo(map);
    return () => {
      leyenda.remove();
    };
  }, [zonas, rangosLeyenda]);

  const centrarEnMedellin = () => {
    if (mapRef.current && boundsMedellinRef.current) {
      mapRef.current.fitBounds(boundsMedellinRef.current, { padding: [20, 20] });
    }
  };

  return (
    <div className="mapa-wrapper">
      {geoError && (
        <div className="alerta-error" role="alert">
          {geoError}
        </div>
      )}
      <div ref={containerRef} className="mapa-contenedor" />
      <button type="button" className="mapa-btn-centrar" onClick={centrarEnMedellin}>
        Centrar Medellín
      </button>
    </div>
  );
}