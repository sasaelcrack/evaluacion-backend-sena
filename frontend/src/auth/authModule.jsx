// Modulo de autenticacion: registro, codigo, ingreso y proveedores OAuth.
import { useCallback, useState } from 'react';
import { ActivityIndicator, Image, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Link, useFocusEffect, useRouter } from 'expo-router';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API, mensajeError } from '../config';
import { colors } from '../../components/ui/theme';

// Boton reutilizable en esta pantalla de autenticacion.
function Boton({ texto, accion, color = colors.accent, desactivado = false }) {
  return (
    <Pressable onPress={accion} disabled={desactivado} style={[estilos.boton, { backgroundColor: color }, desactivado && estilos.botonDesactivado]}>
      <Text style={estilos.textoBoton}>{texto}</Text>
    </Pressable>
  );
}

export default function AuthModule() {
  const router = useRouter();
  const [modo, setModo] = useState('ingreso');
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [codigo, setCodigo] = useState('');
  const [tokenGuardado, setTokenGuardado] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [cargando, setCargando] = useState(false);

  // Sincroniza la sesion al volver a esta ruta desde las pestañas.
  useFocusEffect(useCallback(() => {
    let activa = true;
    AsyncStorage.getItem('@token').then((token) => {
      if (!activa) return;
      setTokenGuardado(token || '');
      setCorreo('');
      setPassword('');
    }).catch(() => {
      if (activa) setMensaje('No se pudo comprobar la sesion guardada.');
    });
    return () => { activa = false; };
  }, []));

  // Crea la cuenta y pide al backend enviar el codigo al correo.
  async function RegistrarCuenta() {
    if (!nombre.trim() || !correo.trim() || password.length < 8) { setMensaje('Escribe tu nombre, un correo valido y una contrasena de al menos 8 caracteres.'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) { setMensaje('Revisa el formato del correo.'); return; }
    setCargando(true);
    setMensaje('');
    try {
      const respuesta = await axios.post(`${API.auth}/api/auth/registro`, { nombre, correo, password });
      setMensaje(respuesta.data.mensaje || 'Revisa el correo para verificar la cuenta.');
      setModo('verificar');
    } catch (error) { setMensaje(mensajeError(error)); }
    finally { setCargando(false); }
  }

  // Confirma el codigo de verificacion enviado por correo.
  async function VerificarCodigo() {
    if (!/^\d{6}$/.test(codigo)) { setMensaje('El codigo del correo debe tener 6 numeros.'); return; }
    setCargando(true);
    setMensaje('');
    try {
      const respuesta = await axios.post(`${API.auth}/api/auth/verificar`, { correo, codigo });
      setMensaje(respuesta.data.mensaje || 'Correo verificado. Ya puedes ingresar.');
      setModo('ingreso');
    } catch (error) { setMensaje(mensajeError(error)); }
    finally { setCargando(false); }
  }

  // Solicita un codigo nuevo si el anterior no llego o vencio.
  async function ReenviarCodigo() {
    setCargando(true);
    setMensaje('');
    try {
      const respuesta = await axios.post(`${API.auth}/api/auth/reenviar-verificacion`, { correo });
      setMensaje(respuesta.data.mensaje || 'Solicitud de reenvio procesada.');
    } catch (error) { setMensaje(mensajeError(error)); }
    finally { setCargando(false); }
  }

  // Inicia sesion con correo y guarda el JWT para las otras pantallas.
  async function IniciarSesion() {
    if (!correo.trim() || !password) { setMensaje('Escribe tu correo y contrasena.'); return; }
    setCargando(true);
    setMensaje('');
    try {
      const respuesta = await axios.post(`${API.auth}/api/auth/login`, { correo, password });
      await AsyncStorage.setItem('@token', respuesta.data.token);
      setTokenGuardado(respuesta.data.token);
      setCorreo('');
      setPassword('');
      setMensaje('Ingreso correcto. Entra al panel para continuar.');
    } catch (error) { setMensaje(mensajeError(error)); }
    finally { setCargando(false); }
  }

  async function CerrarSesionLocal() {
    try {
      await AsyncStorage.removeItem('@token');
      setTokenGuardado('');
      setCorreo('');
      setPassword('');
      setModo('ingreso');
      setMensaje('');
    } catch {
      setMensaje('No se pudo cerrar la sesion. Intenta de nuevo.');
    }
  }

  return (
    <SafeAreaView style={estilos.pagina}>
      <ScrollView contentContainerStyle={estilos.contenido} keyboardShouldPersistTaps="handled">
        <View style={estilos.cabecera}>
          <Image source={require('../../assets/logo-personal-sena.jpg')} style={estilos.logo} resizeMode="contain" />
        </View>

        {tokenGuardado ? (
          <View style={estilos.tarjeta}>
            <Text style={estilos.tituloTarjeta}>Tu sesion esta guardada</Text>
            <Pressable style={estilos.linkPanel} onPress={() => router.replace('/(tabs)')}><Text style={estilos.textoLinkPanel}>Entrar al panel</Text></Pressable>
            <Pressable onPress={CerrarSesionLocal}>
              <Text style={estilos.linkTexto}>Cerrar esta sesion</Text>
            </Pressable>
          </View>
        ) : (
          <View style={estilos.tarjeta}>
            <Text style={estilos.tituloTarjeta}>{modo === 'registro' ? 'Crear cuenta' : modo === 'verificar' ? 'Verificar correo' : 'Iniciar sesion'}</Text>

            {modo === 'registro' && <>
              <Text style={estilos.etiqueta}>Nombre</Text>
              <TextInput style={estilos.entrada} value={nombre} onChangeText={setNombre} placeholder="Tu nombre" placeholderTextColor={colors.muted} />
            </>}

            <Text style={estilos.etiqueta}>Correo</Text>
            <TextInput style={estilos.entrada} value={correo} onChangeText={setCorreo} keyboardType="email-address" autoCapitalize="none" autoComplete="off" importantForAutofill="no" textContentType="none" placeholder="correo@ejemplo.com" placeholderTextColor={colors.muted} />

            {modo !== 'verificar' && <>
              <Text style={estilos.etiqueta}>Contrasena</Text>
              <TextInput style={estilos.entrada} value={password} onChangeText={setPassword} secureTextEntry autoComplete="new-password" importantForAutofill="no" textContentType="none" placeholder="Tu contrasena" placeholderTextColor={colors.muted} />
            </>}

            {modo === 'verificar' && <>
              <Text style={estilos.etiqueta}>Codigo recibido por correo</Text>
              <TextInput style={estilos.entrada} value={codigo} onChangeText={(valor) => setCodigo(valor.replace(/\D/g, '').slice(0, 6))} keyboardType="number-pad" maxLength={6} placeholder="123456" placeholderTextColor={colors.muted} />
              <Boton texto={cargando ? 'Verificando...' : 'Verificar codigo'} accion={VerificarCodigo} desactivado={cargando} />
              <Boton texto="Reenviar codigo" accion={ReenviarCodigo} color="#52627c" desactivado={cargando} />
            </>}

            {modo === 'ingreso' && <>
              <Boton texto={cargando ? 'Ingresando...' : 'Iniciar sesion'} accion={IniciarSesion} desactivado={cargando} />
              <Pressable onPress={() => { setModo('registro'); setMensaje(''); }}><Text style={estilos.linkTexto}>Crear una cuenta</Text></Pressable>
              <View style={estilos.separador}><Text style={estilos.textoSeparador}>Tambien puedes ingresar con</Text></View>
              <Link href={`${API.auth}/api/auth/google`} target="_blank" asChild><Pressable style={estilos.botonProveedor}><Text style={estilos.textoProveedor}>Continuar con Google</Text></Pressable></Link>
            </>}

            {modo === 'registro' && <>
              <Boton texto={cargando ? 'Creando cuenta...' : 'Registrarme'} accion={RegistrarCuenta} desactivado={cargando} />
              <Pressable onPress={() => setModo('ingreso')}><Text style={estilos.linkTexto}>Volver al ingreso</Text></Pressable>
            </>}

            {!!mensaje && <Text style={estilos.mensaje}>{mensaje}</Text>}
            {cargando && <ActivityIndicator color="#2563eb" style={{ marginTop: 12 }} />}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

// Estilos en numeros de React Native para que funcionen en web y celular.
const estilos = StyleSheet.create({
  pagina: { flex: 1, backgroundColor: colors.background },
  contenido: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 18 },
  cabecera: { alignItems: 'center', marginBottom: 6 },
  logo: { width: 120, height: 120, alignSelf: 'center', borderRadius: 16 },
  tarjeta: { width: '100%', maxWidth: 440, backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1, borderColor: colors.border, padding: 21, shadowColor: colors.shadow, shadowOpacity: 0.28, shadowRadius: 22, elevation: 8 },
  tituloTarjeta: { color: colors.text, fontSize: 24, fontWeight: '700', letterSpacing: -0.5, marginBottom: 13 },
  etiqueta: { color: colors.mutedStrong, fontSize: 13, fontWeight: '700', marginTop: 12, marginBottom: 7 },
  entrada: { height: 49, borderWidth: 1, borderColor: colors.borderStrong, borderRadius: 10, paddingHorizontal: 14, color: colors.text, backgroundColor: colors.inset },
  boton: { minHeight: 48, borderRadius: 10, marginTop: 14, paddingHorizontal: 16, justifyContent: 'center', alignItems: 'center' },
  botonDesactivado: { opacity: 0.55 },
  textoBoton: { color: colors.background, fontWeight: '800', fontSize: 14, letterSpacing: 0.2 },
  linkPanel: { backgroundColor: colors.accent, padding: 14, borderRadius: 10, marginTop: 8, alignItems: 'center' },
  textoLinkPanel: { color: colors.background, fontWeight: '800' },
  linkTexto: { color: colors.accent, fontWeight: '700', textAlign: 'center', padding: 12 },
  separador: { borderTopWidth: 1, borderColor: colors.border, marginTop: 18, paddingTop: 14, alignItems: 'center' },
  textoSeparador: { color: colors.muted, fontSize: 12 },
  botonProveedor: { borderWidth: 1, borderColor: colors.borderStrong, backgroundColor: colors.raised, padding: 13, borderRadius: 10, marginTop: 9, alignItems: 'center' },
  textoProveedor: { color: colors.text, fontWeight: '700' },
  mensaje: { color: colors.text, backgroundColor: colors.accentWash, borderRadius: 10, padding: 12, marginTop: 14, lineHeight: 20 },
});
