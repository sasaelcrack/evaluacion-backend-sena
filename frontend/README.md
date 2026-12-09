# Personal SENA (Expo / React Native)

Aplicación sencilla para navegador, Android e iOS que consume los tres servicios publicados en Render.

## Carpetas principales

```text
app/                 Rutas y pestañas de Expo Router
src/auth/            Registro, verificación, ingreso y OAuth
src/home/            Perfil y estado de los servicios
src/personas/        Operaciones de personas
src/telefonos/       Operaciones de teléfonos
src/redes/           Operaciones de redes sociales
src/perfiles/        Operaciones de perfiles sociales
src/reportes/        Descarga del PDF
components/          Tarjetas y botón flotante reutilizables
```

Los módulos usan funciones con nombres directos, por ejemplo `ListarPersonas`, `GuardarPersona` y `EliminarPersona`. En los archivos hay comentarios breves para ubicar la función de cada parte.

## Ejecutar en local

Requiere Node.js 20.12 o superior.

```bash
cd frontend
npm install
npm run web
```

Para abrirla en Android con Expo Go:

```bash
npm start
```

Escanea el QR con Expo Go. El teléfono debe poder llegar a los servicios públicos de Render.

## Publicar la versión web en Render

1. En Render elige **New + → Static Site** y conecta el repositorio `sasaelcrack/evaluacion-backend-sena`.
2. Selecciona la rama `main`.
3. Configura **Root Directory** como `frontend`.
4. Usa **Build Command** `npm install && npm run build`.
5. Usa **Publish Directory** `dist`.
6. En las variables de entorno de compilación agrega:

   - `EXPO_PUBLIC_AUTH_URL` = `https://srv-autenticacion-gpsd.onrender.com`
   - `EXPO_PUBLIC_GESTION_URL` = `https://srv-gestion-24jp.onrender.com`
   - `EXPO_PUBLIC_REPORTES_URL` = `https://srv-reportes-sq06.onrender.com`

7. Crea el Static Site y espera a que Render muestre el estado **Live**.
8. Copia la URL pública del front. En cada uno de los tres Web Services del backend, establece `CORS_ORIGIN` con esa URL exacta (sin `/` al final) y vuelve a desplegar cada servicio.

Las variables `EXPO_PUBLIC_*` se incorporan al JavaScript durante el build; si cambian, vuelve a desplegar el Static Site.

## Funciones incluidas

- Registro, verificación con código de correo e inicio de sesión.
- Reenvío del código y verificación de correo por enlace.
- Ingreso OAuth con Google o Facebook y canje manual del código de un solo uso que muestra el backend.
- Crear, listar, editar y eliminar personas, teléfonos, redes sociales y perfiles sociales.
- Consulta básica y completa de personas, detalle por ID y filtros de teléfonos y perfiles por persona.
- Comprobación del estado de los tres servicios y listado de todas las rutas de la API.
- Descargar el PDF desde el navegador; en Android/iOS abre la opción para compartir o guardar el archivo.
- La sesión se guarda en el almacenamiento local del dispositivo/navegador.

Las pantallas llaman directamente a los endpoints con Axios. El archivo `src/config.js` contiene las tres direcciones y agrega el Bearer token con `crearConfig(token)`.

OAuth abre el servicio de autenticación en una pestaña o navegador. Completa el ingreso, copia el código que aparece en la página de resultado y pégalo en **Código de Google o Facebook** para canjearlo por el JWT.

Los callbacks `/api/auth/google/callback` y `/api/auth/facebook/callback` los invoca el proveedor OAuth como parte del flujo; no se llaman manualmente desde una pantalla. El resultado regresa por `/api/auth/oauth/resultado`.
