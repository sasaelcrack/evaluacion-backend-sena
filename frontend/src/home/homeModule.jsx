// Pantalla de inicio: muestra la cuenta y revisa si los servicios responden.
import { useEffect, useState } from 'react';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API, crearConfig, mensajeError } from '../config';

export default function HomeModule() {
  const [correo, setCorreo] = useState('');
  const [estadoServicios, setEstadoServicios] = useState([]);
  const [mensaje, setMensaje] = useState('');
  const [sesionCerrada, setSesionCerrada] = useState(false);

  // Al abrir Inicio, consulta el perfil y las tres rutas publicas de estado.
  useEffect(() => { CargarInicio(); }, []);

  async function CargarInicio() {
    const token = await AsyncStorage.getItem('@token');
    if (!token) { setMensaje('No hay una sesion guardada. Vuelve al ingreso.'); return; }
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
    await AsyncStorage.removeItem('@token');
    setSesionCerrada(true);
  }

  return (
    <SafeAreaView style={estilos.pagina}>
      <ScrollView contentContainerStyle={estilos.contenido}>
        <View style={estilos.encabezado}><Text style={estilos.titulo}>Inicio</Text><Text style={estilos.subtitulo}>Panel de gestión de personal</Text></View>
        {sesionCerrada ? (
          <View style={estilos.tarjeta}><Text style={estilos.texto}>Sesion cerrada.</Text><Link href="/" asChild><Pressable style={estilos.enlace}><Text style={estilos.textoEnlace}>Volver al ingreso</Text></Pressable></Link></View>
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
              <Text style={{ color: servicio.activo ? '#46e0b2' : '#ff858b', marginTop: 5 }}>{servicio.activo ? 'Activo' : 'Sin respuesta'}</Text>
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
  pagina: { flex: 1, backgroundColor: '#071a30' }, contenido: { padding: 20, maxWidth: 900, width: '100%', alignSelf: 'center' },
  encabezado: { padding: 16, marginBottom: 14, backgroundColor: '#102943', borderRadius: 14, borderBottomWidth: 3, borderBottomColor: '#20d9f3', shadowColor: '#020a16', shadowOpacity: 0.25, shadowRadius: 8, elevation: 3 },
  titulo: { fontSize: 28, fontWeight: '700', color: '#f4f8fc' }, subtitulo: { color: '#9fb4c9', marginTop: 4 },
  tarjeta: { backgroundColor: '#102943', padding: 18, borderRadius: 12, borderWidth: 1, borderColor: '#244760', marginBottom: 12 },
  etiqueta: { color: '#9fb4c9', fontSize: 13 }, correo: { color: '#f4f8fc', fontSize: 18, fontWeight: '600', marginTop: 5 },
  botonSalir: { marginTop: 14, alignSelf: 'flex-start', backgroundColor: '#9e3c4a', borderRadius: 8, paddingVertical: 10, paddingHorizontal: 15 },
  textoBoton: { color: 'white', fontWeight: '600' }, tituloSeccion: { fontSize: 18, fontWeight: '700', color: '#f4f8fc', marginTop: 12, marginBottom: 10 },
  nombreServicio: { fontWeight: '700', color: '#f4f8fc' }, detalle: { color: '#a9bbcd', marginTop: 4 }, texto: { color: '#dce9f3' },
  mensaje: { color: '#ffb8bc', marginTop: 12 }, enlace: { marginTop: 12, backgroundColor: '#087fa0', borderRadius: 8, padding: 12, alignSelf: 'flex-start' }, textoEnlace: { color: 'white', fontWeight: '700' },
});
