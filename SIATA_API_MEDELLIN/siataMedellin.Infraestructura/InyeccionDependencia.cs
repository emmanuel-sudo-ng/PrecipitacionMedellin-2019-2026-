using Microsoft.Extensions.DependencyInjection;
using siataMedellin.Aplicacion.Interfaces;
using siataMedellin.Infraestructura.repositorios;
using System;
using System.Collections.Generic;
using System.Runtime.CompilerServices;
using System.Text;

namespace siataMedellin.Infraestructura
{
    public static class InyeccionDependencia
    {
        public static IServiceCollection AddInfrastructure(this IServiceCollection services)
        {
            services.AddScoped<IMapaRepository, MapaRepository>();
            return services;
        }

    }
}
