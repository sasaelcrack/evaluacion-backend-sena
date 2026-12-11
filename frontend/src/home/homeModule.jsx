// Pantalla de inicio: muestra la cuenta y revisa si los servicios responden.
import { useCallback, useState } from 'react';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API, crearConfig, mensajeError } from '../config';
import { colors } from '../../components/ui/theme';

export default function HomeModule() {
  const router = useRouter();
  const [correo, setCorreo] = useState('');
  const [estadoServicios, setEstadoServicios] = useState([]);
  const [mensaje, setMensaje] = useState('');
  const [sesionCerrada, setSesionCerrada] = useState(false);

  // Al volver a Inicio, consulta el perfil y las rutas publicas de estado.
  useFocusEffect(useCallback(() => { CargarInicio(); }, []));

  async function CargarInicio() {
    let token;
    try { token = await AsyncStorage.getItem('@token'); }
    catch {
      setMensaje('No se pudo comprobar la sesion guardada.');
      return;
    }
    if (!token) {
      setCorreo('');
      setEstadoServicios([]);
      setSesionCerrada(true);
      setMensaje('');
      return;
    }
    setSesionCerrada(false);
    try {
      const respuesta = await axios.get(`${API.auth}/api/auth/perfil`, crearConfig(token));
      setCorreo(respuesta.data.correo || '');
    } catch (error) { setMensaje(mensajeError(error)); }

    const servicios = [['Autenticacion', API.auth], ['Gestion', API.gestion], ['Reportes', API.reportes]];
    const estados = [];
    for (const [nombre, direccion] of servicios) {
      try {
        const respuesta = await axios.get(direccion);
        estados.push({ nombre, activo: true, texto: respuesta.data.mensaje || 'Activo' });
      } catch (error) {
        estados.push({ nombre, activo: false, texto: mensajeError(error) });
      }
    }
    setEstadoServicios(estados);
  }

  // Borra el JWT local. El enlace permite regresar al formulario de ingreso.
  async function CerrarSesion() {
    try {
      await AsyncStorage.removeItem('@token');
      setCorreo('');
      setEstadoServicios([]);
      setSesionCerrada(true);
      setMensaje('');
    } catch {
      setMensaje('No se pudo cerrar la sesion. Intenta de nuevo.');
    }
  }

  return (
    <SafeAreaView style={estilos.pagina}>
      <ScrollView contentContainerStyle={estilos.contenido}>
        <View style={estilos.encabezado}><Text style={estilos.titulo}>Inicio</Text></View>
        {sesionCerrada ? (
          <View style={estilos.tarjeta}><Text style={estilos.texto}>Sesion cerrada.</Text><Pressable style={estilos.enlace} onPress={() => router.replace('/login')}><Text style={estilos.textoEnlace}>Volver al ingreso</Text></Pressable></View>
        ) : <>
          <View style={estilos.tarjeta}>
            <Text style={estilos.etiqueta}>Sesion iniciada como</Text>
            <Text style={estilos.correo}>{correo || 'Consultando cuenta...'}</Text>
            <Pressable style={estilos.botonSalir} onPress={CerrarSesion}><Text style={estilos.textoBoton}>Cerrar sesion</Text></Pressable>
          </View>
          <Text style={estilos.tituloSeccion}>Estado de los servicios</Text>
          {estadoServicios.map((servicio) => (
            <View key={servicio.nombre} style={estilos.tarjeta}>
              <Text style={estilos.nombreServicio}>{servicio.nombre}</Text>
              <Text style={[estilos.estado, servicio.activo ? estilos.estadoActivo : estilos.estadoInactivo]}>{servicio.activo ? 'Activo' : 'Sin respuesta'}</Text>
              <Text style={estilos.detalle}>{servicio.texto}</Text>
            </View>
          ))}
          {!!mensaje && <Text style={estilos.mensaje}>{mensaje}</Text>}
        </>}
      </ScrollView>
    </SafeAreaView>
  );
}

// Estilos basicos de la pantalla de inicio.
const estilos = StyleSheet.create({
  pagina: { flex: 1, backgroundColor: colors.background },
  contenido: { padding: 24, maxWidth: 960, width: '100%', alignSelf: 'center' },
  encabezado: { paddingHorizontal: 4, paddingTop: 12, paddingBottom: 22, marginBottom: 4 },
  titulo: { fontSize: 34, fontWeight: '800', letterSpacing: -1, color: colors.text },
  tarjeta: { backgroundColor: colors.surface, padding: 20, borderRadius: 14, borderWidth: 1, borderColor: colors.border, marginBottom: 12 },
  etiqueta: { color: colors.muted, fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.7 },
  correo: { color: colors.text, fontSize: 19, fontWeight: '700', marginTop: 7 },
  botonSalir: { marginTop: 16, alignSelf: 'flex-start', backgroundColor: colors.dangerWash, borderRadius: 9, paddingVertical: 11, paddingHorizontal: 15 },
  textoBoton: { color: colors.danger, fontWeight: '700' },
  tituloSeccion: { fontSize: 19, fontWeight: '800', color: colors.text, marginTop: 20, marginBottom: 12 },
  nombreServicio: { fontWeight: '700', color: colors.text, fontSize: 16 },
  estado: { alignSelf: 'flex-start', overflow: 'hidden', marginTop: 9, paddingVertical: 4, paddingHorizontal: 9, borderRadius: 20, fontSize: 12, fontWeight: '800' },
  estadoActivo: { color: colors.success, backgroundColor: '#12372F' },
  estadoInactivo: { color: colors.danger, backgroundColor: colors.dangerWash },
  detalle: { color: colors.muted, marginTop: 7 },
  texto: { color: colors.mutedStrong },
  mensaje: { color: colors.danger, marginTop: 12, padding: 12, backgroundColor: colors.dangerWash, borderRadius: 10 },
  enlace: { marginTop: 12, backgroundColor: colors.accentDeep, borderRadius: 9, padding: 12, alignSelf: 'flex-start' },
  textoEnlace: { color: colors.white, fontWeight: '700' },
});
