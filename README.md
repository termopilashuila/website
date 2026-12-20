# Finca Termópilas - Sitio Web Oficial

Este repositorio contiene el código fuente del sitio web oficial de Finca Termópilas, ubicada en Rivera, Huila, Colombia.

## Características del sitio

- Diseño responsive para móvil y escritorio
- Optimización SEO (sitemap.xml, metadatos, OpenGraph/Twitter Cards)
- PWA (service worker y caché offline básico)
- Información de alojamiento, tour y coliving
- Meta Pixel (Facebook) para tracking de conversiones
- Blog en Ghost (https://blog.termopilas.co); aquí solo quedan redirecciones
- Testimonios con carrusel y animaciones en scroll
- Cabecera y pie de página generados dinámicamente con TypeScript
- CTA de WhatsApp con UTM dinámicas por página
- Popup de descuento con registro de email (Apps Script)
- Formulario de reservas de tour con pago Wompi integrado (Apps Script + n8n)
- Sistema de eventos con registro y pagos
- Portal de empleo con formulario de aplicación
- Generación y ping de sitemap (scripts dedicados)
- Servicio de generación de enlaces de pago Wompi

## Tecnologías utilizadas

- HTML5
- CSS3 (con Flexbox y Grid)
- TypeScript
- JavaScript ES6+ (módulos newsletter y blog)
- Webpack para compilación
- Procesamiento de imágenes: sharp (para pipelines utilitarias)
- Font Awesome para iconos
- Google Fonts (Lora y Montserrat)
- Google Analytics para seguimiento de usuario

## Medición de reservas y contactos

`src/ts/utils/conversionTracking.ts` registra eventos GA4 con nombres estables
cuando el visitante abre el motor de LobbyPMS (`booking_engine_open`), un enlace
de WhatsApp (`whatsapp_link_open`) o la plataforma HiEvents
(`events_platform_open`). Los parámetros incluyen el área de producto, la ruta
y el destino; en alojamiento también se incluye el nombre de la habitación.
Estos eventos representan **intención**, no una reserva, mensaje enviado ni
venta confirmada. Las conversiones finales deben conciliarse con LobbyPMS,
Chatwoot/WhatsApp y HiEvents. El carrusel de alojamiento usa un solo nombre
de evento con la acción y habitación como parámetros.

La guía de restaurantes del blog enlaza a alojamiento y tours con
`?ref=restaurantes_rivera`. La guía envía `blog_cta_click` con `article_slug`
y `destination`; la página de destino envía `blog_guide_arrival` con esos
mismos parámetros cuando el visitante acepta las cookies. Si desde esa página
abre LobbyPMS o WhatsApp, el evento de intención incluye `article_slug`.
En GA4, comparar usuarios/sesiones de `blog_guide_arrival` con los eventos de
intención filtrados por `article_slug=lugares-para-comer-rivera`. Estos clics
no confirman una reserva; el resultado final requiere conciliación con
LobbyPMS o WhatsApp. Para ver `article_slug` y `destination` en informes de
GA4, registrarlos como dimensiones personalizadas de evento.

## Estructura del proyecto

```
website/
├── index.html               # Página principal
├── alojamiento.html         # Alojamiento
├── tour.html                # Tour de vino y cacao
├── ubicacion.html           # Cómo llegar
├── coliving.html            # Coliving para nómadas digitales
├── salon.html               # Salón de eventos
├── catalogo.html            # Catálogo de productos/experiencias
├── cata.html                # Página de cata de vinos
├── galeria.html             # Galería de fotos
├── pago.html                # Métodos de pago
├── trabajo.html             # Portal de vacantes
├── registro.html            # Registro de huéspedes (TRA)
├── feedback.html            # Formulario de feedback
├── whatsapp.html            # Página de redirección a WhatsApp
├── privacidad.html          # Política de privacidad
├── blog.html                # Índice del blog
├── 404.html                 # Página de error
├── sitemap.xml              # Sitemap SEO (generado por script)
├── robots.txt               # Robots SEO
├── CNAME                    # Dominio personalizado
├── service-worker.js        # PWA cache
├── share-modal.js           # Stub para evitar 404 en compartir
├── tour/                    # Páginas del flujo de tour
│   ├── index.html           # Redirección a tour.html (legacy URL)
│   ├── gracias.html         # Confirmación de reserva
│   ├── error.html           # Error en reserva
│   └── images/              # Imágenes del tour (vacío; las imágenes viven en assets/images/tour/)
├── trabajo/                 # Páginas de vacantes
│   ├── cocinero.html
│   ├── conserje.html
│   ├── recepcionista.html
│   ├── web-developer.html
│   └── template.html
├── cata/                    # Páginas del evento de cata activo (Experiencia Vino Mar y Fuego)
│   ├── experiencia-vino-mar-fuego.html
│   ├── experiencia-vino-mar-fuego-gracias.html
│   └── experiencia-vino-mar-fuego-fallido.html
├── archive/                 # Versiones archivadas de landings (cata, coliving, tour); no se despliegan como páginas principales
├── scripts/                 # Utilidades Node y Python
│   ├── generate-sitemap.js
│   ├── update-sw-version.js
│   ├── sync_products_from_woocommerce.py   # Sync products from WooCommerce
│   ├── compare_products_woocommerce.py     # Validate products against WooCommerce
│   ├── compare_rooms_lobbypms.py           # Validate rooms against LobbyPMS
│   └── generate_blog_crosslinks.py         # Generate Ghost blog cross-links
├── src/
│   ├── newsletter.js        # Newsletter (Apps Script backend)
│   ├── blog.js              # Interacciones del blog (categorías/animaciones)
│   ├── discount-popup.js    # Popup de descuento (Apps Script backend)
│   └── ts/
│       ├── main.ts          # Bootstrap + SW + rutas por página
│       ├── components/
│       │   ├── header.ts    # Cabecera dinámica
│       │   ├── footer.ts    # Pie de página dinámico
│       │   ├── blog.ts      # Filtros y orden de blog (TS)
│       │   ├── tour.ts      # Lazy loading del timeline de tour
│       │   └── JobApplicationForm.ts
│       ├── utils/
│       │   └── animations.ts
│       └── types/
│           ├── interfaces.ts
│           └── jobApplication.ts
├── dist/                    # Salida de webpack
│   ├── main.js
│   ├── newsletter.js
│   ├── blog.js
│   ├── discount-popup.js
│   ├── components/
│   │   ├── components.js
│   │   └── jobApplicationForm.js
├── blog/                    # Redirecciones a blog.termopilas.co (Ghost)
├── assets/
│   ├── css/fonts.css
│   └── images/              # Imágenes del sitio
│       ├── alojamiento/
│       ├── blog/
│       ├── cacao/
│       ├── catalog/
│       ├── coliving/
│       ├── directions/
│       ├── eventos/
│       ├── galeria/
│       ├── home/
│       ├── orchids/
│       ├── pago/
│       ├── pool/
│       ├── tour/
│       ├── trabajo/
│       ├── ubicacion/
│       └── venue/
├── styles/                  # CSS por sección
│   ├── main.css
│   ├── brand-tokens.css
│   ├── hero.css
│   ├── blog.css
│   ├── blog-post.css
│   ├── carousel.css
│   ├── catalog.css
│   ├── catalog-carousel.css
│   ├── coliving.css
│   ├── components.css
│   ├── main-sections.css
│   ├── newsletter.css
│   ├── pago.css
│   ├── privacy.css
│   ├── responsive.css
│   ├── rooms.css
│   ├── tour.css
│   ├── trabajo.css
│   ├── ubicacion.css
│   ├── utilities.css
│   ├── whatsapp-button.css
│   └── whatsapp-redirect.css
├── docs/                    # Documentación
│   ├── brand-guidelines.md
│   ├── newsletter-refactoring.md
│   ├── restaurantes.md
│   ├── turismo.md
│   └── whatsapp-redirect.md
├── .agents/                 # Agentes LLM para mantenimiento
│   ├── content/             # Blog, SEO, landing pages
│   ├── technical/           # CSS, TypeScript, sitemap, imágenes
│   ├── backend/             # Apps Script, booking system
│   ├── design/              # UI/UX, brand guidelines
│   ├── infrastructure/      # Cloud, deployment
│   ├── whatsapp/            # Chatbot y subagentes
│   └── ...
├── appscript/               # Scripts de Google Apps
│   ├── trabajo.js           # Aplicaciones de empleo
│   ├── eventos/             # Sistema de eventos
│   ├── coliving/            # Sistema de coliving
│   ├── subscribe/           # Suscripciones newsletter
│   ├── tour/                # Reservas de tour (handler.js, email.html, tests.js)
│   ├── feedback.js          # Feedback de clientes
│   ├── registro.js          # Registro de huéspedes
│   └── birthday.js          # Automatización cumpleaños
├── wompi/                   # Servicio de enlaces de pago
│   ├── lib/                 # Librería Python
│   │   ├── payment_link_service.py
│   │   └── create_links.py
│   ├── input/               # JSONs de configuración
│   └── data/                # Enlaces generados
├── terraform/               # Infra como código (GCP)
│   ├── main.tf
│   ├── modules/
│   └── config.json
├── resize/                  # Utilidad Python para imágenes
└── README.md
```

## Página de Métodos de Pago

La página `pago.html` proporciona información completa sobre todas las opciones de pago disponibles en Finca Termópilas:

### Métodos de pago soportados

**Pagos en línea:**
- Pasarelas de pago (Wompi, Bold) con enlaces directos
- Transferencias bancarias (Bancolombia)

**Pagos en sitio:**
- Pasarelas de pago (Wompi, Bold)
- Transferencias bancarias (Bancolombia)
- Efectivo

**Nota:** Wompi acepta múltiples métodos incluyendo tarjetas de crédito/débito, PSE, Nequi y Daviplata.

### Estructura de la página

- **Sección de introducción:** Destaca la seguridad y flexibilidad de los pagos
- **Pagos en línea:** Muestra todos los métodos disponibles para pago remoto
- **Pagos en sitio:** Detalla opciones disponibles al llegar a la finca
- **Instrucciones:** Guía paso a paso del proceso de pago
- **FAQ:** Preguntas frecuentes sobre pagos
- **CTA de contacto:** Soporte por WhatsApp y email

### Tracking y Analytics

La página incluye tracking avanzado con Google Analytics:
- Vista de secciones de métodos de pago
- Clics en tarjetas de métodos de pago
- Clics en enlaces externos de pago
- Copias de datos de cuenta bancaria

### Actualización de datos

Para actualizar la información de pago, edita directamente `pago.html`:
- Números de cuenta bancaria
- Enlaces de pasarelas de pago (Wompi, Bold)
- Información de contacto de WhatsApp
- Estado de disponibilidad de métodos

**Logos de pago:** Los logos de Wompi, Bold y Bancolombia se encuentran en `assets/images/pago/`:
- `wompi.png` - Logo de Wompi
- `bold.png` - Logo de Bold  
- `bancolombia.png` - Logo de Bancolombia

Los estilos se encuentran en `styles/pago.css` y pueden personalizarse según sea necesario.

## Servicio de Enlaces de Pago Wompi

El directorio `wompi/` contiene un servicio Python para generar enlaces de pago programáticamente usando la API de Wompi.

### Características

- Creación de enlaces de pago con diversas configuraciones
- Montos fijos o abiertos
- Enlaces de un solo uso o múltiples usos
- Fechas de expiración
- Campos personalizados
- Cálculos de impuestos (IVA/consumo)
- Procesamiento por lotes desde archivos JSON

### Uso rápido

```bash
cd wompi
pip install -r requirements.txt

# Procesar todos los archivos JSON en input/
python lib/create_links.py

# O procesar un archivo específico
python lib/create_links.py input/my_links.json
```

Los enlaces generados se guardan en `data/payment_links_TIMESTAMP.json`.

Para más detalles, consulta `wompi/README.md`.

## Agentes de Mantenimiento LLM

El directorio `.agents/` contiene agentes especializados de LLM diseñados para mantener y optimizar el sitio web:

### Categorías de agentes

- **Content:** Blog, SEO, landing pages, contenido multilingüe
- **Technical:** Arquitectura CSS, calidad TypeScript, sitemap, imágenes
- **Backend:** Google Apps Script, sistema de reservas
- **Design:** UI/UX, brand guardian, visual storyteller
- **Infrastructure:** Cloud, deployment, monitoring
- **WhatsApp:** Chatbot orquestador y subagentes especializados

Cada archivo de agente contiene prompts detallados, métricas de éxito y procedimientos operativos.

## Guía de estilo y convenciones

### Convenciones de nomenclatura

- Usar kebab-case para nombres de archivos (ej. `hero-bg.jpg`, `main.css`)
- Usar nombres descriptivos que indiquen contenido o propósito
- Usar nomenclatura basada en secciones para imágenes (ej. `section0-hero.jpg`, `section1-accommodation1.jpg`)
- Prefijar archivos relacionados de manera consistente (ej. `section4-img1.jpg` para imágenes de testimonios)

### Control de versiones

#### Estrategia de ramas
- **Rama principal (main)**: Debe contener siempre código estable y listo para producción
- **Ramas de características**: Todos los cambios deben realizarse en ramas separadas
  - Crear una nueva rama para cada característica, corrección de errores o mejora
  - Usar nombres descriptivos que reflejen el propósito de los cambios (ej. `feature/add-booking-system`, `fix/mobile-navigation`, `update/hero-images`)
  - Los nombres de las ramas deben usar kebab-case y tener un prefijo con el tipo de cambio

#### Flujo de trabajo
1. **Crear rama**: Siempre crear una nueva rama desde `main` antes de hacer cambios
2. **Hacer cambios**: Implementar los cambios en la rama de características
3. **Hacer commits**: Realizar commits regulares y atómicos con mensajes claros
4. **Subir rama**: Subir la rama al repositorio remoto
5. **Crear Pull Request**: Cuando la característica esté completa, crear un pull request para fusionar con `main`
6. **Revisar y fusionar**: Después de la revisión y aprobación, fusionar los cambios en `main`

#### Mensajes de commit
- Usar mensajes de commit claros y descriptivos que expliquen qué cambios se realizaron
- Comenzar con un verbo en tiempo presente (ej. "Add", "Fix", "Update", "Remove")
- Mantener la primera línea por debajo de 50 caracteres
- Para cambios más complejos, agregar una descripción detallada después de la primera línea

### Estructura HTML

#### Elementos comunes
- Cada página debe incluir:
  - Enlace de salto para accesibilidad
  - Cabecera con navegación (generada dinámicamente por TypeScript)
  - Área de contenido principal
  - Pie de página con información de contacto (generado dinámicamente por TypeScript)
  - Prompt de instalación PWA

#### Estructura de la cabecera
- Todas las páginas utilizan una estructura de cabecera simplificada que es poblada por TypeScript:
  ```html
  <!-- Header will be dynamically generated by TypeScript -->
  <header class="hero">
      <!-- Content will be injected by TypeScript -->
  </header>
  ```
- La clase de la cabecera puede variar según la página (ej. `hero rooms-hero`, `hero tour-hero`, `hero directions-hero`, `hero gallery-hero`)
- No agregar manualmente navegación o contenido hero a la cabecera - será generado por TypeScript

#### Estructura del pie de página
- Todas las páginas utilizan una estructura de pie de página simplificada que es poblada por TypeScript:
  ```html
  <!-- Footer will be dynamically generated by TypeScript -->
  <footer id="contacto">
      <!-- Content will be injected by TypeScript -->
  </footer>
  ```
- El pie de página siempre tiene el ID `contacto` para propósitos de navegación
- No agregar manualmente contenido al pie de página - será generado por TypeScript

#### Navegación
- La estructura de navegación se define en la configuración de TypeScript
- La página activa se determina automáticamente según la URL actual
- El toggle de navegación móvil es manejado por el código TypeScript

#### Secciones
- Usar elementos HTML5 semánticos (`<header>`, `<main>`, `<section>`, `<footer>`)
- Cada sección principal debe tener un atributo `id` para navegación
- Usar `tabindex="-1"` para secciones que son objetivos de enlaces de salto

### Configuración de TypeScript

#### Configuración de la cabecera
- La configuración y generación se implementan en `src/ts/components/header.ts`
- La interfaz `HeaderConfig` define la estructura de la configuración de la cabecera:
  ```typescript
  interface HeaderConfig {
    logoText: string;
    logoIcon: string;
    navItems: Array<{
      text: string;
      href: string;
      isActive?: boolean;
    }>;
    heroImage?: string;
    heroContent?: {
      title: string;
      subtitle: string;
      ctaText: string;
      ctaHref: string;
    };
    heroClass?: string;
  }
  ```
- La configuración predeterminada se proporciona en `defaultHeaderConfig`
- Las configuraciones específicas de página se aplican en la función `initHeader()`
  - La cabecera no se genera en páginas de posts del blog (`/blog/*`) ni en `404.html`

- #### Configuración del pie de página
- La configuración y generación se implementan en `src/ts/components/footer.ts`
- La interfaz `FooterConfig` define la estructura de la configuración del pie de página:
  ```typescript
  interface FooterConfig {
    location: {
      title: string;
      address: string[];
      directionsLink: string;
    };
    contact: {
      title: string;
      description: string;
      phone: string;
      email: string;
      socialMedia: Array<{
        platform: string;
        url: string;
        icon: string;
      }>;
    };
    copyright: string;
  }
  ```
- La configuración predeterminada se proporciona en `defaultFooterConfig`
- Las configuraciones específicas de página se aplican en la función `initFooter()`
  - El enlace de WhatsApp se personaliza dinámicamente con UTM y el nombre de la página actual

#### Personalización de cabeceras
- Para personalizar la cabecera de una página, actualizar la sección correspondiente en la función `initHeader()`:
  ```typescript
  if (pageName === 'your-page.html') {
    headerConfig.heroClass = 'hero your-page-hero';
    headerConfig.heroContent = {
      title: 'Your Page Title',
      subtitle: 'Your page subtitle',
      ctaText: 'YOUR CTA TEXT',
      ctaHref: 'your-cta-link.html'
    };
  }
  ```
- Para páginas sin contenido hero (como 404.html), establecer `headerConfig.heroContent = undefined`

#### Personalización de pies de página
- Para personalizar el pie de página de una página, actualizar la sección correspondiente en la función `initFooter()`:
  ```typescript
  if (pageName === 'your-page.html') {
    footerConfig.contact.description = 'Custom description for your page';
  }
  ```

#### Actualizaciones dinámicas de la cabecera
- El objeto global `window.termopilasHeader` proporciona métodos para actualizar la cabecera dinámicamente:
  - `updateConfig(config)`: Actualiza la cabecera con la configuración proporcionada
  - `regenerateHeader()`: Regenera la cabecera con la configuración predeterminada para la página actual

#### Actualizaciones dinámicas del pie de página
- El objeto global `window.termopilasFooter` proporciona métodos para actualizar el pie de página dinámicamente:
  - `updateConfig(config)`: Actualiza el pie de página con la configuración proporcionada
  - `regenerateFooter()`: Regenera el pie de página con la configuración predeterminada para la página actual

### Paleta de colores

```css
:root {
  --primary-color: #000000;      /* Negro - Fondo principal */
  --secondary-color: #333333;    /* Gris oscuro - Fondo secundario */
  --accent-color: #F29F05;       /* Naranja - Color de acento */
  --text-color: #333333;         /* Gris oscuro - Texto principal */
  --light-text: #fdf6ea;         /* Crema claro - Texto sobre fondos oscuros */
  --background-light: #fdf6ea;   /* Crema claro - Fondo claro */
  --background-dark: #000000;    /* Negro - Fondo oscuro */
  --background-cream: #fdf6ea;   /* Crema - Fondo alternativo */
  --background-warm: #F9F9F9;    /* Blanco cálido - Fondo alternativo */
}
```

### Tipografía

#### Fuentes
- **Encabezados**: Lora (serif)
- **Cuerpo**: Montserrat (sans-serif)

#### Pesos
- **Encabezados**: 600-700
- **Cuerpo**: 300-500
- **Botones**: 600

#### Tamaños
- **h1**: 5.3rem (85px)
- **h2**: 3.5rem (56px)
- **h3**: 1.8rem (29px)
- **h4**: 1.25rem (20px)
- **Cuerpo**: 1rem (16px)
- **Pequeño**: 0.875rem (14px)

### Componentes comunes

#### Hero
- Estructura: Imagen de fondo de altura completa con superposición
- Contenido: Centrado con título, subtítulo y botón CTA
- Superposición: Gradiente con valores específicos de opacidad

#### Tarjetas de producto
- Tamaño: 300px de ancho en escritorio
- Colores: Fondo negro con texto #fdf6ea, acentos naranjas

#### Tarjetas de habitación
- Tamaño: 300px de ancho en escritorio
- Colores: Fondo negro con texto #fdf6ea, acentos naranjas
- Insignias: Insignia "De Lujo" para habitaciones lujosas

#### Línea de tiempo del tour
- Estructura: Línea de tiempo vertical con línea de acento naranja
- Iconos: Circulares con fondo naranja
- Lazy loading: Items se revelan al hacer scroll (ver `src/ts/components/tour.ts`)

#### Testimonios
- Contenedor: Desplazamiento horizontal en todos los dispositivos
- Tarjetas: Fondo claro con clase testimonial-card
- Imágenes de autor: Miniaturas circulares con clase testimonial-author-img

#### Galería
- Estructura: Diseño basado en cuadrícula con diseño responsivo
- Lightbox: Visor de imágenes basado en modal para imágenes de tamaño completo
- Navegación: Soporte para teclado (flechas y Escape) y gestos táctiles (swipe)
- Optimización: Carga diferida (lazy loading) para mejor rendimiento
- Analytics: Seguimiento de interacciones con Google Analytics

## Flujo de trabajo de compilación

### TypeScript
- **Comando de compilación**: `npm run build`
- **Compilación con optimización de imágenes**: `npm run build:with-images` (ejecuta resize y luego build; requiere Python y Pillow en `resize/`)
- **Redimensionar imágenes**: `npm run resize-images` para optimizar imágenes en `assets/images` (requiere Python; ver `resize/README.md`)
- **Vigilancia durante el desarrollo**: `npm run watch` para recompilación automática durante el desarrollo
- **Entradas principales**: `src/ts/main.ts`, `src/newsletter.js`, `src/blog.js`, `src/discount-popup.js`, `src/ts/components/JobApplicationForm.ts`
- **Salida principal**: `dist/main.js` y módulos nombrados
  - `dist/components/jobApplicationForm.js`
- **Actualización de Service Worker**: El script `update-sw-version.js` actualiza automáticamente la versión del SW después de cada build

### Módulos JavaScript
- **Newsletter**: `src/newsletter.js` → `dist/newsletter.js` (módulo de suscripción a newsletter)
- **Blog**: `src/blog.js` → `dist/blog.js` (módulo de funcionalidad del blog)
- **Discount Popup**: `src/discount-popup.js` → `dist/discount-popup.js` (módulo de popup de descuento)
- **Tour (Reservas)**: Formulario inline en `tour.html` con envío dual a Apps Script (`appscript/tour/handler.js`) y n8n webhook (`https://n8n.termopilas.co/webhook/registro-website`). Tras el envío, el usuario es redirigido a Wompi para pagar según fecha y número de personas. `tour/index.html` redirige a `tour.html` para preservar URLs legacy.
- **Características**:
  - Validación de formularios (email, teléfono 10 dígitos, campos requeridos)
  - Integración con Google Analytics y Meta Pixel (Facebook)
  - Redirección automática a enlace de pago Wompi por fecha + personas
  - Envío paralelo a Apps Script (vía iframe) y n8n (fetch fire-and-forget)
  - Sección "Así se vive" colapsable con lazy loading de imágenes
  - FAQ accordion con tracking de interacciones
  - CTA flotante de reserva con animación pulse
  - Datos de reserva persistidos en `localStorage` antes de redirigir a pago
  - Animaciones suaves
  - Manejo de errores

### Herramientas de compilación
- **webpack**: Usado para empaquetar archivos TypeScript
- **ts-loader**: Usado para cargar archivos TypeScript en webpack
- **ESLint**: Lint para `src/` y `scripts/` con `npm run lint`; opcionalmente `npm run lint:appscript` para scripts de Google Apps

### PWA
- Registro de Service Worker en `src/ts/main.ts`
- Estrategia de caché sencilla definida en `service-worker.js`
- Versión actualizada automáticamente con cada build

### Analytics
- **Google Analytics**: Implementado directamente en el HTML de cada página
- **Configuración GA**: El ID de Google Analytics se define en `scripts/site-config.json` (`gaId`). Ejecuta `npm run config:inject` para propagar el ID a todos los HTML; el build no lo hace automáticamente.
- **Ubicación**: En la sección `<head>` de cada documento HTML
- **Notas**: No implementar mediante TypeScript para asegurar un seguimiento inmediato
- **Meta Pixel (Facebook)**: Implementado en páginas de tour (`tour.html`, `tour/index.html`, `tour/gracias.html`, `tour/error.html`) y la mayoría de páginas del sitio para tracking de conversiones
- **Tour (GA)**: Eventos detallados:
  - Clics de CTA a `#tour-form` (intro, experiencia, flotante, sección de pago)
  - Toggle de sección "Así se vive" (expandir/colapsar)
  - Clic en recomendación de blog (nibs de cacao)
  - Intento y éxito de envío de formulario (con fecha, personas, monto, moneda)
  - Redirección a pago Wompi (con monto)
  - Apertura de preguntas FAQ
  - Clic en formulario de feedback

### Sitemap
- Generación: `npm run sitemap:generate` (también corre al final de `npm run build`)
- Validación rápida: `npm run sitemap:validate`
- Script: `scripts/generate-sitemap.js`. Excluye páginas con meta refresh, `noindex`, canonical hacia otra URL, plantillas y páginas de prueba. El `lastmod` sale de `git log`.
- Para ver qué páginas se excluyen y por qué: `SITEMAP_VERBOSE=1 npm run sitemap:generate`
- Google retiró el endpoint de ping de sitemaps: el sitemap se envía en Search Console y se declara en `robots.txt`.

### Product Catalog Sync

The `catalogo.html` product catalog is automatically synced from the WooCommerce store at `tienda.termopilas.co`. This ensures product prices, descriptions, and availability are always up-to-date.

**Sync Script:**
- **Location**: `scripts/sync_products_from_woocommerce.py`
- **Run manually**: `npm run sync:products`
- **Dry run** (preview without writing): `python3 scripts/sync_products_from_woocommerce.py --dry-run`

**What it does:**
1. Fetches all published products from WooCommerce REST API
2. Categorizes products into "vinos" and "chocolates" sections
3. Generates HTML product cards with images, prices, descriptions, and CTAs
4. Updates Schema.org Product structured data (JSON-LD)
5. Preserves WhatsApp CTAs and WooCommerce shop links

**When to run:**
- Before deploying catalog changes
- After updating product prices in WooCommerce
- After adding new products to the store
- After editing product descriptions in WooCommerce

**Requirements:**
- WooCommerce API credentials in `.env` file (symlinked from `/home/camilo/Github/cecabrera/selfhost/clients/woocommerce/.env`)
- Python 3 with `python-dotenv` and WooCommerce client installed

**Note**: The sync script is NOT run automatically in CI/CD (requires API credentials). Always run manually before deployment.

## Google Apps Script Backend

El directorio `appscript/` contiene scripts de Google Apps que manejan funcionalidad del servidor:

### Sistemas principales

- **Trabajo** (`trabajo.js`): Procesamiento de aplicaciones de empleo
- **Eventos** (`eventos/`): Sistema de cotización y registro de eventos
- **Coliving** (`coliving/`): Sistema de aplicaciones de coliving
- **Tour** (`tour/`): Reservas de tour con integración Wompi y plantilla de email HTML (`email.html`)
- **Newsletter** (`subscribe/`): Gestión de suscripciones
- **Feedback** (`feedback.js`): Recolección de feedback de clientes
- **Registro** (`registro.js`): Registro de huéspedes (TRA)
- **Birthday** (`birthday.js`): Automatización de cumpleaños

### Características

- Procesamiento de formularios con validación
- Integración con Google Sheets para almacenamiento
- Automatización de emails con templates personalizados
- Endpoints API para comunicación frontend-backend

Para más detalles, consulta `appscript/README.md`.

## n8n Webhook Integration

El sitio web envía datos de formularios a n8n workflows para procesamiento adicional, notificaciones, y almacenamiento en base de datos PostgreSQL. Todos los webhooks usan el método `POST` con `Content-Type: application/json` en modo "fire and forget" (no bloquean la experiencia del usuario).

### Website → n8n Workflow Mapping

| Página | Webhook URL | n8n Workflow | Workflow ID | Estado |
|--------|-------------|--------------|-------------|---------|
| `cata/experiencia-vino-mar-fuego.html` | `https://n8n.termopilas.co/webhook/registro-website` | **Reserva de eventos** | `lSWD3QX0XedFnDFU` | 🟢 Active |
| `registro.html` | `https://n8n.termopilas.co/webhook/139cf446-b7f3-4d4a-a337-dda543fb2687` | **Registro de huéspedes** | `nQk99FC9E7giNMRL` | 🟢 Active |

### Payload Structure by Form

#### Cata Event Registration (`cata/experiencia-vino-mar-fuego.html`)
```javascript
{
  name: string,              // Guest name
  email: string,             // Email address
  phone: string,             // 10-digit Colombian phone (no spaces)
  date: string,              // Event date (YYYY-MM-DD)
  numberOfPeople: string,    // Number of attendees (1-5)
  message: string,           // Optional message
  eventName: "Experiencia Vino Mar y Fuego",
  totalAmount: number,       // PRICE_PER_PERSON (160,000 COP) × numberOfPeople
  source: "website",
  timestamp: string          // ISO 8601 format
}
```

#### Guest Registration (`registro.html`)
```javascript
{
  nombres: string,                // First names
  apellidos: string,              // Last names
  tipoIdentificacion: string,     // ID type (Cédula de Ciudadanía, Cédula de Extranjería, Pasaporte, etc.)
  numeroIdentificacion: string,   // ID number
  email: string,                  // Email address
  celular: string,                // Mobile phone (10 digits)
  fechaNacimiento: string,        // Birth date (YYYY-MM-DD)
  fechaInicio: string,            // Check-in date (YYYY-MM-DD)
  direccion: string,              // Address
  genero: string,                 // Gender (Masculino, Femenino, Otro, Prefiero no decirlo)
  nacionalidad: string,           // Nationality
  motivoViaje: string,            // Travel reason (Turismo, Negocios, Visita familiar, etc.)
  ocupacion: string,              // Occupation
  municipioResidencia: string,    // City of residence
  tipoHuesped: string             // Guest type (Huésped principal, Huésped acompañante)
}
```

### Implementation Pattern

All forms follow this dual-submission pattern:

1. **Google Apps Script** (via iframe POST): Saves data to Google Sheets and sends HTML email to team
2. **n8n webhook** (via fetch fire-and-forget): Sends to workflow for database storage and additional processing

```javascript
// Send to n8n webhook (fire and forget - doesn't block user)
fetch(webhookURL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formData)
}).catch(error => console.error('Webhook error:', error));

// Send to Google Apps Script (primary submission path)
// User redirected after successful Apps Script response
```

### Verification

To verify webhook connectivity and workflow status:

```bash
# From selfhost repo
cd clients/n8n
source .env

# List all active workflows
python3 entrypoint.py workflows --active

# Search for specific webhook path
python3 entrypoint.py search "registro-website"
python3 entrypoint.py search "139cf446-b7f3-4d4a-a337-dda543fb2687"

# Get workflow details
python3 entrypoint.py workflow lSWD3QX0XedFnDFU
python3 entrypoint.py workflow nQk99FC9E7giNMRL
```

### Related Services

- **n8n UI**: `https://n8n.termopilas.co` (workflow editor and monitoring)
- **PostgreSQL Database**: Docker container `n8n-postgres` (stores form submissions in `website.guest_registration` and `website.tour_registration` tables)
- **Google Apps Script**: Primary form processing path (see `appscript/README.md`)

## Desarrollo local

### Requisitos previos
- Node.js instalado en tu sistema (versión recomendada: 18.x o superior)
- npm o npx

### Instalación y compilación
1. Clona el repositorio:
   ```bash
   git clone https://github.com/termopilashuila/website.git
   cd website
   ```

2. Instala las dependencias usando npx:
   ```bash
   npx npm install
   ```
   
   O usando npm directamente:
   ```bash
   npm install
   ```

3. Compila el código TypeScript:
   ```bash
   npx webpack
   ```
   
   O usando npm:
   ```bash
   npm run build
   ```

4. Para desarrollo con recompilación automática:
   ```bash
   npx webpack --watch
   ```
   
   O usando npm:
   ```bash
   npm run watch
   ```

### Pruebas

`npm test` ejecuta las pruebas unitarias del layout, compila y verifica `_site/`, y prueba las interacciones principales en Chrome/Chromium. Instala las dependencias con `npm ci`; para las pruebas de navegador instala Chrome/Chromium o define `CHROME_PATH` con la ruta del ejecutable. Las pruebas no llaman a Analytics, reservas ni formularios externos.

- `npm run test:unit`: configuración, navegación, hero y pie de página compartidos.
- `npm run test:ui`: navegación móvil, habitaciones, carrusel, enlaces de reserva, contacto del tour, cotización de eventos, avisos y popup; requiere un `_site/` actualizado (`npm run build:site`). También comprueba contenido esencial y desbordamiento horizontal en móvil y escritorio.
- `npm run build:site`: comprueba archivos publicados, enlaces locales, metadatos, sitemap, JSON-LD y que GA4/Meta solo se carguen mediante consentimiento.

El sitio pide permiso antes de cargar GA4 o Meta Pixel. La elección se guarda en `localStorage` como `termopilas_cookie_consent` y puede cambiarse desde `/privacidad.html`. `npm run config:inject` sincroniza los IDs de `scripts/site-config.json` con `assets/js/consent.js`; no inserta etiquetas de seguimiento en HTML.

CI ejecuta estas pruebas en cada PR. Lighthouse informa métricas de rendimiento y accesibilidad, pero sus umbrales son avisos. Los archivos `appscript/*/tests.js` pertenecen a los servicios de Google Apps Script y requieren ese entorno; no forman parte de la suite del frontend.

### Optimización de imágenes
La única herramienta de redimensionamiento es el script Python en `resize/`. No hay script npm; usar Python directamente:

1. Crear entorno y dependencias:
   ```bash
   cd resize
   python3 -m venv venv && source venv/bin/activate
   pip install -r requirements.txt
   ```
2. Ejecutar el redimensionamiento:
   ```bash
   python main.py
   ```

### Visualización local
Para ver el sitio web localmente, puedes usar cualquier servidor web estático. Una opción sencilla es usar el módulo `http-server` de Node.js:

```bash
npx http-server
```

Esto iniciará un servidor local en http://localhost:8080 donde podrás visualizar el sitio web.

## Blog

El blog vive en Ghost (https://blog.termopilas.co) y los posts se publican desde su admin. `blog.html`, `blog/*.html` y `blog/posts/*.html` solo redirigen a Ghost; `npm run site:check` falla si alguno deja de hacerlo. Más detalle en `blog/README.md`.

## Infraestructura (Terraform)

El directorio `terraform/` gestiona la infraestructura de Google Cloud Platform:

- Service accounts e IAM
- BigQuery para analytics
- Cloud Run para servicios
- Cloud Scheduler para tareas programadas
- Artifact Registry

Para más detalles, consulta `terraform/README.md`.

## Implementación

- **Plataforma**: GitHub Pages, desplegado por GitHub Actions (`.github/workflows/pages.yml`).
- **Qué se publica**: solo `_site/`, que arma `scripts/build-site.js` con una lista de permitidos (páginas HTML públicas, `assets/` sin `assets/data/`, `styles/`, `dist/`, `CNAME`, `robots.txt`, `sitemap.xml`, `manifest.json`, `service-worker.js`). Docs, `terraform/`, `appscript/`, `archive/`, `markdown/`, `scripts/`, `src/`, `wompi/` y los tests no se publican.
- **Verificación**: `scripts/check-site.js` falla si un enlace local de `_site/` está roto, si se coló un archivo privado, o si canonical, sitemap o JSON-LD no son consistentes.
- **Rama**: `main`. En los PR el workflow solo compila y verifica; el deploy corre en `main` cuando Settings → Pages → Source = GitHub Actions.
- **Dominio**: `termopilas.co`, por el archivo `CNAME` (va dentro de `_site/`).
- **Header y footer estáticos**: `scripts/render-layout.js` escribe la nav, el H1 del hero y el footer en el HTML de las páginas principales a partir de `src/ts/components/layout.ts`. No se editan a mano: se cambia `layout.ts` y se corre `npm run layout:render` (también corre en `npm run build`).
- **Comandos**:
  - `npm run build:site`: compila sin redimensionar imágenes, arma `_site/` y lo verifica.
  - `npm run build`: igual que antes, con `resize-images` al inicio.
  - Ver el sitio publicado en local: `npm run build:site && python3 -m http.server -d _site 8000`.

## Medición de tráfico hacia tienda

El cargador consentido `assets/js/consent.js` carga
`assets/js/store-journey.js` solo después de aceptar analítica, con GA4 configurado.
El companion registra `store_link_click` (host de origen, ruta sin query, destino y
ubicación del enlace) y `store_visit` en el host tienda; no modifica enlaces ni UTM.
Usar `data-store-placement="home_products"`, por ejemplo, para distinguir un CTA;
si falta, clasifica navegación, pie o contenido. Los eventos son intención/llegada,
no ventas. Localhost y hosts fuera de producción no cargan GA ni Meta.

Fuente canónica del companion y plan de crecimiento:
[Selfhost: GROW-01 y roadmap](https://github.com/cecabrera/selfhost/tree/main/projects/termopilas/website/docs).
Mantener `assets/js/store-journey.js` idéntico a la copia canónica de selfhost.
Publicar estos assets antes de desplegar sus integraciones WooCommerce/HiEvents/Ghost.
El permiso de cookies se conserva por origen; no se transfiere entre subdominios.
