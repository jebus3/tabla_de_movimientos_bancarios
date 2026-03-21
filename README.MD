# Tabla de Movimientos Bancarios — yol1.com

Módulo interno para operadores de un banco digital. Permite revisar el historial de transacciones de cuentas de clientes con filtros, paginación, exportación a CSV y soporte de tema claro/oscuro.

---

## Cómo correr el proyecto

```bash
npm install
npm run dev
```

La app queda disponible en `http://localhost:5173`.

Para correr los tests:

```bash
npm run test
```

---

## Funcionalidades

### Tabla de transacciones
- 220 registros mock generados con seed fijo (siempre reproducibles)
- Columnas: Fecha, Descripción, Tipo, Estado, Monto, Cuenta Origen, Destino (tooltip hover)
- Ordenamiento por Fecha y Monto clickeando el header de la columna (toggle asc/desc)
- Filas con estado `failed` visualmente diferenciadas
- Montos en verde para créditos, rojo para débitos
- Skeleton loader animado mientras carga (sin spinner)
- Estado de error con botón "Reintentar"
- Estado vacío cuando no hay resultados

### Filtros
- Rango de fechas (desde / hasta)
- Tipo: Crédito / Débito / Todos
- Estado: Completada / Pendiente / Fallida / Todos
- Moneda: USD / EUR / CLP / BTC / Todas
- Monto mínimo y máximo
- Búsqueda por descripción, cuenta o ID con debounce de 300ms
- Botón para limpiar todos los filtros
- Filtros sincronizados con la URL como query params — los links se pueden compartir directamente

### Paginación
- Server-side simulada: el mock server filtra y pagina antes de responder
- Opciones de 10, 25 y 50 registros por página
- Botones: primera, anterior, siguiente, última
- Tamaño de página persistido en `localStorage`

### Exportación CSV
- Exporta todos los registros que coinciden con los filtros activos, no solo la página visible
- Headers en español
- Montos como números planos, moneda en columna separada
- Nombre del archivo: `movimientos-YYYY-MM-DD.csv`
- Generado con Blob nativo, sin librerías externas

### Formateo de montos

| Moneda | Formato |
|--------|---------|
| USD    | `$1,234.56` |
| EUR    | `€1,234.56` |
| CLP    | `$150.000` (sin decimales) |
| BTC    | `₿0.00123456` (8 decimales) |

### Tema claro / oscuro
- Botón en el header para alternar entre dark mode y light mode
- Preferencia guardada en `localStorage` y restaurada al recargar
- Transición suave entre temas con CSS custom properties

---

## Stack

- React 18 + TypeScript (sin `any`)
- Vite
- CSS Modules
- Vitest + @testing-library/react para tests
- Fuentes: Plus Jakarta Sans + Manrope vía Google Fonts

---

## Estructura del proyecto

```
src/
  components/
    ExportButton/
    Filters/
    Pagination/
    ThemeToggle/        ← botón light/dark mode
    TransactionTable/   ← incluye SkeletonRow
  hooks/
    useTransactions.ts       ← toda la lógica de fetching, filtros y paginación
    useTransactions.test.ts
    useTheme.ts              ← manejo del tema claro/oscuro
  services/
    mockServer.ts       ← simula el backend con delay y errores aleatorios
  data/
    transactions.ts     ← 220 registros mock con seed fijo
  utils/
    buildQueryParams.ts
    exportCsv.ts
    formatCurrency.ts
  types/
    index.ts
  App.tsx
  main.tsx
```

---

## Tests

31 tests en total cubriendo lógica pura y el hook principal:

- `formatCurrency` — un caso por cada moneda (USD, EUR, CLP, BTC)
- `mockServer` — filtros por tipo, estado, moneda, monto, búsqueda, paginación y errores aleatorios
- `useTransactions` — estados de carga, error, retry, setFilters, clearFilters, setPageSize, sincronización con URL y persistencia en localStorage

---

## Notas sobre el proceso

Al ser una prueba técnica, se tomaron algunas libertades que en un proyecto real no corresponderían:

- **Se trabajó directamente en `main`** sin crear ramas por feature. En un flujo normal habría una rama por componente o módulo y se haría PR antes de mergear.
- **Los commits no siguen un estándar estricto de equipo** (sin conventional commits acordados ni templates).
- El mock server simula un 10% de errores aleatorios para poder probar el estado de error — en producción eso no existiría.
