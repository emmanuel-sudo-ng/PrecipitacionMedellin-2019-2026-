using siataMedellin.Aplicacion.Interfaces;
using System;
using System.Collections.Generic;
using System.Text;
using Npgsql;
using Microsoft.Extensions.Configuration;
using siataMedellin.Aplicacion.Dtos;
using Dapper;

namespace siataMedellin.Infraestructura.repositorios
{
    public class MapaRepository : IMapaRepository
    {
        private readonly string _connectionString;

        public MapaRepository(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection")
            ?? throw new InvalidOperationException("no hay cadena de conexion");
                }

        private const int DiasPorDefecto = 30;
        private const int MaxDiasRango = 366;

        public async Task<IList<ZonaAcumuladoRegistro>> ObtenerAcumuladoPorZonaAsync(
            DateTime? desde,
            DateTime? hasta,
            CancellationToken cancellationToken = default)
        {
            await using var connection = new NpgsqlConnection(_connectionString);

            DateTime fechaHasta;
            if (hasta.HasValue)
            {
                fechaHasta = hasta.Value.Date;
            }
            else
            {
                var maxDia = await connection.ExecuteScalarAsync<DateTime?>(
                    new CommandDefinition(
                        "SELECT MAX(dia) FROM mv_pluviometria_diaria;",
                        cancellationToken: cancellationToken));

                fechaHasta = maxDia?.Date ?? DateTime.Today;
            }

            var fechaDesde = desde?.Date ?? fechaHasta.AddDays(-(DiasPorDefecto - 1));

            if (fechaDesde > fechaHasta)
            {
                throw new ArgumentException("La fecha 'desde' no puede ser mayor que 'hasta'.");
            }

            if ((fechaHasta - fechaDesde).TotalDays + 1 > MaxDiasRango)
            {
                throw new ArgumentException(
                    $"El rango máximo permitido es de {MaxDiasRango} días.");
            }

            var parameters = new DynamicParameters();
            parameters.Add("Desde", DateTime.SpecifyKind(fechaDesde, DateTimeKind.Unspecified));
            parameters.Add("Hasta", DateTime.SpecifyKind(fechaHasta, DateTimeKind.Unspecified));

            const string sql = """
        WITH acumulado_por_estacion AS (
            SELECT
                e.id AS estacion_id,
                e.zona_id,
                COALESCE(SUM(d.p1_mm), 0) AS p1_mm,
                COALESCE(SUM(d.p2_mm), 0) AS p2_mm,
                COALESCE(SUM(d.lecturas), 0)::int AS lecturas,
                COUNT(d.dia)::int AS dias_con_datos,
                MAX(d.ultima_actualizacion) AS ultima_actualizacion
            FROM estaciones e
            LEFT JOIN mv_pluviometria_diaria d
                ON d.estacion_id = e.id
                AND d.dia >= @Desde::date
                AND d.dia <= @Hasta::date
            GROUP BY e.id, e.zona_id
        )
        SELECT
            z.codigo_mapa AS CodigoMapa,
            z.nombre AS NombreZona,
            COUNT(ae.estacion_id)::int AS CantidadEstaciones,
            COALESCE(ROUND((AVG(ae.p1_mm) FILTER (WHERE ae.lecturas > 0))::numeric, 2), 0) AS AcumuladoP1Mm,
            COALESCE(ROUND((AVG(ae.p2_mm) FILTER (WHERE ae.lecturas > 0))::numeric, 2), 0) AS AcumuladoP2Mm,
            COALESCE(SUM(ae.lecturas), 0)::int AS TotalLecturas,
            MAX(ae.ultima_actualizacion) AS UltimaActualizacion,
            COALESCE(ROUND((AVG(ae.dias_con_datos) FILTER (WHERE ae.lecturas > 0))::numeric, 0), 0)::int AS DiasConDatos
        FROM zonas z
        LEFT JOIN acumulado_por_estacion ae ON ae.zona_id = z.id
        GROUP BY z.codigo_mapa, z.nombre
        ORDER BY z.codigo_mapa;
        """;

            var command = new CommandDefinition(sql, parameters, cancellationToken: cancellationToken);
            var resultado = await connection.QueryAsync<ZonaAcumuladoRegistro>(command);
            return resultado.AsList();
        }

        public async Task<IList<PeriodoDisponibleRegistro>> ObtenerPeriodosDisponiblesAsync(
            CancellationToken cancellationToken = default)
        {
            const string sql = """
        SELECT DISTINCT
            EXTRACT(YEAR FROM dia)::int AS Anio,
            EXTRACT(MONTH FROM dia)::int AS Mes
        FROM mv_pluviometria_diaria
        ORDER BY Anio DESC, Mes ASC;
        """;

            await using var connection = new NpgsqlConnection(_connectionString);
            var command = new CommandDefinition(sql, cancellationToken: cancellationToken);
            var filas = await connection.QueryAsync<PeriodoFila>(command);

            return filas
                .GroupBy(f => f.Anio)
                .Select(g => new PeriodoDisponibleRegistro(
                    g.Key,
                    g.Select(f => f.Mes).OrderBy(m => m).ToArray()))
                .OrderByDescending(p => p.Anio)
                .ToList();
        }

        private sealed class PeriodoFila
        {
            public int Anio { get; set; }
            public int Mes { get; set; }
        }

    }
}
