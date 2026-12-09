// Modulo de reportes: solicita el PDF protegido y lo guarda o comparte.
import { useState } from 'react';
import { Alert, Platform, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { API, crearConfig, mensajeError } from '../config';

export default function ReportesModule() {
  const [mensaje, setMensaje] = useState('');
  const [cargando, setCargando] = useState(false);

  // Pide el PDF al servicio de reportes usando el JWT de la cuenta.
  async function DescargarReporte() {
    setCargando(true);
    setMensaje('Generando el reporte...');
    try {
      const token = await AsyncStorage.getItem('@token');
      if (!token) throw new Error('Inicia sesion para descargar el reporte.');
      const direccion = `${API.reportes}/api/reportes/personas`;

      if (Platform.OS === 'web') {
        const respuesta = await axios.get(direccion, { ...crearConfig(token), responseType: 'blob' });
        const archivo = URL.createObjectURL(respuesta.data);
        const enlace = document.createElement('a');
        enlace.href = archivo;
        enlace.download = `reporte_personas_${new Date().toISOString().slice(0, 10)}.pdf`;
        document.body.appendChild(enlace);
        enlace.click();
        enlace.remove();
        setTimeout(() => URL.revokeObjectURL(archivo), 1500);
      } else {
        const rutaArchivo = `${FileSystem.cacheDirectory}reporte_personas.pdf`;
        const respuesta = await FileSystem.downloadAsync(direccion, rutaArchivo, crearConfig(token));
        if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(respuesta.uri, { mimeType: 'application/pdf' });
      }
      setMensaje('Reporte descargado. Revisa tus archivos o descargas.');
    } catch (error) {
      const texto = error.response ? mensajeError(error) : (error.message || 'No se pudo generar el reporte.');
      setMensaje(texto);
      if (Platform.OS !== 'web') Alert.alert('Reporte', texto);
    } finally { setCargando(false); }
  }

  return (
    <SafeAreaView style={estilos.pagina}>
      <View style={estilos.tarjeta}>
        <Text style={estilos.titulo}>Reporte de personas</Text>
        <Text style={estilos.descripcion}>Genera un PDF con las personas activas, sus telefonos y perfiles sociales.</Text>
        <Pressable style={estilos.boton} onPress={DescargarReporte} disabled={cargando}>
          <Text style={estilos.textoBoton}>{cargando ? 'Generando...' : 'Descargar PDF'}</Text>
        </Pressable>
        {!!mensaje && <Text style={estilos.mensaje}>{mensaje}</Text>}
      </View>
    </SafeAreaView>
  );
}

// Estilos de la pantalla del reporte.
const estilos = StyleSheet.create({
  pagina: { flex: 1, padding: 20, backgroundColor: '#071a30' },
  tarjeta: { width: '100%', maxWidth: 650, alignSelf: 'center', padding: 20, borderRadius: 12, backgroundColor: '#102943', borderWidth: 1, borderColor: '#244760' },
  titulo: { color: '#f4f8fc', fontSize: 23, fontWeight: '700' }, descripcion: { color: '#a9bbcd', marginTop: 8, lineHeight: 21 },
  boton: { marginTop: 18, minHeight: 48, backgroundColor: '#087fa0', borderRadius: 8, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 16 },
  textoBoton: { color: 'white', fontWeight: '700' }, mensaje: { color: '#bceef5', marginTop: 14, lineHeight: 20 },
});
