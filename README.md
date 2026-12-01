<div align="center">
  <img src="public/icon.svg" alt="Logotipo BRASA BURGER" width="92" />
  <h1>BRASA BURGER</h1>
  <p><strong>Parrilla al carbón · Comercio electrónico gastronómico · Perú</strong></p>
  <p>Una experiencia digital de pedidos, gestión comercial y operación de cocina, desarrollada por <a href="https://honkosoftware.com">HONKO Software</a>.</p>
  <p>
    <img src="https://img.shields.io/badge/React-19-20232a?logo=react" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-7-3178c6?logo=typescript&logoColor=white" alt="TypeScript 7" />
    <img src="https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white" alt="Vite 8" />
    <img src="https://img.shields.io/badge/PWA-instalable-ff651d" alt="PWA" />
    <img src="https://img.shields.io/badge/Licencia-MIT-green" alt="MIT" />
    <img src="https://img.shields.io/badge/Estado-Demo%20p%C3%BAblica-orange" alt="Demo pública" />
  </p>
  <img src="src/assets/images/hero_brasa_burger_1795785691467.jpg" width="100%" alt="Fotografía gastronómica de la campaña BRASA BURGER" />
  <p><a href="https://saul-leon-gutierrez.github.io/brasa-burger/">Abrir demo (disponibilidad no confirmada)</a> · <a href="#instalación-local">Instalación</a> · <a href="#entornos-y-rutas">Módulos</a> · <a href="#seguridad-y-producción">Seguridad</a></p>
</div>

> **Estado al 1 de diciembre de 2026:** proyecto demostrativo público. La rama `main` conserva la versión original; la evolución comercial está en [feat/campaign-home](https://github.com/SAUL-LEON-GUTIERREZ/BRASA-BURGER/tree/feat/campaign-home), con el [PR #2 abierto](https://github.com/SAUL-LEON-GUTIERREZ/BRASA-BURGER/pull/2), actualmente sin integración confirmada. El [último despliegue consultado](https://github.com/SAUL-LEON-GUTIERREZ/BRASA-BURGER/actions/runs/46695321868) falló. No se garantiza la disponibilidad de la demo en línea.

## Una plataforma, tres experiencias

| 🛒 Comercio digital | 📊 Gestión empresarial | 🍳 Operación de cocina |
| :--- | :--- | :--- |
| Descubrir productos y personalizar pedidos | Consultar pedidos, catálogo e indicadores | Organizar la preparación y actualizar estados |
| Promociones y fidelización en la rama de evolución | Inventario y configuración comercial | Seguimiento operativo |
| Enfoque: conversión y facilidad de compra | Enfoque: control del negocio | Enfoque: coordinación del servicio |

**Caso de estudio de HONKO Software:** diseño de una solución gastronómica adaptada al mercado peruano, desde la experiencia de compra hasta la preparación del pedido. Las capacidades descritas son demostrativas; no representan una operación comercial real.

### Accesos rápidos para evaluar el proyecto

| Recurso | Acceso |
|---|---|
| Código de la versión principal | [main](https://github.com/SAUL-LEON-GUTIERREZ/BRASA-BURGER/tree/main) |
| Evolución de la interfaz comercial | [feat/campaign-home](https://github.com/SAUL-LEON-GUTIERREZ/BRASA-BURGER/tree/feat/campaign-home) |
| Historial y revisión de cambios | [Pull requests](https://github.com/SAUL-LEON-GUTIERREZ/BRASA-BURGER/pulls) |
| Evidencia de compilación y despliegue | [GitHub Actions](https://github.com/SAUL-LEON-GUTIERREZ/BRASA-BURGER/actions) |
| Pruebas de navegación | [Playwright](e2e/storefront.spec.ts) |
| Documentación de integración | [Arquitectura](docs/ARCHITECTURE_AND_LARAVEL_INTEGRATION.md) |
| Contacto comercial | [HONKO Software](https://honkosoftware.com) |

## Índice

- [Descripción del proyecto](#descripción-del-proyecto)
- [Vista general del sistema](#vista-general-del-sistema)
- [Galería gastronómica](#galería-gastronómica)
- [Evidencia visual de la aplicación](#evidencia-visual-de-la-aplicación)
- [Entornos y rutas](#entornos-y-rutas)
- [Funcionalidades](#funcionalidades)
- [Arquitectura y tecnologías](#arquitectura-y-tecnologías)
- [Instalación local](#instalación-local)
- [Pruebas y despliegue](#pruebas-y-despliegue)
- [Seguridad y producción](#seguridad-y-producción)
- [Hoja de ruta](#hoja-de-ruta)
- [Créditos y licencia](#créditos-y-licencia)

## Descripción del proyecto

BRASA BURGER es un proyecto demostrativo de comercio electrónico para hamburgueserías, restaurantes y cadenas gastronómicas. Integra la experiencia de compra del cliente con un panel empresarial y una pantalla de cocina (KDS), utilizando datos de ejemplo persistidos en el navegador.

La propuesta visual combina fotografía gastronómica, negro carbón, naranja fuego y tonos cálidos en la tienda; el entorno administrativo utiliza una interfaz clara y corporativa. El catálogo inicial incluye 34 productos, nueve categorías y seis sucursales ficticias en Lima Metropolitana.

**No es una tienda operativa que acepte pagos reales ni un sistema administrativo protegido por autenticación de servidor.**

## Vista general del sistema

<img src="docs/images/entornos.svg" width="100%" alt="Esquema ilustrativo de la tienda, administración y cocina KDS"/>

| Cliente | Administrador | Cocina |
|---|---|---|
| Compra y personaliza | Gestiona catálogo y operación | Organiza la preparación |
| Interfaz comercial | Interfaz corporativa | Interfaz operativa |
| Carrito y seguimiento | Indicadores y reportes | Estados y prioridades |

El gráfico es una ilustración de la estructura de las interfaces, no una captura real del navegador.

### Recorrido de demostración

1. Abrir la tienda y elegir una sucursal.
2. Entrar a Carta, personalizar un producto y añadirlo al carrito.
3. Consultar Promociones y aplicar un cupón compatible con el subtotal.
4. Completar el checkout con datos ficticios y un método de pago simulado.
5. Abrir Cocina KDS y cambiar el estado del pedido.
6. Consultar el seguimiento y revisar los indicadores en Administración.

Ejecutar el recorrido en la misma instancia de la demo; la persistencia es local, no un backend compartido entre dispositivos.

## Galería gastronómica

Las siguientes imágenes son recursos visuales del propio repositorio, no capturas de pantalla de las interfaces. Algunos productos todavía comparten imágenes.

<table>
<tr>
<td width="50%"><img src="src/assets/images/promo_combo_duo_1795785691818.jpg" alt="Promoción de dos hamburguesas" width="100%"/><br/><strong>Combos y promociones</strong></td>
<td width="50%"><img src="src/assets/images/burger_classic_brasa_1795785692617.jpg" alt="Hamburguesa clásica" width="100%"/><br/><strong>Clásicas a la brasa</strong></td>
</tr>
<tr>
<td><img src="src/assets/images/burger_premium_criolla_1795785692485.jpg" alt="Hamburguesa premium criolla" width="100%"/><br/><strong>Sabor criollo</strong></td>
<td><img src="src/assets/images/burger_doble_tocino_1795785693351.jpg" alt="Hamburguesa doble tocino" width="100%"/><br/><strong>Premium y tocino</strong></td>
</tr>
<tr>
<td><img src="src/assets/images/burger_chicken_crispy_1795785694179.jpg" alt="Hamburguesa de pollo crujiente" width="100%"/><br/><strong>Pollo crispy</strong></td>
<td><img src="src/assets/images/combo_familiar_brasa_1795785694286.jpg" alt="Combo familiar" width="100%"/><br/><strong>Combos familiares</strong></td>
</tr>
</table>

## Evidencia visual de la aplicación

La galería de alimentos anterior utiliza fotografías del proyecto. Para evaluar la interfaz real, se incluye una suite de captura reproducible con Playwright: [portfolio.spec.ts](e2e/portfolio.spec.ts).

| Pantalla | Escritorio 1440 × 900 | Móvil 390 × 844 |
|---|---|---|
| Inicio | `inicio-desktop.png` | `inicio-mobile.png` |
| Carta | `carta-desktop.png` | `carta-mobile.png` |
| Administración | `administracion-desktop.png` | `administracion-mobile.png` |
| Cocina | `cocina-desktop.png` | `cocina-mobile.png` |

**Estado:** capturas programadas, todavía no generadas ni verificadas. No se incluyen imágenes simuladas como evidencia de ejecución.

Desde una copia de `main`, con las dependencias instaladas y compatibles:

```bash
npx playwright install chromium
npx playwright test e2e/portfolio.spec.ts
```

Las imágenes se guardarán en `docs/screenshots/`. Revisarlas visualmente antes de publicarlas: legibilidad, proporciones, carga de imágenes, navegación y ausencia de errores. Usar únicamente datos ficticios. La suite registra vistas, pero no certifica por sí sola que el diseño sea correcto.

## Entornos y rutas

### Comparación de versiones

| Vista | Rama principal | Rama de evolución |
|---|---|---|
| Inicio, carta, checkout y seguimiento | Rutas existentes | Rediseño en revisión |
| Administración y cocina | Rutas existentes | Mejoras en revisión |
| Promociones, locales y club independientes | No existen como rutas independientes en main | Documentadas en el PR de evolución |



Rutas de la rama de rediseño `feat/campaign-home`.

| Entorno | Ruta local | Propósito |
|---|---|---|
| Inicio | [localhost:3000/](http://localhost:3000/) | Carrusel de campañas, selección de entrega y buscador |
| Carta | [/#/menu](http://localhost:3000/#/menu) | Catálogo, categorías, filtros y compra |
| Promociones | [/#/promociones](http://localhost:3000/#/promociones) | Ofertas específicas y cupones para el carrito |
| Locales | [/#/locales](http://localhost:3000/#/locales) | Directorio, mapa y selección de sede |
| Club Brasa | [/#/club](http://localhost:3000/#/club) | Membresía, puntos y niveles |
| Checkout | [/#/checkout](http://localhost:3000/#/checkout) | Datos de entrega y pago simulado |
| Seguimiento | `/#/pedido/:orderId` | Estado y detalle de un pedido existente |
| Administración | [/#/admin](http://localhost:3000/#/admin) | Gestión empresarial |
| Cocina | [/#/kds](http://localhost:3000/#/kds) | Gestión operativa de pedidos |

Las rutas administrativas y de cocina son accesibles públicamente en la demo. La separación de interfaz no constituye autorización ni control de acceso.

## Funcionalidades

Descripción de la rama de rediseño, pendiente de integración en `main`.

### Tienda y experiencia del cliente

- Portada independiente del catálogo, con banners configurables, flechas e indicadores de campaña.
- Carta adaptable con búsqueda por producto o ingrediente, ordenamiento y disponibilidad.
- Personalización: variantes, retiro de ingredientes, extras, cantidad y notas para cocina.
- Carrito lateral con resumen, descuentos y recomendaciones.
- Promociones independientes: productos de la categoría promocional y cupones con consumo mínimo.
- Selección de delivery o recojo y sucursal; tarifas y tiempos estimados de ejemplo.
- Club Brasa con puntos acumulados y niveles Carbón, Fuego y Leyenda.
- Checkout simulado con Yape, Plin, tarjeta y efectivo; no ingresar información de pago real.
- Seguimiento de pedidos y comprobante demostrativo.
- PWA, indicador sin conexión y acceso configurable a WhatsApp.

### Administración empresarial

| Módulo | Alcance de la demo |
|---|---|
| Dashboard | Importes de pedidos no cancelados, ticket medio, pedidos activos y stock bajo; series históricas simuladas |
| Pedidos | Búsqueda, paginación, actualización de estados y CSV |
| Productos | Alta, edición, disponibilidad, precio e imagen |
| Inventario | Stock de ejemplo, alertas y reposición |
| Marketing | Cupones y edición de campañas |
| Clientes | Perfiles y puntos demostrativos |
| Sucursales | Activación y configuración de tarifas |
| Usuarios | Roles y permisos representados como datos de ejemplo |
| Reportes | Exportación de datos locales |
| Configuración | Parámetros comerciales y restablecimiento confirmado |

### Cocina — KDS

El flujo de estados de ejemplo conecta la gestión administrativa con el seguimiento del cliente:

```mermaid
flowchart LR
    A[Recibido] --> B[Confirmado]
    B --> C[En preparación]
    C --> D[Listo]
    D --> E[En camino]
    E --> F[Entregado]
    D --> F
    A -.-> G[Cancelado]
```

La pantalla incluye prioridades, temporizadores, filtros de sucursal e indicaciones de preparación. El estado compartido se mantiene mediante Zustand y persistencia local; no equivale a sincronización multiusuario en tiempo real.

## Arquitectura y tecnologías

### Decisiones de ingeniería

| Decisión | Beneficio | Límite actual |
|---|---|---|
| Estado global compartido | Permite demostrar el ciclo completo de pedido | Persistencia local, sin sincronización entre dispositivos |
| Navegación por hash | Facilita el alojamiento estático | No sustituye autorización del servidor |
| PWA | Permite instalar la interfaz en navegadores compatibles | No garantiza operaciones ni pagos sin conexión |
| Separación de pantallas por función | Reduce mezcla entre compra, administración y cocina | No constituye aislamiento de seguridad |



```mermaid
flowchart TD
    C[Tienda del cliente] --> Z[Zustand]
    A[Panel administrativo] --> Z
    K[Pantalla KDS] --> Z
    Z --> L[(LocalStorage)]
    Z --> S[Servicios y cálculos]
    C --> M[Google Maps opcional]
    E[Express local] --> V[Vite]
    E --> H[API de salud y consulta opcional]
    S -. Integración futura .-> B[Laravel + MySQL]
```

| Tecnología | Uso |
|---|---|
| React 19 + TypeScript 7 | Interfaz y modelos tipados |
| Vite 8 + Tailwind CSS 4 | Desarrollo, compilación y estilos |
| React Router | Navegación mediante hash, compatible con alojamiento estático |
| Zustand | Estado y persistencia en navegador |
| Lucide + Motion | Iconografía y animaciones |
| Recharts | Gráficos del dashboard |
| Three.js | Dependencia disponible para experimentos visuales; no se garantiza un visor fotorrealista en portada |
| Express + tsx | Servidor de desarrollo y endpoints opcionales |
| Google Maps | Mapa de sucursales con alternativa cuando no hay clave o cuota |
| Vitest + Playwright | Pruebas automatizadas |
| vite-plugin-pwa | Manifest y service worker |

### Organización del código

```text
BRASA-BURGER/
├── .github/workflows/deploy.yml
├── docs/                     # Arquitectura, seguridad y limitaciones
├── e2e/                      # Pruebas de extremo a extremo
├── public/                   # Logo, favicon e iconos PWA
├── src/
│   ├── assets/images/         # Imágenes gastronómicas
│   ├── components/           # Header, carrito, personalización y mapas
│   ├── config/               # Identidad y parámetros comerciales
│   ├── data/                 # Catálogo y semillas
│   ├── hooks/                # PWA y conectividad
│   ├── pages/                # Tienda, promociones, gestión y cocina
│   ├── services/             # Cálculos y contratos de integración
│   ├── store/                # Estado global
│   ├── types/                # Modelos del dominio
│   ├── utils/                # Validación, formato y exportación
│   └── index.css             # Estilos
├── server.ts
├── package.json
├── vite.config.ts
└── LICENSE
```

## Instalación local

### Requisitos

- Git.
- Node.js 22 actualizado o una versión compatible con las dependencias instaladas (por ejemplo, Node 24).
- npm.
- No se necesita XAMPP, MySQL ni Laravel para ejecutar la demo.

### Windows (CMD)

```cmd
cd /d C:\xampp\htdocs
git clone -b feat/campaign-home https://github.com/SAUL-LEON-GUTIERREZ/BRASA-BURGER.git BRASA-BURGER-PREVIEW
cd BRASA-BURGER-PREVIEW
npm install
npm run dev
```

Abrir **http://localhost:3000**. Mantener la terminal abierta.

Si aparece el conflicto de dependencias entre Vite 8 y esbuild 0.25 que se observó durante la instalación local, revisar el mensaje de npm y, cuando corresponda, actualizar la dependencia compatible:

```cmd
npm pkg set "devDependencies.esbuild=^0.28.2"
npm install
```

Este ajuste modifica el manifiesto local. La rama revisada todavía no contiene `package-lock.json`; se recomienda corregir las versiones y confirmar el lockfile antes de usar `npm ci` en CI.

Para actualizar una copia existente, detener antes el servidor con Ctrl+C:

```cmd
cd /d C:\xampp\htdocs\BRASA-BURGER-PREVIEW
git pull --ff-only origin feat/campaign-home
npm run dev
```

Si el puerto 3000 está ocupado, cerrar la instancia anterior de la aplicación o usar otro puerto:

```cmd
set PORT=3001
npm run dev
```

El servidor Vite también puede entrar en conflicto con otro proceso que utilice su puerto WebSocket; detener la instancia anterior si ocurre.

### Variables opcionales

| Variable | Propósito |
|---|---|
| `PORT` | Puerto Express, por defecto 3000 |
| `VITE_GOOGLE_MAPS_API_KEY` | Clave pública restringida por origen y API para el mapa |
| `GEMINI_API_KEY` | Clave privada del servidor para consulta opcional; no poner en el frontend |
| `GITHUB_PAGES` | Activa la base de compilación para Pages |

No publicar archivos `.env` con secretos. La demo puede funcionar sin servicios externos; el mapa mostrará su alternativa cuando falte una clave.

## Pruebas y despliegue

```bash
npm run lint
npm run test
npx playwright install chromium
npm run test:e2e
npm run build
npm run build:gh-pages
```

El workflow de GitHub Actions configura Node 22, comprueba TypeScript, ejecuta Vitest y compila para GitHub Pages en la rama `main`. Requiere un lockfile válido porque utiliza `npm ci`.

Para publicar, habilitar **Settings → Pages → GitHub Actions**, validar el PR y fusionarlo cuando esté aprobado. GitHub Pages sirve archivos estáticos; no ejecuta Express ni un backend Laravel.

**Estado verificable de CI:** [última ejecución consultada: fallida](https://github.com/SAUL-LEON-GUTIERREZ/BRASA-BURGER/actions/runs/46695321868). La rama principal dispone de `bun.lock`, pero no de `package-lock.json`; el workflow usa `npm ci`, por lo que existe una incompatibilidad de instalación reproducible que debe resolverse. No se ha ejecutado una nueva suite de pruebas durante esta actualización documental.

### Guía de evaluación manual

| Escenario | Resultado esperado (por verificar) |
|---|---|
| Personalizar un producto | El carrito refleja extras, cantidad y notas |
| Aplicar un cupón válido | El descuento corresponde a sus condiciones |
| Completar un pedido ficticio | Se genera un pedido consultable |
| Cambiar estado desde cocina | El seguimiento refleja el cambio en la misma instancia |
| Abrir en móvil | La interfaz conserva controles visibles y utilizables |

Estos escenarios son criterios de aceptación, no resultados certificados.

## Seguridad y producción

El código incluye utilidades de saneamiento y exportación CSV segura. Sin embargo, la demo no ofrece aislamiento entre usuarios ni seguridad de producción.

Antes de utilizar el proyecto con clientes reales:

- Implementar autenticación, sesiones y RBAC verificado en el servidor.
- Migrar pedidos, usuarios y stock a una base de datos transaccional.
- Validar precios, descuentos, caducidad de cupones e inventario de manera autoritativa.
- Integrar pasarelas de pago y webhooks verificables; no almacenar datos sensibles de tarjetas.
- Incorporar facturación electrónica, protección de datos, auditoría y monitoreo.
- Proteger los endpoints externos con límites de uso, validación y control de acceso.

Consultar [Arquitectura e integración Laravel](docs/ARCHITECTURE_AND_LARAVEL_INTEGRATION.md) y [Seguridad y limitaciones](docs/SECURITY_AND_LIMITATIONS.md).

## Hoja de ruta

- [x] Separación de tienda, administración y KDS.
- [x] Rutas independientes de promociones, locales y fidelización.
- [x] Rediseño de carta, carrito y personalización.
- [x] Dashboard administrativo compacto.
- [x] Suite reproducible para capturas de inicio, carta, administración y cocina en escritorio y móvil.
- [ ] Ejecutar la suite y publicar capturas reales verificadas de todas las vistas.
- [ ] Fotografías individuales y coherentes para todos los productos.
- [ ] Auditoría de accesibilidad y pruebas completas de la rama actual.
- [ ] Corrección definitiva de dependencias y lockfile.
- [ ] Backend Laravel + MySQL, autenticación y permisos.
- [ ] Integraciones reales de pagos, facturación y logística.

## Créditos y licencia

**Desarrollo:** [HONKO Software](https://honkosoftware.com) · Perú.

Código fuente bajo [Licencia MIT](LICENSE). Los recursos gráficos y dependencias pueden estar sujetos a condiciones propias; verificar su procedencia y permisos antes de reutilizarlos comercialmente.

Las marcas y métodos de pago mencionados se presentan con fines demostrativos y no implican afiliación ni certificación.

---

<div align="center"><strong>BRASA BURGER · Tecnología al servicio de la gastronomía</strong><br/>Desarrollado por HONKO Software</div>
