using siataMedellin.Dominio.enums;


namespace siataMedellin.Dominio.servicios
{
    public static class EvaluadorPluviometria
    {
        public static (NivelAlerta Nivel, string Mensaje) Evaluar(decimal acumuladoMm, int totalLecturas)
        {
            if (totalLecturas == 0)
                return (NivelAlerta.sinDatos, "Sin mediciones en la zona");

            if (acumuladoMm <= 100m)
            {
                return (NivelAlerta.Verde, "Precipitación baja");
            }
            else if (acumuladoMm <= 150m)
            {
                return (NivelAlerta.Amarillo, "Precipitación moderada");
            }
            else if (acumuladoMm <= 200m)
            {
                return (NivelAlerta.Naranja, "Precipitación alta");
            }
            else
            {
                return (NivelAlerta.Rojo, "Precipitación muy alta");
            }
        }
    }
}