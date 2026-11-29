# BRASA BURGER — E-Commerce Gastronómico Premium

Plataforma web comercial e instalable (PWA) para hamburgueserías y cadenas gastronómicas en Perú, diseñada y desarrollada por **HONKO Software**.

- **Repositorio oficial:** `https://github.com/SAUL-LEON-GUTIERREZ/brasa-burger`
- **Demostración en vivo:** `https://saul-leon-gutierrez.github.io/brasa-burger/`
- **Moneda y mercado:** Soles peruanos (`S/`) · Perú (IGV 18% referencial)
- **Estado:** Producto demostrativo público con persistencia local (`LocalStorage`) y contratos preparados para backend Laravel + MySQL.

---

## Características principales

### 1. Tienda Online Orientada a Conversión
- **Encabezado y barra de contexto:** Barra promocional superior descartable, selector de **Delivery vs. Recojo en tienda**, selector de **6 sucursales en Lima**, buscador instantáneo inteligente, cuenta demo **Club Brasa** y carrito lateral dinámico.
- **Catálogo de 34 productos en 9 categorías:** Promociones, Hamburguesas Clásicas, Premium, Pollo, Combos Personales, Combos Familiares, Acompañamientos, Bebidas y Postres.
- **Personalización profunda:** Selección de tamaño/variante, retiro de ingredientes, agregados pagados, notas de cocina sanitizadas y recomendaciones de venta cruzada (*cross-sell*).
- **Checkout peruano demostrativo:** Compra como invitado o con perfil Club Brasa, programación de horarios, cupones de descuento (`BIENVENIDO15`, `BRASAFUEGO`, `CHICHA5`, `FAMILIA20`), canje de puntos y métodos de pago simulados (**Yape**, **Plin**, **Tarjeta**, **Efectivo** con cálculo de vuelto).
- **Seguimiento visual del pedido:** Línea de tiempo en vivo sincronizada con cocina y boleta demostrativa.
- **WhatsApp flotante configurable** desde el panel administrativo.

### 2. Panel Administrativo Ejecutivo (`#/admin`)
Entorno separado visualmente de la tienda y marcado explícitamente como **Modo Demostración**:
- Dashboard ejecutivo con KPIs, filtro por rango de fechas y gráficos interactivos (**Recharts**).
- Gestión de pedidos en tiempo real simulados con búsqueda, paginación y exportación CSV segura.
- CRUD completo de productos, disponibilidad, precios e imágenes.
- Control de inventario e ingredientes con alertas de stock bajo y reposición rápida.
- Gestión de cupones promocionales y edición en vivo de los banners publicitarios de la portada.
- Clientes Club Brasa, sucursales y zonas de reparto en Lima, roles simulados, reportes y configuración del negocio.

### 3. Pantalla de Cocina — Kitchen Display System (`#/kds`)
- Flujo completo de 7 estados: `Pedido recibido` → `Confirmado` → `En preparación` → `Listo para entregar` → `En camino` → `Entregado` / `Cancelado`.
- Temporizadores en vivo (`mm:ss`), prioridades (`Normal`, `Alta`, `Urgente`), filtro por sede y simulador de pedidos entrantes.

### 4. Optimización Técnica, SEO y PWA
- **PWA instalable:** `vite-plugin-pwa`, Web App Manifest completo, íconos PNG `192x192`, `512x512`, `maskable` y `apple-touch-icon`, indicador de modo sin conexión.
- **SEO Técnico:** Metadatos Open Graph, Twitter Card y datos estructurados `Schema.org` (`Restaurant`).

---

## Arquitectura y estructura de carpetas

```text
brasa-burger/
├── .github/workflows/deploy.yml       # CI/CD automático hacia GitHub Pages
├── docs/
│   ├── ARCHITECTURE_AND_LARAVEL_INTEGRATION.md
│   └── SECURITY_AND_LIMITATIONS.md
├── e2e/storefront.spec.ts             # Pruebas end-to-end con Playwright
├── public/                            # Íconos PWA y favicon SVG original
├── src/
│   ├── assets/images/                 # Fotografía gastronómica propia del proyecto
│   ├── components/                    # Header, Footer, CartDrawer, ProductModal, ProductCard, PWA
│   ├── config/brand.config.ts         # Configuración centralizada de marca y rutas
│   ├── data/                          # Catálogo (34 productos) y semillas Lima
│   ├── hooks/                         # Hooks de instalación PWA y conectividad
│   ├── pages/                         # HomePage, CatalogPage, CheckoutPage, OrderTrackingPage, AdminPage, KdsPage
│   ├── services/                      # Contratos API REST, lógica de negocio y adaptadores futuros
│   ├── store/useAppStore.ts           # Estado global Zustand + persistencia LocalStorage
│   ├── types/domain.ts                # Tipado estricto TypeScript
│   └── utils/                         # Seguridad (XSS/CSV/validación) y formateo PEN
├── index.html
├── package.json
├── vite.config.ts
├── vitest.config.ts
└── playwright.config.ts
```

---

## Instalación y ejecución local

### Requisitos previos
- Node.js 20 o superior
- npm 10 o superior

### Pasos
```bash
# 1. Clonar el repositorio
git clone https://github.com/SAUL-LEON-GUTIERREZ/brasa-burger.git
cd brasa-burger

# 2. Instalar dependencias
npm install

# 3. Ejecutar servidor de desarrollo (puerto 3000)
npm run dev

# 4. Verificar tipos TypeScript
npm run lint

# 5. Ejecutar pruebas unitarias y de componentes (Vitest)
npm run test

# 6. Compilar para producción estándar o GitHub Pages
npm run build
npm run build:gh-pages
```

### Pruebas End-to-End (Playwright)
```bash
npx playwright install chromium
npm run test:e2e
```

---

## Publicación en GitHub Pages

1. Sube este proyecto al repositorio `https://github.com/SAUL-LEON-GUTIERREZ/brasa-burger` en la rama `main`.
2. En GitHub, ve a **Settings → Pages → Build and deployment** y selecciona **Source: GitHub Actions**.
3. El workflow `.github/workflows/deploy.yml` ejecutará automáticamente `npm run lint`, `npm run test`, `npm run build:gh-pages` (con `base: '/brasa-burger/'`) y publicará el sitio en:
   `https://saul-leon-gutierrez.github.io/brasa-burger/`

---

## Créditos y licencias

- **Código fuente:** Licencia MIT (`LICENSE`), desarrollado por **HONKO Software**.
- **Fotografías gastronómicas:** Activos originales generados localmente para este proyecto en `src/assets/images/` libres de marcas protegidas de terceros.
- **Iconografía UI:** `lucide-react` (Licencia ISC).
- **Tipografías:** Google Fonts (`Bricolage Grotesque`, `Plus Jakarta Sans`, `JetBrains Mono` bajo licencia SIL Open Font License).
