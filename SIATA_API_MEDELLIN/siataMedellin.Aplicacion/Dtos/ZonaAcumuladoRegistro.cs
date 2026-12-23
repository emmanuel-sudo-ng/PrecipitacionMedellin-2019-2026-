
using System;
using System.Collections.Generic;
using System.Text;

namespace siataMedellin.Aplicacion.Dtos
{
    public class ZonaAcumuladoRegistro
    {
        public string CodigoMapa { get; set; } = string.Empty;
        public string NombreZona { get; set; } = string.Empty;
        public int CantidadEstaciones { get; set; }
        public decimal AcumuladoP1Mm { get; set; }
        public decimal AcumuladoP2Mm { get; set; }
        public int TotalLecturas { get; set; }
        public DateTime? UltimaActualizacion { get; set; }

        public int DiasConDatos { get; set; }
    }
}
