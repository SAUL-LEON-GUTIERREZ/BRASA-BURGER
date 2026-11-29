# Seguridad, Gestión de Riesgos y Limitaciones para Producción

## 1. Controles de seguridad implementados en el frontend
- **Prevención de XSS y saneamiento de entradas (`src/utils/security.ts`):** Todas las notas de cocina, formularios de checkout, cupones y edición de catálogo pasan por `sanitizeText` (elimina etiquetas HTML y atributos `on*=`) y `sanitizeSafeUrl` (bloquea esquemas `javascript:` y `data:`).
- **Prevención de CSV Injection:** Al exportar pedidos o clientes desde el panel administrativo (`downloadSafeCsv`), las celdas que comienzan con `=`, `+`, `-`, `@`, `\t` o `\r` se neutralizan automáticamente y el archivo incluye BOM UTF-8.
- **Validación estricta de formularios peruanos:** Validación de formato de celular peruano (`^9\d{8}$`), correo electrónico y montos mínimos antes de crear órdenes.
- **Sin exposición de secretos:** El código cliente no contiene claves privadas de API, tokens administrativos ni credenciales de pasarelas de pago.
- **Separación de modo demostración:** El panel `/admin` y la pantalla `/kds` operan exclusivamente sobre datos ficticios almacenados en el navegador del usuario (`LocalStorage` bajo la clave `brasa-burger-demo-v1`).

## 2. Limitaciones pendientes para pasar a producción real
Para operar comercialmente con dinero y clientes reales, se debe conectar la capa de servicios (`src/services/api.contracts.ts`) a un backend privado e implementar:
1. **Autenticación y RBAC en servidor:** Autenticación con Laravel Sanctum / JWT + verificación real de roles (`Super Admin`, `Gerente`, `KDS`) y hashes de contraseña con `bcrypt`/`argon2`.
2. **Base de datos transaccional:** Migración de `LocalStorage` a MySQL/PostgreSQL con bloqueo transaccional de stock e historial auditable de pedidos.
3. **Pasarelas de pago certificadas (PCI-DSS):** Integración backend/webhook con Culqi, Niubiz, Izipay o Yape/Plin empresarial (nunca validar pagos únicamente en el cliente).
4. **Facturación electrónica SUNAT (Perú):** Conexión con OSE/PSE para emisión de Boletas y Facturas electrónicas en formato UBL 2.1 con RUC, serie y correlativo.
5. **Cálculo de totales autoritativo en servidor:** Validación de precios, stock y cupones exclusivamente en el servidor al confirmar la orden.
