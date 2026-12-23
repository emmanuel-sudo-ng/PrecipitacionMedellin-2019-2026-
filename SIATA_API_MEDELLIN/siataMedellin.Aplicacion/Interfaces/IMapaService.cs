using siataMedellin.Aplicacion.Dtos;
using System;
using System.Collections.Generic;
using System.Text;

namespace siataMedellin.Aplicacion.Interfaces
{
    public interface IMapaService
    {
        Task<IList<ZonaResumenDto>> ObtenerResumenZonaAsync(DateTime? desde, DateTime? hasta, CancellationToken cancellationToken = default);
        Task<IList<PeriodoDisponibleRegistro>> ObtenerPeriodosDisponiblesAsync(
       CancellationToken cancellationToken = default);

    }
}
