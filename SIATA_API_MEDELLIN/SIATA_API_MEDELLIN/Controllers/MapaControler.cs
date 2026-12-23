using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using siataMedellin.Aplicacion.Interfaces;

namespace SIATA_API_MEDELLIN.Controllers
{
    [Route("api/mapa")]
    [ApiController]
    public class MapaControler : ControllerBase
    {
        private readonly IMapaService _mapaService;

        public MapaControler(IMapaService mapaService)
        {
             _mapaService = mapaService;
        }

        [HttpGet("resumen-zonas")]
        public async Task<IActionResult> ObtenerResumenZonas(
            [FromQuery] DateTime? desde,
            [FromQuery] DateTime? hasta,
            CancellationToken cancellationToken)
        {
            if (desde.HasValue && hasta.HasValue && desde.Value >= hasta.Value)
                return BadRequest(new { error = "El parámetro 'desde' debe ser menor que 'hasta'." });

            var resultado = await _mapaService.ObtenerResumenZonaAsync(desde, hasta, cancellationToken);
            return Ok(resultado);
        }
        [HttpGet("periodos")]

        public async Task<IActionResult> ObtenerPeriodos(CancellationToken cancellationToken)
        {
            var periodos = await _mapaService.ObtenerPeriodosDisponiblesAsync(cancellationToken);
            return Ok(periodos);

        }



    }
}
