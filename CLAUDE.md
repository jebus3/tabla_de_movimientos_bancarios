# Tabla de Movimientos Bancarios

Módulo interno para operadores de un banco digital. Permite revisar el historial de transacciones de las cuentas de clientes con filtros, paginación y exportación a CSV.

---

## Stack

- React 18 + TypeScript (sin `any`, sin excepciones)
- Vite como bundler
- CSS Modules o Tailwind, lo que quede más limpio
- Vitest para los tests del bonus

Arrancar con `npm create vite@latest . -- --template react-ts` en la raíz del repo.

---

## Estructura de carpetas que voy a usar

```
src/
  components/
    TransactionTable/
      TransactionTable.tsx
      TransactionTable.module.css
      SkeletonRow.tsx
    Filters/
      Filters.tsx
      Filters.module.css
    Pagination/
      Pagination.tsx
    ExportButton/
      ExportButton.tsx
  hooks/
    useTransactions.ts
  services/
    mockServer.ts       ← simula el backend
  data/
    transactions.ts     ← los 200+ registros mock
  utils/
    formatCurrency.ts
    exportCsv.ts
    buildQueryParams.ts
  types/
    index.ts
  App.tsx
  main.tsx
```

---

## Tipos base

Definir todo en `src/types/index.ts` desde el principio para no andar importando cosas sueltas.

```typescript
export type Currency = 'USD' | 'EUR' | 'CLP' | 'BTC'
export type TransactionType = 'credit' | 'debit'
export type TransactionStatus = 'completed' | 'pending' | 'failed'

export interface Transaction {
  id: string
  date: string
  description: string
  type: TransactionType
  status: TransactionStatus
  amount: number
  currency: Currency
  accountOrigin: string
  accountDestination: string
}

export interface FetchParams {
  page: number
  pageSize: number
  filters: {
    dateFrom?: string
    dateTo?: string
    type?: TransactionType
    status?: TransactionStatus
    currency?: Currency
    amountMin?: number
    amountMax?: number
    search?: string
  }
}

export interface FetchResult {
  data: Transaction[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export type FilterState = FetchParams['filters']
```

---

## Datos mock

`src/data/transactions.ts` — generar al menos 200 registros variados. Usar un script o loop para que no sea todo a mano. Mezclar todas las monedas, tipos y estados de forma aleatoria pero con seed fijo para que sea reproducible.

Cuentas de ejemplo realistas: `CL-001-2024`, `US-442-BNK`, etc. Descripciones variadas: "Transferencia entre cuentas", "Pago de servicios", "Comisión bancaria", "Retiro ATM", "Depósito nómina", etc.

---

## Mock server

`src/services/mockServer.ts` — esta función simula el backend completo:

1. Recibe `FetchParams`
2. Aplica todos los filtros sobre el array completo
3. Aplica paginación (slice)
4. Retorna `FetchResult`
5. Delay de 600ms con `setTimeout` dentro de una Promise
6. 10% de probabilidad de rechazar la Promise con un error

El orden de aplicación: filtros → ordenamiento (si se implementa) → paginación.

---

## Hook useTransactions

`src/hooks/useTransactions.ts` — encapsula toda la lógica.

Estado interno con `useReducer`:
- `filters: FilterState`
- `page: number`
- `pageSize: 10 | 25 | 50`
- `data: Transaction[]`
- `total: number`
- `totalPages: number`
- `loading: boolean`
- `error: string | null`

El hook debe:
- Llamar al mock server cada vez que cambien filters, page o pageSize
- Sincronizar filters y page con la URL (`URLSearchParams`) en ambas direcciones: al montar leer los params, al cambiar escribirlos
- Exponer funciones: `setFilters`, `setPage`, `setPageSize`, `clearFilters`, `retry`
- Al cambiar filtros, resetear page a 1 automáticamente

Cuando se monta, leer la URL primero y cargar con esos filtros si existen.

---

## Formateo de montos

`src/utils/formatCurrency.ts`

```typescript
export function formatCurrency(amount: number, currency: Currency): string {
  // USD/EUR → Intl.NumberFormat con 2 decimales
  // CLP → sin decimales, separador de miles con punto
  // BTC → 8 decimales con símbolo ₿
}
```

Este helper es candidato directo para test unitario.

---

## Tabla principal

`src/components/TransactionTable/TransactionTable.tsx`

Columnas: Fecha, Descripción, Tipo, Estado, Monto, Cuenta Origen.

- Fecha formateada como `dd/mm/yyyy HH:mm` (sin librerías externas, con `Date` nativo)
- Monto: usar `formatCurrency`. Color rojo para `debit`, verde para `credit`
- Fila con `status === 'failed'`: fondo ligeramente diferenciado (gris claro o tachado en texto)
- Bonus: columna extra con ícono de info que muestra tooltip con `accountDestination` al hacer hover
- Bonus: headers de Fecha y Monto clickeables para ordenar (toggle asc/desc), mantener filtros activos

Mientras carga mostrar `SkeletonRow` — filas con bloques grises animados en lugar de texto real. No usar spinner.

Estado de error: mensaje con botón "Reintentar" que llama a `retry`.

Estado vacío: mensaje cuando `data.length === 0` y no está cargando.

---

## Filtros

`src/components/Filters/Filters.tsx`

Controles:
- Date pickers (inputs `type="date"`) para `dateFrom` y `dateTo`
- Select para `type`: Todos / Crédito / Débito
- Select para `status`: Todos / Completed / Pending / Failed
- Select para `currency`: Todas / USD / EUR / CLP / BTC
- Inputs numéricos para `amountMin` y `amountMax`
- Input texto para `search` con debounce de 300ms (implementar con `useEffect` + `setTimeout`, no librería)
- Botón "Limpiar filtros" que llama a `clearFilters`

Los filtros deben leerse de la URL al montar para que los links directos funcionen.

---

## Paginación

`src/components/Pagination/Pagination.tsx`

- Mostrar: página actual, total de páginas, total de registros
- Botones: primera, anterior, siguiente, última
- Select para cambiar pageSize: 10 / 25 / 50
- Bonus: persistir pageSize en `localStorage`

---

## Exportar CSV

`src/utils/exportCsv.ts`

- Recibe el array filtrado completo (no solo la página actual — hacer una llamada al mock con pageSize muy grande o con todos los registros)
- Headers en español: Fecha, Descripción, Tipo, Estado, Monto, Moneda, Cuenta Origen, Cuenta Destino
- Montos como números planos, moneda en columna separada
- Nombre del archivo: `movimientos-YYYY-MM-DD.csv`
- Generar con Blob + URL.createObjectURL, no librería externa

`src/components/ExportButton/ExportButton.tsx` — botón simple que al hacer click llama al servicio y dispara la descarga. Mostrar estado de carga mientras genera.

---

## Tests (bonus)

Vitest + @testing-library/react si se testean componentes, o solo Vitest para lógica pura.

Candidatos claros:
- `formatCurrency.ts` — cada caso de moneda
- `mockServer.ts` — que los filtros funcionen correctamente
- `useTransactions` — con mock del servicio, probar que los estados cambian bien

---

## Orden de implementación sugerido

1. Setup del proyecto con Vite, instalar dependencias
2. Tipos en `src/types/index.ts`
3. Datos mock en `src/data/transactions.ts`
4. Mock server en `src/services/mockServer.ts`
5. Utilidades: `formatCurrency.ts`, `exportCsv.ts`, `buildQueryParams.ts`
6. Hook `useTransactions.ts`
7. Componente `TransactionTable` con skeleton y estados
8. Componente `Filters`
9. Componente `Pagination`
10. Componente `ExportButton`
11. Integrar todo en `App.tsx`
12. Pulir estilos y estados visuales
13. Tests del bonus

---

## Cosas que no deben pasar

- Nada de `any` en TypeScript, ni siquiera en mocks
- No instalar librerías de fecha (day.js, date-fns) — usar `Date` nativo
- No instalar librerías de CSV — generar con Blob manual
- No usar spinner genérico — siempre skeleton en la tabla
- Los filtros deben estar en la URL, no solo en estado local
- El CSV debe exportar todos los registros filtrados, no solo la página visible

---

## Notas de entrega

- README con instrucciones para correr el proyecto (`npm install && npm run dev`)
- App corriendo en `localhost:5173` con `npm run dev`
- Repo en GitHub con historial de commits razonable
