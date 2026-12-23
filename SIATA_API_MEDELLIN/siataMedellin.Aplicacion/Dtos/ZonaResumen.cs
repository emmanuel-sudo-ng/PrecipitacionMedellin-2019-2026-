using System;
using System.Collections.Generic;
using System.Text;
using siataMedellin.Dominio.enums;

namespace siataMedellin.Aplicacion.Dtos
{
    public record ZonaResumenDto
    (
        string CodigoMapa,
    string NombreZona,
    int CantidadEstaciones,
    decimal AcumuladoMm,
    decimal AcumuladoP1Mm,
    decimal AcumuladoP2Mm,
    int TotalLecturas,
    NivelAlerta NivelAlerta,
    string MensajeEstado,
    DateTime? UltimaActualizacion
    );

}
