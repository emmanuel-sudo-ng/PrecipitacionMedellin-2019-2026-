using siataMedellin.Aplicacion.Dtos;
using siataMedellin.Aplicacion.Interfaces;
using siataMedellin.Dominio.servicios;

namespace siataMedellin.Aplicacion.servicios
{
    public class MapaService : IMapaService
    {
        private readonly IMapaRepository _mapaRepository;

        public MapaService(IMapaRepository mapaRepository)
        {
            _mapaRepository = mapaRepository;
        }

        public async Task<IList<ZonaResumenDto>> ObtenerResumenZonaAsync(
            DateTime? desde,
            DateTime? hasta,
            CancellationToken cancellationToken = default)
        {
            var filas = await _mapaRepository.ObtenerAcumuladoPorZonaAsync(
                desde, hasta, cancellationToken);

            var esRangoLargo = desde.HasValue && hasta.HasValue
                && (hasta.Value.Date - desde.Value.Date).TotalDays + 1 > 31;

            return filas.Select(fila =>
            {
                var acumuladoPrincipal = fila.AcumuladoP1Mm;

                var usaPromedioMensual = esRangoLargo && fila.DiasConDatos > 0;
                var valorParaEvaluar = usaPromedioMensual
                    ? Math.Round((acumuladoPrincipal / fila.DiasConDatos) * 30m, 2)
                    : acumuladoPrincipal;

                var (nivel, mensajeBase) = EvaluadorPluviometria.Evaluar(
                    valorParaEvaluar, fila.TotalLecturas);

                var mensaje = usaPromedioMensual && fila.TotalLecturas > 0
                    ? $"{mensajeBase} (equiv. {valorParaEvaluar:0.#} mm/30 días)"
                    : mensajeBase;

                return new ZonaResumenDto(
                    fila.CodigoMapa,
                    fila.NombreZona,
                    fila.CantidadEstaciones,
                    acumuladoPrincipal,
                    fila.AcumuladoP1Mm,
                    fila.AcumuladoP2Mm,
                    fila.TotalLecturas,
                    nivel,
                    mensaje,
                    fila.UltimaActualizacion
                );
            }).ToList();
        }

        public async Task<IList<PeriodoDisponibleRegistro>> ObtenerPeriodosDisponiblesAsync(
            CancellationToken cancellationToken = default)
        {
            return await _mapaRepository.ObtenerPeriodosDisponiblesAsync(cancellationToken);
        }
    }
}