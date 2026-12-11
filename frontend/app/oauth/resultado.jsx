// Esta pantalla recibe el codigo que envia el backend despues de Google OAuth.
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API, mensajeError } from '../../src/config';
import { colors } from '../../components/ui/theme';

export default function ResultadoOAuth() {
  const router = useRouter();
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
        <Text style={estilos.titulo}>{tokenGuardado ? 'Bienvenido' : 'Verificando ingreso'}</Text>
        {!tokenGuardado && <ActivityIndicator color="#20d9f3" style={estilos.cargando} />}
        <Text style={estilos.mensaje}>{mensaje}</Text>
        {tokenGuardado && <Pressable style={estilos.boton} onPress={() => router.replace('/(tabs)')}><Text style={estilos.textoBoton}>Continuar al panel</Text></Pressable>}
        {!tokenGuardado && <Pressable onPress={() => router.replace('/')}><Text style={estilos.volver}>Volver al ingreso</Text></Pressable>}
      </View>
    </SafeAreaView>
  );
}

// Estilo de la confirmacion del proveedor.
const estilos = StyleSheet.create({
  pagina: { flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center', padding: 24 },
  tarjeta: { width: '100%', maxWidth: 480, padding: 28, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 16 },
  titulo: { color: colors.text, fontSize: 27, fontWeight: '800', letterSpacing: -0.5 },
  mensaje: { color: colors.mutedStrong, fontSize: 15, lineHeight: 22, marginTop: 14 },
  cargando: { marginTop: 18 },
  boton: { minHeight: 50, marginTop: 22, backgroundColor: colors.accent, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  textoBoton: { color: colors.background, fontWeight: '800' },
  volver: { color: colors.mutedStrong, marginTop: 20, textAlign: 'center' },
});
