# Backend de evaluación SENA

Backend organizado en tres microservicios independientes de Node.js 20.12 o superior. Cada servicio vive en su propia rama, tiene su propio `package.json` y se despliega por separado en Render. Las ramas de servicio no se fusionan entre sí ni en `main`.

## Servicios y despliegue

| Servicio | Rama | Puerto local | Plataforma | URL de producción |
|---|---|---:|---|---|
| Gestión de personal | `srv-gestion` | 3000 | Render Web Service | Pendiente de despliegue |
| Autenticación | `srv-autenticacion` | 3001 | Render Web Service | Pendiente de despliegue |
| Reportes | `srv-reportes` | 3002 | Render Web Service | Pendiente de despliegue |

No se han inventado dominios de Render. Cuando crees cada servicio, actualiza las URLs en esta tabla, las variables de entorno y el ambiente de producción de Postman.

```mermaid
flowchart LR
    App[App React Native / Postman] -->|registro, login, OAuth| Auth[Autenticación :3001]
    App -->|Bearer JWT| Gestion[Gestión :3000]
    App -->|Bearer JWT| Reportes[Reportes :3002]
    Auth -->|cuentas, códigos y estado OAuth| DBAuth[(Supabase: authentication)]
    Gestion -->|personas y relaciones| DBGestion[(Supabase: personal_management)]
    Reportes -->|HTTPS + reenvío del Bearer JWT| Gestion
```

Supabase se usa como PostgreSQL. Gestión consulta únicamente `personal_management`; autenticación consulta únicamente `authentication`. Reportes no se conecta a PostgreSQL. Los tres servicios verifican tokens HS256 con el mismo `JWT_SECRET`.

## Estructura de ramas

- `srv-gestion`: servicio de gestión de personal, `package.json` en la raíz.
- `srv-autenticacion`: servicio de autenticación, `package.json` en la raíz.
- `srv-reportes`: servicio de reportes, `package.json` en la raíz.
- `main`: documentación, scripts SQL, colección Postman y evidencias.

No copies `.env` a Git ni compartas sus valores. Cada servicio tiene su propio `.env.example`.

## Base de datos Supabase

Ejecuta una vez cada script desde el SQL Editor del proyecto Supabase:

1. [`parametrization/personal_management.sql`](parametrization/personal_management.sql)
2. [`parametrization/authentication.sql`](parametrization/authentication.sql)

Los scripts crean los esquemas requeridos y datos de ejemplo ficticios. No crean tablas en `public`. Las conexiones de los servicios que usan PostgreSQL deben usar el Session Pooler, puerto `5432`, con SSL.

## Desarrollo local

Requisitos: Git, Node.js 20.12+ y npm. Para ejecutar los servicios a la vez, usa directorios de trabajo separados (Git worktrees); los cambios de rama en una sola carpeta reemplazan los archivos de los otros servicios.

Desde la carpeta principal del repositorio, en Git Bash:

```bash
git fetch origin
mkdir -p .run
git worktree add --detach .run/gestion origin/srv-gestion
git worktree add --detach .run/autenticacion origin/srv-autenticacion
git worktree add --detach .run/reportes origin/srv-reportes
```

Añade `/.run/` a `.git/info/exclude` para que las carpetas de ejecución no aparezcan como archivos del proyecto. En cada carpeta, crea `.env` a partir de su `.env.example`, completa sus valores y ejecuta `npm.cmd install`. No subas los `.env`.

Abre tres terminales y deja cada servicio activo:

```bash
cd .run/gestion
export PORT=3000
npm.cmd start
```

```bash
cd .run/autenticacion
export PORT=3001
npm.cmd start
```

```bash
cd .run/reportes
export PORT=3002
npm.cmd start
```

En `.run/reportes/.env`, configura `GESTION_API_URL=http://localhost:3000`. En producción, esta variable debe ser la URL HTTPS pública de gestión. El `JWT_SECRET` debe coincidir en los tres `.env`.

Prueba `GET http://localhost:3001/`, `GET http://localhost:3000/` y `GET http://localhost:3002/` para comprobar cada servicio. Para el flujo de correo: `POST /api/auth/registro`, verifica el código enviado por EmailJS, luego `POST /api/auth/verificar` y `POST /api/auth/login`. Usa el JWT obtenido como Bearer Token en gestión y reportes.

## Despliegue en Render

Crea tres Web Services desde el mismo repositorio, uno por rama:

| Servicio | Branch | Build command | Start command |
|---|---|---|---|
| Gestión | `srv-gestion` | `npm install` | `npm start` |
| Autenticación | `srv-autenticacion` | `npm install` | `npm start` |
| Reportes | `srv-reportes` | `npm install` | `npm start` |

Deja el directorio raíz como `/`. Render asigna `PORT`; no lo fijes en el panel. Agrega las variables de entorno desde Render, no desde el código. Después del primer despliegue, copia las URLs HTTPS de Render a la tabla de arriba y a `GESTION_API_URL` en el servicio de reportes. El plan gratuito de Render puede suspender servicios inactivos; la primera llamada puede tardar mientras el servicio despierta.

## Variables de entorno

Completa solo las variables correspondientes a cada servicio. Usa el mismo `JWT_SECRET` en los tres.

| Variable | Gestión | Autenticación | Reportes |
|---|:---:|:---:|:---:|
| `PORT` | sí (local 3000) | sí (local 3001) | sí (local 3002) |
| `CORS_ORIGIN` | sí | sí | sí |
| `JWT_SECRET` | sí | sí | sí |
| `JWT_EXPIRES_IN` | verifica token | sí, por ejemplo `1h` | verifica token |
| `DATABASE_URL` | sí, Session Pooler SSL | sí, Session Pooler SSL | — |
| `EMAILJS_SERVICE_ID` | — | sí | — |
| `EMAILJS_TEMPLATE_ID` | — | sí | — |
| `EMAILJS_PUBLIC_KEY` | — | sí | — |
| `EMAILJS_PRIVATE_KEY` | — | sí | — |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | — | sí, al configurar OAuth | — |
| `GOOGLE_REDIRECT_URI` | — | sí | — |
| `FACEBOOK_APP_ID` / `FACEBOOK_APP_SECRET` | — | sí, al configurar OAuth | — |
| `FACEBOOK_REDIRECT_URI` | — | sí | — |
| `FACEBOOK_GRAPH_VERSION` | — | sí, valor predeterminado `v27.0` | — |
| `APP_REDIRECT_URL` | — | sí | — |
| `OAUTH_STATE_TTL_SECONDS` | — | sí | — |
| `OAUTH_CODE_TTL_SECONDS` | — | sí | — |
| `VERIFICATION_CODE_TTL_SECONDS` | — | sí (máximo 900) | — |
| `GESTION_API_URL` | — | — | sí, URL HTTPS de gestión en producción |
| `GESTION_TIMEOUT_MS` | — | — | sí, predeterminado 90000 |

### EmailJS

En la plantilla, configura **To Email** como `{{to_email}}`. Usa `{{nombre}}` y `{{codigo}}` en el contenido. En el backend se requieren Service ID, Template ID, Public Key y Private Key, con seguridad Hybrid/API habilitada. El reenvío invalida el código anterior; cada código vence en un máximo de 15 minutos.

### Google y Facebook OAuth

Configura estos proveedores después de desplegar autenticación. Registra como URL de retorno:

- Google: `https://<URL-AUTENTICACION-RENDER>/api/auth/google/callback`
- Facebook: `https://<URL-AUTENTICACION-RENDER>/api/auth/facebook/callback`

Google solicita `openid email profile`; Facebook solicita `email public_profile`. Define las mismas URLs en `GOOGLE_REDIRECT_URI` y `FACEBOOK_REDIRECT_URI`. La URL de retorno de la aplicación debe configurarse en `APP_REDIRECT_URL`; por defecto apunta a `/api/auth/oauth/resultado` para pruebas.

## Endpoints

Todas las rutas de gestión y reportes requieren `Authorization: Bearer <token>`. En autenticación, el perfil sí requiere token; las rutas de registro, verificación, login y OAuth son públicas.

| Servicio | Método | Ruta | Descripción |
|---|---|---|---|
| Todos | GET | `/` | Estado activo del servicio |
| Autenticación | POST | `/api/auth/registro` | Registro y envío de código |
| Autenticación | POST | `/api/auth/verificar` | Verificar con `correo` y `codigo` |
| Autenticación | GET | `/api/auth/verificar?token=...` | Verificación por token |
| Autenticación | POST | `/api/auth/reenviar-verificacion` | Invalidar anterior y reenviar |
| Autenticación | POST | `/api/auth/login` | Login por correo y contraseña |
| Autenticación | GET | `/api/auth/perfil` | Perfil seguro de la cuenta |
| Autenticación | GET | `/api/auth/google` | Iniciar Google OAuth |
| Autenticación | GET | `/api/auth/google/callback` | Callback Google |
| Autenticación | GET | `/api/auth/facebook` | Iniciar Facebook OAuth |
| Autenticación | GET | `/api/auth/facebook/callback` | Callback Facebook |
| Autenticación | POST | `/api/auth/oauth/token` | Canjear código OAuth de un solo uso |
| Autenticación | GET | `/api/auth/oauth/resultado?codigo=...` | Mostrar código para pruebas |
| Gestión | GET | `/api/usuarios` | Listar personas activas |
| Gestión | GET | `/api/usuarios/:id` | Persona con teléfonos y perfiles |
| Gestión | POST | `/api/usuarios` | Crear persona |
| Gestión | PUT | `/api/usuarios/:id` | Actualizar persona |
| Gestión | DELETE | `/api/usuarios/:id` | Desactivar persona lógicamente |
| Gestión | GET | `/api/usuarios/activos/completo` | Personas activas con relaciones, para reportes |
| Gestión | GET | `/api/telefonos` | Listar teléfonos |
| Gestión | GET | `/api/telefonos/usuario/:usuarioId` | Teléfonos de una persona |
| Gestión | POST | `/api/telefonos` | Crear teléfono |
| Gestión | PUT | `/api/telefonos/:id` | Actualizar teléfono |
| Gestión | DELETE | `/api/telefonos/:id` | Eliminar teléfono |
| Gestión | GET | `/api/redes-sociales` | Listar redes sociales |
| Gestión | POST | `/api/redes-sociales` | Crear red social |
| Gestión | PUT | `/api/redes-sociales/:id` | Actualizar red social |
| Gestión | DELETE | `/api/redes-sociales/:id` | Eliminar red social sin perfiles asociados |
| Gestión | GET | `/api/perfiles-sociales` | Listar perfiles sociales |
| Gestión | GET | `/api/perfiles-sociales/usuario/:usuarioId` | Perfiles de una persona |
| Gestión | POST | `/api/perfiles-sociales` | Crear perfil social |
| Gestión | PUT | `/api/perfiles-sociales/:redSocialId/:usuarioId` | Actualizar perfil social |
| Gestión | DELETE | `/api/perfiles-sociales/:redSocialId/:usuarioId` | Eliminar perfil social |
| Reportes | GET | `/api/reportes/personas` | Descargar PDF de personas activas |

Los errores JSON usan `{ "error": "mensaje", "detalles": [] }`. El reporte se genera en memoria con PDFKit; instala el paquete con `npm install pdfkit` (ya está declarado en `srv-reportes/package.json`).

## Patrones de diseño

| Patrón | Servicio y archivo | Problema que resuelve | Justificación |
|---|---|---|---|
| Strategy | Autenticación, `src/strategies/` | Variar el proveedor de ingreso | Email, Google y Facebook implementan sus respectivos flujos detrás de una interfaz de estrategia común. |
| Repository | Gestión, `src/repositories/` | Evitar SQL en controladores y servicios | Centraliza consultas parametrizadas y separa persistencia del dominio. |
| Facade | Reportes, `src/services/report.facade.js` | Coordinar varias tareas para generar el reporte | Obtiene personas desde gestión, organiza la operación y delega la generación del PDF. |

## Postman y evidencias

Importa `postman/evaluacion-backend-sena.postman_collection.json`. La colección usa variables para autenticación, gestión, reportes y token. Como Render aún no está desplegado, las URLs de producción aparecen como marcadores pendientes; reemplázalas por los dominios reales. `postman/local.postman_environment.json` contiene direcciones locales.

`docs/evidencias/` y `docs/reporte_ejemplo.pdf` son espacios reservados para capturas y el reporte que agregarás. Incluye evidencias sin contraseñas, códigos, tokens ni claves.
