# Tabla de Movimientos Bancarios

Módulo interno para operadores de un banco digital. Permite revisar el historial de transacciones de cuentas de clientes con filtros, paginación y exportación a CSV.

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

## Qué se construyó

- Tabla con 220 registros mock generados con seed fijo (reproducibles)
- Filtros por fecha, tipo, estado, moneda, monto mínimo/máximo y búsqueda con debounce de 300ms
- Filtros sincronizados con la URL como query params, se pueden compartir como link directo
- Paginación server-side simulada con opciones de 10, 25 y 50 registros por página
- pageSize persistido en localStorage
- Skeleton loader animado mientras carga (sin spinner)
- Estado de error con botón de reintentar
- Estado vacío cuando no hay resultados
- Exportación a CSV con todos los registros filtrados (no solo la página visible)
- Ordenamiento por fecha y monto clickeando el header de la columna
- Tooltip con cuenta destino al hacer hover en la columna de info

### Formateo de montos

| Moneda | Formato |
|--------|---------|
| USD    | `$1,234.56` |
| EUR    | `€1,234.56` |
| CLP    | `$150.000` (sin decimales) |
| BTC    | `₿0.00123456` (8 decimales) |

---

## Stack

- React 18 + TypeScript (sin `any`)
- Vite
- CSS Modules
- Vitest para tests

---

## Tests

Se cubren dos módulos con 21 tests en total:

- `formatCurrency` — todos los casos de moneda (USD, EUR, CLP, BTC)
- `mockServer` — filtros, paginación, errores aleatorios

---

## Notas sobre el proceso

Al ser una prueba técnica, se tomaron algunas libertades que en un proyecto real no correspondería:

- **Se trabajó directamente en `main`** sin crear ramas por feature. En un flujo normal habría una rama por cada componente o módulo y se haría PR antes de mergear.
- **Los commits no siguen un estándar estricto de equipo** (sin conventional commits acordados, sin templates).
- El mock server simula un 10% de errores aleatorios para probar el estado de error — en producción eso no existiría.
