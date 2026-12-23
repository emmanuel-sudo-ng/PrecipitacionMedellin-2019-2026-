import { useState, useEffect, type Dispatch, type SetStateAction } from "react"
import type { PeriodoDisponible, ZonaResumen } from "../types/mapa"
import { obtenerPeriodos } from "../services/mapaApi"
interface Props {
    setCargando : Dispatch<SetStateAction<boolean>>,
    setError : Dispatch<SetStateAction<string | null>>,
    setAnioSeleccionado : Dispatch<SetStateAction<number | null>>,
    setZonas : Dispatch<SetStateAction<ZonaResumen[]>>,
    setMesSeleccionado : Dispatch<SetStateAction<number | null>>

}

export const usePeriodos = ({setCargando, setError,  setAnioSeleccionado, setZonas, setMesSeleccionado} : Props) => {

    const [recargaPeriodosKey, setRecargaPeriodosKey] = useState<number>(0);
  const [periodos, setPeriodos] = useState<PeriodoDisponible[]>([]);

     useEffect(() => {
        const controller = new AbortController();
        setCargando(true);
        setError(null);
    
        obtenerPeriodos(controller.signal)
          .then((data) => {
            const ordenados = [...data]
              .sort((a, b) => b.anio - a.anio)
              .map((p) => ({
                anio: p.anio,
                meses: [...p.meses].sort((a, b) => a - b),
              }));
    
            setPeriodos(ordenados);
    
            if (ordenados.length > 0) {
              const masReciente = ordenados[0];
              setAnioSeleccionado(masReciente.anio);
              setMesSeleccionado(masReciente.meses[masReciente.meses.length - 1] ?? null);
            } else {
              setAnioSeleccionado(null);
              setMesSeleccionado(null);
              setZonas([]);
              setCargando(false);
            }
          })
          .catch((err: unknown) => {
            if (err instanceof Error && err.name === 'AbortError') return;
            setError(err instanceof Error ? err.message : 'Error al cargar los años disponibles.');
            setCargando(false);
          });
    
        return () => controller.abort();

      }, [recargaPeriodosKey]);

      return {periodos, setPeriodos, recargaPeriodosKey, setRecargaPeriodosKey}
}