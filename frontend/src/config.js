// Direcciones publicas de los tres servicios. En local se pueden cambiar con frontend/.env.
export const API = {
  auth: process.env.EXPO_PUBLIC_AUTH_URL || 'https://srv-autenticacion-gpsd.onrender.com',
  gestion: process.env.EXPO_PUBLIC_GESTION_URL || 'https://srv-gestion-24jp.onrender.com',
  reportes: process.env.EXPO_PUBLIC_REPORTES_URL || 'https://srv-reportes-sq06.onrender.com',
};

// Axios envia el JWT en las rutas que necesitan iniciar sesion.
export function crearConfig(token) {
  return { headers: { Authorization: `Bearer ${token}` } };
}

// Axios muestra el mensaje que responde el backend cuando ocurre un error.
export function mensajeError(error) {
  return error?.response?.data?.error
    || error?.response?.data?.mensaje
    || error?.response?.data?.message
    || error?.message
    || 'No se pudo completar la solicitud.';
}
