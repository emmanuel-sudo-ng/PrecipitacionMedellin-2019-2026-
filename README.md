# Dashboard Pluviométrico de Medellín (SIATA)

Aplicación web para monitorear y visualizar la precipitación acumulada por comuna en Medellín a partir de datos abiertos del **Sistema de Alerta Temprana de Medellín**.

Combina un mapa interactivo coroplético, indicadores resumidos, tabla comparativa por comuna y filtros dinámicos por año y mes.

## Características principales

- **Mapa interactivo por comunas (Leaflet):** polígonos cargados desde GeoJSON (`limite_catastral_de_comun.json`), coloreados según el nivel de alerta, con tooltips detallados (acumulado P1/P2, número de estaciones, lecturas, estado y última actualización), marcadores de estaciones, leyenda dinámica y botón para centrar el mapa en Medellín.
- **Filtros por periodo:** consulta de un mes específico o del año completo.
- **Evaluación normalizada a 30 días:** cuando el rango consultado supera los 31 días, el backend evalúa el nivel de alerta con el equivalente mensual sin alterar el acumulado real mostrado al usuario.
- **Experiencia de carga fluida:** indicadores de actualización y cancelación automática de peticiones.


## Tecnologías utilizadas

### Backend (`SIATA_API_MEDELLIN`)
- **.NET 8 / ASP.NET Core** (arquitectura por capas: `Dominio`, `Aplicacion`, `Infraestructura` y API)
- **PostgreSQL** con **Npgsql** y **Dapper** (`DynamicParameters` y `CommandDefinition`)
- Vista materializada `mv_pluviometria_diaria` para consultas rápidas por rango de fechas

### Frontend (`siataMedellinFront`)
- **React + TypeScript + Vite**
- **Leaflet** para mapas interactivos y capas GeoJSON
- **CSS** personalizado para el dashboard, leyenda del mapa, estados de carga y pie de página

## Lógica de evaluación y niveles de alerta

El backend (`EvaluadorPluviometria`) clasifica cada comuna según la precipitación evaluada en `mm` (para un mes) o en su equivalente normalizado **`mm / 30 días`** cuando el rango consultado supera los 31 días:

$$\text{Equivalente mensual} = \left(\frac{\text{Acumulado P1 (mm)}}{\text{Días con datos}}\right) \times 30$$

| Nivel | Rango (`mm` / `mm por 30 días`) | Mensaje de estado |
| :--- | :--- | :--- |
| **Verde** | `≤ 100` | Precipitación baja |
| **Amarillo** | `100 – 150` | Precipitación moderada |
| **Naranja** | `150 – 200` | Precipitación alta |
| **Rojo** | `> 200` | Precipitación muy alta |
| **Sin datos** | `0` lecturas | Sin mediciones en la zona |

> **Nota:** en la vista anual se conserva el total real acumulado en la respuesta de la API, mientras el nivel de alerta se calcula sobre el valor normalizado (agregando el texto `equiv. X mm/30 días` al estado).

## Endpoints principales de la API

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/mapa/periodos` | Lista los años y meses con registros disponibles en `mv_pluviometria_diaria`. |
| `GET` | `/api/mapa/resumen-zonas?desde=YYYY-MM-DD&hasta=YYYY-MM-DD` | Devuelve el resumen por comuna (acumulado P1/P2, estaciones, lecturas, nivel de alerta, mensaje y última actualización). El rango es inclusivo, usa los últimos 30 días por defecto si se omiten fechas y admite hasta `366` días por consulta. |

## Requisitos previos

- [.NET 10 SDK](https://dotnet.microsoft.com/)
- [Node.js](https://nodejs.org/) (v18 o superior) y npm
- **PostgreSQL** con el esquema del proyecto (`zonas`, `estaciones` y la vista materializada `mv_pluviometria_diaria` con las columnas `estacion_id`, `dia`, `p1_mm`, `p2_mm`, `lecturas` y `ultima_actualizacion`)

## Instalación y ejecución en local

### 1. Clonar el repositorio

```bash
git clone <URL-DEL-REPOSITORIO>
cd Siata-medellin
```

### 2. Configurar y ejecutar el backend (`SIATA_API_MEDELLIN`)

1. Dentro de la carpeta del proyecto API (donde se encuentra `Program.cs`), crea o edita `appsettings.Development.json` con tu cadena de conexión real a PostgreSQL (este archivo está ignorado por Git):

   ```json
   {
     "ConnectionStrings": {
       "DefaultConnection": "Host=localhost;Port=5432;Database=TU_BD;Username=TU_USUARIO;Password=TU_CLAVE_REAL"
     }
   }
   ```

2. Desde esa misma carpeta, levanta la API:

   ```bash
   dotnet run
   ```


### 3. Configurar y ejecutar el frontend (`siataMedellinFront`)

1. Entra a la carpeta del frontend e instala las dependencias:

   ```bash
   cd siataMedellinFront
   npm install
   ```

2. Crea un archivo `.env` en `siataMedellinFront/` apuntando a la URL donde corre tu backend local (por ejemplo, la que aparece en `launchSettings.json`):

   ```env
   VITE_API_URL=https://localhost:<PUERTO>
   ```

3. Inicia el servidor de desarrollo:

   ```bash
   npm run dev
   ```

4. Abre la dirección local que muestre Vite en la terminal.

## Fuente de datos

Los datos pluviométricos utilizados en este proyecto provienen del portal de datos abiertos de SIATA: [datos.siata.gov.co](https://datos.siata.gov.co).
