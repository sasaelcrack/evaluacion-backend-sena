// Esta pantalla recibe el codigo que envia el backend despues de Google o Facebook.
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { Link, useLocalSearchParams } from 'expo-router';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API, mensajeError } from '../../src/config';

export default function ResultadoOAuth() {
  const parametros = useLocalSearchParams();
  const codigo = parametros.codigo;
  const [mensaje, setMensaje] = useState('Conectando tu cuenta...');
  const [tokenGuardado, setTokenGuardado] = useState(false);

  // Canjea automaticamente el codigo OAuth para que no tengas que copiarlo.
  useEffect(() => {
    async function CanjearCodigo() {
      if (!codigo || Array.isArray(codigo)) { setMensaje('No se recibio el codigo de ingreso.'); return; }
      try {
        const respuesta = await axios.post(`${API.auth}/api/auth/oauth/token`, { codigo });
        await AsyncStorage.setItem('@token', respuesta.data.token);
        setTokenGuardado(true);
        setMensaje(`Ingreso correcto. Hola, ${respuesta.data.cuenta?.nombre || 'ya puedes continuar'}.`);
      } catch (error) { setMensaje(mensajeError(error)); }
    }
    CanjearCodigo();
  }, [codigo]);

  return (
    <SafeAreaView style={estilos.pagina}>
      <View style={estilos.tarjeta}>
        <Text style={estilos.marca}>PERSONAL SENA · ACCESO SEGURO</Text>
        <Text style={estilos.titulo}>{tokenGuardado ? 'Bienvenido' : 'Verificando ingreso'}</Text>
        {!tokenGuardado && <ActivityIndicator color="#20d9f3" style={estilos.cargando} />}
        <Text style={estilos.mensaje}>{mensaje}</Text>
        {tokenGuardado && <Link href="/(tabs)" asChild><Pressable style={estilos.boton}><Text style={estilos.textoBoton}>Continuar al panel</Text></Pressable></Link>}
        {!tokenGuardado && <Link href="/" style={estilos.volver}>Volver al ingreso</Link>}
      </View>
    </SafeAreaView>
  );
}

// Estilo de la confirmacion del proveedor.
const estilos = StyleSheet.create({
  pagina: { flex: 1, backgroundColor: '#071a30', alignItems: 'center', justifyContent: 'center', padding: 20 },
  tarjeta: { width: '100%', maxWidth: 480, padding: 28, backgroundColor: '#102943', borderWidth: 1, borderColor: '#1d4564', borderRadius: 14 },
  marca: { color: '#20d9f3', fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  titulo: { color: 'white', fontSize: 26, fontWeight: '700', marginTop: 14 },
  mensaje: { color: '#cfdae7', fontSize: 15, lineHeight: 22, marginTop: 12 }, cargando: { marginTop: 18 },
  boton: { minHeight: 48, marginTop: 22, backgroundColor: '#20d9f3', borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  textoBoton: { color: '#071a30', fontWeight: '700' }, volver: { color: '#b9c8d8', marginTop: 20, textAlign: 'center' },
});
