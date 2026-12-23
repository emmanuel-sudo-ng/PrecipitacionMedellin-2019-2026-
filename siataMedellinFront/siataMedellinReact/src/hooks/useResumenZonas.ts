import { useState, useEffect, useMemo, type Dispatch, type SetStateAction } from "react";
import type { ZonaResumen } from "../types/mapa";
import { obtenerResumenZonas } from "../services/mapaApi";
interface Props  {
anioSeleccionado : number | null,
mesSeleccionado : number | null,
setCargando : Dispatch<SetStateAction<boolean>>,
setError : Dispatch<SetStateAction<string | null>>,
recargaKey : number
}


export const useResumenZonas = ({anioSeleccionado, mesSeleccionado, setCargando, setError, recargaKey} : Props) => {
    const [zonas, setZonas] = useState<ZonaResumen[]>([]);

     const rangoActivo = useMemo(
        () =>
          anioSeleccionado !== null
            ? obtenerRangoPeriodo(anioSeleccionado, mesSeleccionado)
            : null,
        [anioSeleccionado, mesSeleccionado]
      );

      function obtenerRangoPeriodo(anio: number, mes: number | null) {
  if (mes === null) {
    return { desde: `${anio}-01-01`, hasta: `${anio}-12-31` };
  }
  const mesStr = String(mes).padStart(2, '0');
  const ultimoDia = new Date(anio, mes, 0).getDate();
  return {
    desde: `${anio}-${mesStr}-01`,
    hasta: `${anio}-${mesStr}-${String(ultimoDia).padStart(2, '0')}`,
  };
}

   useEffect(() => {
     if (!rangoActivo) return;
 
     const controller = new AbortController();
     setCargando(true);
     setError(null);
 
    
 
     obtenerResumenZonas(rangoActivo.desde, rangoActivo.hasta,controller.signal)
       .then((data) => {
         setZonas(data);
         setCargando(false);
       })
       .catch((err: unknown) => {
         if (err instanceof Error && err.name === 'AbortError') return;
         setError(err instanceof Error ? err.message : 'Error inesperado al cargar datos.');
         setCargando(false);
       });
 
     return () => controller.abort();
   }, [rangoActivo, recargaKey]);   

   return {zonas,setZonas}

}