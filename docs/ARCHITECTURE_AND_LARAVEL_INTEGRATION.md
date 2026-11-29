# Arquitectura Técnica y Guía de Integración Backend (Laravel + MySQL)

## Capas de la aplicación
1. **Presentación (`src/pages`, `src/components`):** Componentes React funcionales desacoplados con Tailwind CSS y Framer/Motion.
2. **Estado global (`src/store/useAppStore.ts`):** Zustand con persistencia local para la versión demostrativa.
3. **Capa de servicios y contratos (`src/services/`):** Define interfaces TypeScript (`RestaurantRepository`, `PaymentGatewayAdapter`, `SunatElectronicInvoiceAdapter`, `PosSyncAdapter`) listas para reemplazar el adaptador local por peticiones `fetch` hacia una API REST en Laravel.

## Endpoints sugeridos para backend Laravel
- `GET /api/v1/catalog` → Lista de productos, variantes, extras e ingredientes activos.
- `GET /api/v1/branches` → Sedes en Lima, zonas de reparto y tarifas vigentes.
- `POST /api/v1/coupons/validate` → Validación autoritativa de cupones en servidor.
- `POST /api/v1/orders` → Creación transaccional del pedido, descuento de inventario y emisión de evento en tiempo real (Laravel Reverb / Pusher) hacia KDS.
- `PATCH /api/v1/kds/orders/{id}/status` → Transición de estados en cocina protegida por rol `Chef KDS`.
- `POST /api/v1/sunat/emit` → Emisión asíncrona de Boleta / Factura electrónica peruana.
