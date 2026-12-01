# OKIDOKEI — Frontend

Frontend de OKIDOKEI, una tienda y escaparate de relojes: una SPA con React, React Router y Vite. Las trece páginas y los efectos visuales de la portada (carrusel 3D y engranajes) son componentes React servidos desde un único `index.html`. El catálogo, las cuentas de usuario, las incidencias y la gestión de roles se obtienen del backend ([DAW-proyecto1ev_backend](https://github.com/RoberghDev/DAW-proyecto1ev_backend)).

Web en producción: https://robergh-dev-daw-proyecto1ev.vercel.app/

## Contenido

- [Despliegue en local paso a paso](#despliegue-en-local-paso-a-paso)
- [Comandos disponibles](#comandos-disponibles)
- [Tecnologías](#tecnologías)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Arquitectura de la aplicación](#arquitectura-de-la-aplicación)
- [Páginas](#páginas)
- [Roles de usuario](#roles-de-usuario)
- [Datos y persistencia](#datos-y-persistencia)
- [API](#api)
- [Estilos, fuentes e imágenes](#estilos-fuentes-e-imágenes)
- [Build y despliegue en producción](#build-y-despliegue-en-producción)
- [Estado y límites funcionales](#estado-y-límites-funcionales)
- [Novedades](#novedades)

## Despliegue en local paso a paso

### Requisitos

- **Node.js 22.22 o superior** (lo exige React Router 8) y npm.
- **Git**.
- Para levantar también el backend en local: **MongoDB** (local o una URI de MongoDB Atlas). Ver su README.

### 1. Clonar los dos repositorios

Se recomienda tenerlos uno al lado del otro:

```bash
mkdir okidokei && cd okidokei
git clone https://github.com/RoberghDev/RoberghDev-DAW-proyecto1ev.git Frontend
git clone https://github.com/RoberghDev/DAW-proyecto1ev_backend.git Backend
```

### 2. Arrancar el backend

En una terminal (resumen; los detalles están en el README del backend):

```bash
cd Backend
npm install
cp .env.example .env      # rellena MONGODB_URL y JWT_SECRET
npm run dev               # API en http://localhost:3000/api
```

> Si solo quieres trabajar en el frontend puedes saltarte este paso y usar la API de producción (paso 3).

### 3. Configurar el frontend

En otra terminal:

```bash
cd Frontend
npm install
cp .env.example .env
```

Edita `.env` y elige a qué backend se conecta:

```dotenv
# Backend en local (paso 2)
VITE_API_URL=http://localhost:3000/api

# …o backend de producción en Render
# VITE_API_URL=https://daw-proyecto1ev-backend.onrender.com/api
```

Si no existe `.env` o no se define la variable, se usa la API de producción.

### 4. Arrancar el frontend

```bash
npm run dev
```

Abre **http://localhost:5173**. Usa ese puerto: el backend solo admite por CORS `http://localhost:5173`, `http://127.0.0.1:4173` (pruebas) y el dominio de Vercel. Si Vite arranca en otro puerto porque el 5173 está ocupado, libéralo o añade el origen a la lista `cors` de `index.js` del backend.

### 5. Comprobar que todo funciona

1. La tienda (`/tienda`) carga los productos de la API. Si la base de datos local está vacía, la tienda se muestra vacía: crea productos (ver README del backend) o apunta `MONGODB_URL` a una base con datos.
2. En `/cuenta`, registra un usuario e inicia sesión. Los usuarios nuevos se crean con rol `USER`.
3. Para probar las vistas de moderador y administrador, cambia el rol del usuario: desde la página `/usuarios` con otra cuenta `ADMIN`, o directamente en MongoDB (campo `rol` a `MOD` o `ADMIN`). Cierra sesión y vuelve a entrar para obtener un token con el rol nuevo.

### 6. (Opcional) Pruebas y lint

```bash
npx playwright install chromium   # solo la primera vez
npm test
npm run lint
```

Las pruebas arrancan Vite automáticamente en `127.0.0.1:4173`, lo detienen al terminar y se ejecutan con 3 workers porque la portada usa WebGL por software en el navegador de pruebas. Comprueban las rutas (carga directa y navegación interna), las redirecciones de las URLs antiguas, el comportamiento de cada página, el estado compartido y el ciclo de vida de los efectos 3D. Usan el catálogo local de `src/data.js`, así que no dependen del backend.

## Comandos disponibles

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia el servidor de desarrollo de Vite (`http://localhost:5173`). |
| `npm run build` | Genera la SPA en `dist/` (un único `index.html` y sus recursos). |
| `npm run preview` | Sirve localmente el contenido de `dist/` para previsualizarlo. |
| `npm test` | Ejecuta las pruebas de navegador con Playwright. |
| `npm run lint` | Analiza JavaScript y JSX con ESLint. |

## Tecnologías

- **React 19** y **React DOM**: montaje de la aplicación y creación de la vista.
- **Vite 6**: servidor de desarrollo y empaquetado de la SPA.
- **React Router 8**: rutas de las páginas y navegación sin recargar el documento.
- **JavaScript (JSX)**: componentes, catálogo, estado compartido, persistencia local y cliente de la API.
- **Three.js**: modelos y carrusel 3D del inicio. Está incluida localmente en `public/js/vendor/` y `src/visual/three.js` la carga una sola vez cuando la portada la necesita; no se descarga desde un CDN.
- **CSS**: estilos propios organizados por tokens, elementos comunes, layouts y páginas.
- **Playwright** y **ESLint**: pruebas de navegador y análisis estático.
- **Vercel**: hosting del frontend. El backend está en **Render** y la base de datos en **MongoDB Atlas**.

Las versiones de dependencias y los scripts están en `package.json`; `package-lock.json` fija el árbol instalado.

## Estructura del proyecto

```text
Frontend/
├── index.html                 # Única entrada de la SPA (contenedor #root)
├── .env.example               # Plantilla de variables de entorno (VITE_API_URL)
├── package.json
├── vite.config.js             # Configuración de Vite
├── vercel.json                # Reescritura de todas las rutas a index.html en Vercel
├── playwright.config.js       # Configuración de las pruebas
├── services/
│   └── api.js                 # Cliente HTTP de la API (usuarios, productos, tickets)
├── src/
│   ├── main.jsx               # Punto único de montaje (BrowserRouter + App)
│   ├── App.jsx                # Layout, rutas y navegación interna
│   ├── rutas.js               # Claves de página y traducción de URLs antiguas
│   ├── navegacion.js          # Contexto con la función de navegación
│   ├── data.js                # Colecciones y catálogo local (textos, modelos 3D, respaldo)
│   ├── catalogo.js            # Catálogo de productos descargado de la API
│   ├── sesion.js              # Lee id, email y rol del token JWT guardado
│   ├── incidencias.js         # Estados de ticket y utilidades de las incidencias
│   ├── usuarios.js            # Roles (USER, MOD, ADMIN) y sus textos
│   ├── store.jsx              # Contexto React del estado compartido y aviso global
│   ├── store/                 # storage.js (carrito, favoritos, localStorage) y ui.js (aviso global)
│   ├── pages/                 # Las trece páginas (index.jsx, tienda.jsx, incidencias.jsx…)
│   ├── components/            # SiteShell, tarjetas, formularios, iconos, IncidenciasModerador, GestionUsuarios
│   └── visual/                # Carrusel 3D, modelos de relojes, engranajes y carga de Three.js
├── css/                       # tokens, base, components, layouts, hero, pages, responsive
├── fonts/                     # Fuentes WOFF2 locales
├── public/
│   ├── assets/
│   │   ├── emblema.svg, favicon.svg
│   │   └── imagenesDecorativas/   # Imágenes de portada, journal, nosotros y categorías
│   └── js/vendor/             # three.min.js y su licencia
├── tests/                     # Pruebas de Playwright
└── docs/
    └── Okidokei_FRONTEND-V1.0.pptx.pdf  # Presentación del proyecto
```

`dist/` es la salida generada por Vite, no el código fuente.

## Arquitectura de la aplicación

1. `index.html` carga `src/main.jsx`, que monta `App` dentro de `BrowserRouter` e importa los estilos.
2. `src/App.jsx` define las rutas y un layout común: cabecera, página, pie y minicarrito dentro de `StoreProvider`. Cada página exporta su título y meta descripción.
3. Los enlaces internos son `<a href="/ruta">` normales: el layout intercepta sus clics y navega con el router sin recargar el documento. Ir a otra página reinicia la interfaz (menús, buscador, minicarrito, filtros) y la sitúa arriba o en el `#fragmento`.
4. Las URLs antiguas (`/tienda.html`, `/producto.html#<id>`…) se redirigen a su ruta nueva y las desconocidas a la portada (`src/rutas.js`).
5. Al arrancar, `src/catalogo.js` descarga **una sola vez** los productos de la API (`GET /productos/verTodos`) y los comparten la tienda, la ficha, el buscador, el carrito y los favoritos. Mientras carga se muestra «Cargando…» y, si falla, un mensaje de error.
6. La portada monta `HeroColecciones` (carrusel 3D) y `Engranajes`. Ambos crean su animación al montarse y la destruyen al desmontarse (cancelan `requestAnimationFrame`, retiran listeners y liberan el contexto WebGL).

## Páginas

| Ruta | Componente | Funcionalidad principal |
| --- | --- | --- |
| `/` | `pages/index.jsx` | Portada: carrusel 3D, categorías, productos destacados, edición limitada y contenidos editoriales. |
| `/tienda` | `pages/tienda.jsx` | Catálogo de la API con filtros de colección, caja, correa y novedades; ordenación por destacados, precio o nombre. |
| `/colecciones` | `pages/colecciones.jsx` | Las seis colecciones: Esqueleto, Heritage, Marine, Noir, Luna y Origine. |
| `/producto/<id>` | `pages/producto.jsx` | Ficha del producto, galería, especificaciones y relacionados. |
| `/carrito` | `pages/carrito.jsx` | Líneas del carrito, cantidades, subtotal e IVA informativo. |
| `/favoritos` | `pages/favoritos.jsx` | Productos guardados y acción para añadirlos al carrito. |
| `/cuenta` | `pages/cuenta.jsx` | Login, registro y panel de sesión con accesos según el rol. |
| `/incidencias` | `pages/incidencias.jsx` | USER: crea y consulta sus incidencias. MOD/ADMIN: gestiona todas. |
| `/usuarios` | `pages/usuarios.jsx` | Solo ADMIN: tabla de usuarios con búsqueda, filtro por rol y cambio de rol. |
| `/ayuda` | `pages/ayuda.jsx` | Ayuda y formulario de contacto con validación en el navegador. |
| `/journal` | `pages/journal.jsx` | Artículos editoriales y newsletter. |
| `/nosotros` | `pages/nosotros.jsx` | La marca, la sede y el taller. |
| `/legal` | `pages/legal.jsx` | Aviso legal, privacidad y cookies. |

## Roles de usuario

El rol viaja dentro del token JWT. `src/sesion.js` lo lee para decidir qué se pinta, pero **no es seguridad**: quien comprueba el token y el rol en cada petición es el backend.

| Acción | USER | MOD | ADMIN |
| --- | :---: | :---: | :---: |
| Comprar, favoritos, registro y login | Sí | Sí | Sí |
| Crear incidencias y ver las suyas | Sí | No | No |
| Ver todas las incidencias, cambiar su estado y asignárselas | No | Sí | Sí |
| Eliminar incidencias | No | No* | Sí |
| Ver usuarios y cambiar su rol (`/usuarios`) | No | No | Sí |

\* El backend permite eliminar a MOD y ADMIN, pero el frontend solo muestra el botón al ADMIN.

Los estados de una incidencia son `abierto` (Abierta), `en curso` (En reparación), `resuelto` (Resuelta) y `cerrado` (Cerrada).

## Datos y persistencia

- `src/catalogo.js`: productos de la API, normalizados al formato que usan las páginas (colección, caja y correa se deducen del texto si hace falta). Si un id no está en la API se busca en `src/data.js`, así los enlaces editoriales siguen funcionando.
- `src/data.js`: las seis colecciones (textos y modelos 3D del carrusel, que la API no tiene) y un catálogo local de respaldo que también usan las pruebas.
- `src/store/storage.js`: carrito y favoritos en `localStorage` con el prefijo `okidokei.`, y los eventos `oki:carrito` / `oki:favoritos`.
- `src/store/ui.js` y `src/store.jsx`: aviso temporal global y contexto React; sincronizan la interfaz entre pestañas.
- Sesión: la clave `token` guarda el JWT del login y `usuario` los datos visibles. Si `localStorage` no está disponible se usa memoria (no persiste al recargar).

## API

El cliente está en `services/api.js`. La URL base sale de `VITE_API_URL` (ver `.env.example`); si no se define, se usa `https://daw-proyecto1ev-backend.onrender.com/api`. Las peticiones protegidas envían `Authorization: Bearer <token>`.

| Método | Endpoint | Función en `api.js` | Rol |
| --- | --- | --- | --- |
| `POST` | `/usuarios/login` | `login` | Público |
| `POST` | `/usuarios/registro` | `registrarNuevoUsuario` | Público |
| `GET` | `/usuarios/verTodos` | `verTodosLosUsuarios` | ADMIN |
| `PATCH` | `/usuarios/cambiarRol/:idUsuario` | `cambiarRolUsuario` | ADMIN |
| `GET` | `/productos/verTodos` | `verTodosLosProductos` | Público |
| `GET` | `/productos/:idProducto` | `buscarProductosPorID` | Público |
| `GET` | `/tickets/misTickets` | `verMisTickets` | USER |
| `POST` | `/tickets/crearTicket` | `crearTicket` | USER |
| `GET` | `/tickets/verTodos` | `verTodosLosTickets` | MOD, ADMIN |
| `PATCH` | `/tickets/editarUno/:idTicket` | `editarUnTicket` | MOD, ADMIN |
| `DELETE` | `/tickets/eliminaUno/:idTicket` | `eliminarTicket` | MOD, ADMIN |

Cada función traduce los códigos HTTP de error (400, 401, 403, 404, 500) a un mensaje en español y, si el backend manda un motivo corto, lo añade.

Las variables `VITE_*` se incorporan al código del navegador: no deben contener secretos.

## Estilos, fuentes e imágenes

- `css/tokens.css` define la paleta cobre/negro/marfil, las tipografías y medidas globales; el resto de hojas separan base, componentes, layouts, hero, páginas y responsive.
- `fonts/` contiene Cinzel, Cormorant Garamond y Jost en WOFF2.
- `src/components/IconSprite.jsx` inserta el sprite SVG con el emblema y los iconos.
- `src/visual/relojes3d.js` genera los modelos 3D con geometría y texturas Canvas; hay alternativa si no hay WebGL y se respeta `prefers-reduced-motion`.

**Imágenes:**

- **Decorativas** (`public/assets/imagenesDecorativas/`): categorías de la portada, edición limitada, journal y sede de la página Nosotros.
- **De producto**: la foto principal es la `imagenUrl` que devuelve la API (Firebase Storage). Si un producto no la tiene, o para las miniaturas de la ficha (`<id>-2.jpg`, `<id>-3.jpg`), se busca en `public/assets/relojes/<id>.jpg`, carpeta que todavía no existe.
- Cuando una imagen falla, `src/components/foto.js` muestra el emblema sobre fondo oscuro en su lugar, sin romper la maqueta.

## Build y despliegue en producción

`npm run build` genera la SPA en `dist/`. El servidor debe devolver `dist/index.html` para cualquier ruta que no sea un archivo (*fallback* de SPA). En Vercel lo hace `vercel.json`; en nginx sería:

```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

Antes de desplegar:

1. Define `VITE_API_URL` en las variables de entorno del hosting (o deja la URL por defecto de Render).
2. Añade el dominio del frontend a la lista `cors` del backend.
3. Ejecuta `npm run build` y revisa el resultado con `npm run preview`.

## Estado y límites funcionales

- El carrito y los favoritos son locales al navegador; no se sincronizan con la cuenta.
- El checkout es demostrativo: no procesa pagos ni crea pedidos.
- El formulario de contacto y la newsletter solo validan y muestran una confirmación; no envían datos.
- Faltan las fotos locales de producto en `public/assets/relojes/` (ver [imágenes](#estilos-fuentes-e-imágenes)).
- El backend de Render (plan gratuito) se duerme tras un rato sin uso: la primera petición puede tardar unos segundos.

## Novedades

Cambios desde la versión anterior del README:

- **Catálogo desde la API**: la tienda, la ficha, el buscador, el carrito y los favoritos usan los productos de MongoDB (`src/catalogo.js`) con su imagen de Firebase Storage.
- **Incidencias** (`/incidencias`): los usuarios abren incidencias sobre sus relojes; moderadores y administradores las ven, cambian su estado, se las asignan y (ADMIN) las eliminan.
- **Gestión de usuarios** (`/usuarios`): el ADMIN ve todos los usuarios, los filtra y cambia su rol.
- **Roles** USER, MOD y ADMIN leídos del token (`src/sesion.js`), con accesos distintos en `/cuenta`.
- **Imágenes decorativas** en la portada (categorías y edición limitada), el journal y la página Nosotros.
- `VITE_API_URL` vuelve a leerse desde `.env`, con `.env.example` como plantilla y la API de Render como valor por defecto.
- `vercel.json` para que las rutas de la SPA funcionen al recargar en Vercel.
- Se retiran del repositorio los documentos del plan de migración a React (`docs/migracion/`).
