// Modulo de autenticacion: registro, codigo, ingreso y proveedores OAuth.
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Link } from 'expo-router';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API, mensajeError } from '../config';

// Boton reutilizable en esta pantalla de autenticacion.
function Boton({ texto, accion, color = '#2563eb', desactivado = false }) {
  return (
    <Pressable onPress={accion} disabled={desactivado} style={[estilos.boton, { backgroundColor: color }, desactivado && estilos.botonDesactivado]}>
      <Text style={estilos.textoBoton}>{texto}</Text>
    </Pressable>
  );
}

export default function AuthModule() {
  const [modo, setModo] = useState('ingreso');
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [codigo, setCodigo] = useState('');
  const [tokenGuardado, setTokenGuardado] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [cargando, setCargando] = useState(false);

  // Si ya habia una sesion guardada, se ofrece entrar al panel.
  useEffect(() => {
    async function LeerSesion() {
      const token = await AsyncStorage.getItem('@token');
      if (token) setTokenGuardado(token);
    }
    LeerSesion();
  }, []);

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
      setMensaje('Ingreso correcto. Entra al panel para continuar.');
    } catch (error) { setMensaje(mensajeError(error)); }
    finally { setCargando(false); }
  }

  return (
    <SafeAreaView style={estilos.pagina}>
      <ScrollView contentContainerStyle={estilos.contenido} keyboardShouldPersistTaps="handled">
        <View style={estilos.cabecera}>
          <Image source={require('../../assets/logo-personal-sena.jpg')} style={estilos.logo} resizeMode="contain" />
          <Text style={estilos.subtitulo}>GESTION DE PERSONAL · ACCESO SEGURO</Text>
        </View>

        {tokenGuardado ? (
          <View style={estilos.tarjeta}>
            <Text style={estilos.tituloTarjeta}>Tu sesion esta guardada</Text>
            <Link href="/(tabs)" asChild><Pressable style={estilos.linkPanel}><Text style={estilos.textoLinkPanel}>Entrar al panel</Text></Pressable></Link>
            <Pressable onPress={async () => { await AsyncStorage.removeItem('@token'); setTokenGuardado(''); }}>
              <Text style={estilos.linkTexto}>Cerrar esta sesion</Text>
            </Pressable>
          </View>
        ) : (
          <View style={estilos.tarjeta}>
            <Text style={estilos.tituloTarjeta}>{modo === 'registro' ? 'Crear cuenta' : modo === 'verificar' ? 'Verificar correo' : 'Iniciar sesion'}</Text>

            {modo === 'registro' && <>
              <Text style={estilos.etiqueta}>Nombre</Text>
              <TextInput style={estilos.entrada} value={nombre} onChangeText={setNombre} placeholder="Tu nombre" />
            </>}

            <Text style={estilos.etiqueta}>Correo</Text>
            <TextInput style={estilos.entrada} value={correo} onChangeText={setCorreo} keyboardType="email-address" autoCapitalize="none" autoComplete="email" placeholder="correo@ejemplo.com" />

            {modo !== 'verificar' && <>
              <Text style={estilos.etiqueta}>Contrasena</Text>
              <TextInput style={estilos.entrada} value={password} onChangeText={setPassword} secureTextEntry placeholder="Tu contrasena" />
            </>}

            {modo === 'verificar' && <>
              <Text style={estilos.etiqueta}>Codigo recibido por correo</Text>
              <TextInput style={estilos.entrada} value={codigo} onChangeText={(valor) => setCodigo(valor.replace(/\D/g, '').slice(0, 6))} keyboardType="number-pad" maxLength={6} placeholder="123456" />
              <Boton texto={cargando ? 'Verificando...' : 'Verificar codigo'} accion={VerificarCodigo} desactivado={cargando} />
              <Boton texto="Reenviar codigo" accion={ReenviarCodigo} color="#52627c" desactivado={cargando} />
            </>}

            {modo === 'ingreso' && <>
              <Boton texto={cargando ? 'Ingresando...' : 'Iniciar sesion'} accion={IniciarSesion} desactivado={cargando} />
              <Pressable onPress={() => { setModo('registro'); setMensaje(''); }}><Text style={estilos.linkTexto}>Crear una cuenta</Text></Pressable>
              <View style={estilos.separador}><Text style={estilos.textoSeparador}>Tambien puedes ingresar con</Text></View>
              <Link href={`${API.auth}/api/auth/google`} target="_blank" asChild><Pressable style={estilos.botonProveedor}><Text style={estilos.textoProveedor}>Continuar con Google</Text></Pressable></Link>
              <Link href={`${API.auth}/api/auth/facebook`} target="_blank" asChild><Pressable style={estilos.botonProveedor}><Text style={estilos.textoProveedor}>Continuar con Facebook</Text></Pressable></Link>
              <Text style={estilos.textoAyuda}>Al terminar, volveras aqui automaticamente. No tienes que copiar codigos.</Text>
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
  pagina: { flex: 1, backgroundColor: '#071a30' },
  contenido: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
  cabecera: { alignItems: 'center', marginBottom: 20 },
  logo: { width: 250, height: 250, alignSelf: 'center' },
  subtitulo: { color: '#9fb4c9', fontSize: 11, fontWeight: '700', letterSpacing: 1.4, marginTop: -8 },
  tarjeta: { width: '100%', maxWidth: 460, backgroundColor: '#102943', borderRadius: 18, borderWidth: 1, borderColor: '#24516d', padding: 24, shadowColor: '#020a16', shadowOpacity: 0.32, shadowRadius: 18, elevation: 6 },
  tituloTarjeta: { color: 'white', fontSize: 20, fontWeight: '700', marginBottom: 12 },
  etiqueta: { color: '#c8d5e2', fontSize: 14, fontWeight: '600', marginTop: 10, marginBottom: 5 },
  entrada: { height: 46, borderWidth: 1, borderColor: '#31516b', borderRadius: 8, paddingHorizontal: 12, color: '#f4f8fc', backgroundColor: '#0a2036' },
  boton: { minHeight: 46, borderRadius: 8, marginTop: 12, paddingHorizontal: 14, justifyContent: 'center', alignItems: 'center' },
  botonDesactivado: { opacity: 0.55 },
  textoBoton: { color: 'white', fontWeight: '700', fontSize: 14 },
  linkPanel: { backgroundColor: '#20d9f3', padding: 13, borderRadius: 8, marginTop: 8, alignItems: 'center' },
  textoLinkPanel: { color: '#071a30', fontWeight: '700' },
  linkTexto: { color: '#20d9f3', fontWeight: '600', textAlign: 'center', padding: 12 },
  separador: { borderTopWidth: 1, borderColor: '#31516b', marginTop: 17, paddingTop: 12, alignItems: 'center' },
  textoSeparador: { color: '#9fb4c9', fontSize: 12 },
  botonProveedor: { borderWidth: 1, borderColor: '#3e6885', backgroundColor: '#14334e', padding: 12, borderRadius: 8, marginTop: 8, alignItems: 'center' },
  textoProveedor: { color: '#f1f6fb', fontWeight: '600' },
  textoAyuda: { color: '#9fb4c9', fontSize: 12, lineHeight: 18, marginTop: 12 },
  mensaje: { color: '#dff8fc', backgroundColor: '#123c52', borderRadius: 8, padding: 10, marginTop: 12, lineHeight: 20 },
});
