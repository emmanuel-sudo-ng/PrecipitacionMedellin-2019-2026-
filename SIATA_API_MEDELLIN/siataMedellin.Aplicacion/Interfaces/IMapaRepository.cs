using System;
using System.Collections.Generic;
using System.Text;
using siataMedellin.Aplicacion.Dtos;

namespace siataMedellin.Aplicacion.Interfaces
{
    public interface IMapaRepository
    {
        Task<IList<ZonaAcumuladoRegistro>> ObtenerAcumuladoPorZonaAsync(
        DateTime? desde,
        DateTime? hasta,
        CancellationToken cancellationToken = default);
       Task<IList<PeriodoDisponibleRegistro>> ObtenerPeriodosDisponiblesAsync(
       CancellationToken cancellationToken = default);
    
    
    }


    }
