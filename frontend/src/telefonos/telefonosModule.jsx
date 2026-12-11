// Modulo de telefonos: filtra por persona y permite crear, editar y eliminar.
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Modal, Pressable, SafeAreaView, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CardTelefono from '../../components/telefonos/cardTelefono';
import BotonFlotante from '../../components/botonFlotante';
import ConfirmarAccion from '../../components/ui/confirmarAccion';
import SelectorBonito from '../../components/ui/selectorBonito';
import { API, crearConfig, mensajeError } from '../config';
import { colors } from '../../components/ui/theme';

export default function TelefonosModule() {
  const [listaTelefonos, setListaTelefonos] = useState([]);
  const [listaPersonas, setListaPersonas] = useState([]);
  const [personaFiltro, setPersonaFiltro] = useState('');
  const [telefono, setTelefono] = useState({ usuario_id: '', numero: '', tipo: 'Celular', activo: true });
  const [telefonoEditando, setTelefonoEditando] = useState(null);
  const [telefonoEliminar, setTelefonoEliminar] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [errorFormulario, setErrorFormulario] = useState('');

  useFocusEffect(useCallback(() => {
    ListarOpciones();
    ListarTelefonos();
  }, []));

  // Carga los telefonos y personas; en pantalla se filtra por el nombre elegido.
  async function ListarOpciones() {
    try {
      const token = await AsyncStorage.getItem('@token');
      const respuesta = await axios.get(`${API.gestion}/api/usuarios`, crearConfig(token));
      setListaPersonas(respuesta.data);
    } catch (error) { setMensaje(mensajeError(error)); }
  }
  async function ListarTelefonos() {
    setCargando(true);
    try {
      const token = await AsyncStorage.getItem('@token');
      const respuesta = await axios.get(`${API.gestion}/api/telefonos`, crearConfig(token));
      setListaTelefonos(respuesta.data);
      setMensaje('');
    } catch (error) { setMensaje(mensajeError(error)); }
    finally { setCargando(false); }
  }

  function AbrirFormulario(datos = null) {
    setTelefonoEditando(datos);
    const numeroLocal = datos ? String(datos.numero).replace(/^\+57/, '').replace(/^57(?=\d{7,10}$)/, '') : '';
    setTelefono(datos ? { usuario_id: String(datos.usuario_id), numero: numeroLocal, tipo: datos.tipo, activo: datos.activo } : { usuario_id: '', numero: '', tipo: 'Celular', activo: true });
    setErrorFormulario('');
    setModalVisible(true);
  }

  // Revisa los campos antes de enviar el telefono al backend.
  async function GuardarTelefono() {
    if (!telefono.usuario_id) { setErrorFormulario('Selecciona la persona a quien pertenece este telefono.'); return; }
    if (!/^\d{7,10}$/.test(telefono.numero.trim())) { setErrorFormulario('Escribe de 7 a 10 digitos, sin el prefijo +57.'); return; }
    setGuardando(true); setErrorFormulario('');
    try {
      const token = await AsyncStorage.getItem('@token');
      const datos = { ...telefono, numero: `+57${telefono.numero.trim()}`, usuario_id: Number(telefono.usuario_id) };
      if (telefonoEditando) await axios.put(`${API.gestion}/api/telefonos/${telefonoEditando.id}`, datos, crearConfig(token));
      else await axios.post(`${API.gestion}/api/telefonos`, datos, crearConfig(token));
      setModalVisible(false); await ListarTelefonos(); setMensaje('Telefono guardado correctamente.');
    } catch (error) { setErrorFormulario(mensajeError(error)); }
    finally { setGuardando(false); }
  }

  async function EliminarTelefono() {
    try {
      const token = await AsyncStorage.getItem('@token');
      await axios.delete(`${API.gestion}/api/telefonos/${telefonoEliminar.id}`, crearConfig(token));
      setTelefonoEliminar(null); await ListarTelefonos(); setMensaje('Telefono eliminado.');
    } catch (error) { setMensaje(mensajeError(error)); setTelefonoEliminar(null); }
  }

  const nombrePersona = (id) => { const p = listaPersonas.find((item) => String(item.id) === String(id)); return p ? `${p.nombres} ${p.apellidos}` : `Persona no disponible (#${id})`; };
  const opcionesPersonas = listaPersonas.map((persona) => ({ texto: `${persona.nombres} ${persona.apellidos}`, valor: String(persona.id) }));
  if (telefonoEditando && !opcionesPersonas.some((opcion) => opcion.valor === String(telefonoEditando.usuario_id))) {
    opcionesPersonas.push({ texto: `Persona no disponible (#${telefonoEditando.usuario_id})`, valor: String(telefonoEditando.usuario_id) });
  }
  const textoFiltro = personaFiltro.toLowerCase().trim();
  const telefonosVisibles = listaTelefonos.filter((item) => `${nombrePersona(item.usuario_id)} ${item.numero} ${item.tipo}`.toLowerCase().includes(textoFiltro));

  const encabezadoLista = (
    <View>
      <View style={estilos.encabezado}><Text style={estilos.titulo}>Teléfonos</Text></View>
      <View style={estilos.filtro}><TextInput style={estilos.entradaFiltro} value={personaFiltro} onChangeText={setPersonaFiltro} placeholder="Buscar por persona, número o tipo" placeholderTextColor="#8ca3b9" /><Pressable style={estilos.botonLimpiar} onPress={() => setPersonaFiltro('')}><Text style={estilos.textoLimpiar}>Limpiar</Text></Pressable></View>
      {!!mensaje && <Text style={estilos.mensaje}>{mensaje}</Text>}
    </View>
  );

  return (
    <SafeAreaView style={estilos.pagina}>
      <FlatList data={cargando ? [] : telefonosVisibles} ListHeaderComponent={encabezadoLista} keyExtractor={(item) => String(item.id)} contentContainerStyle={estilos.lista}
        ListEmptyComponent={<Text style={estilos.vacio}>{cargando ? 'Cargando teléfonos...' : 'No hay teléfonos para mostrar.'}</Text>}
        renderItem={({ item }) => <CardTelefono telefono={{ ...item, persona_nombre: nombrePersona(item.usuario_id) }} editar={AbrirFormulario} eliminar={() => setTelefonoEliminar(item)} />} />
      <BotonFlotante abrirFormulario={() => AbrirFormulario()} />
      <Modal visible={modalVisible} animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <SafeAreaView style={estilos.modal}>
          <View style={estilos.encabezadoModal}><Text style={estilos.tituloModal}>{telefonoEditando ? 'Editar telefono' : 'Nuevo telefono'}</Text><Pressable onPress={() => setModalVisible(false)}><Text style={estilos.link}>Cerrar</Text></Pressable></View>
          <ScrollView contentContainerStyle={estilos.formulario} keyboardShouldPersistTaps="handled">
            <Text style={estilos.etiqueta}>Persona</Text><SelectorBonito valor={telefono.usuario_id} cambiar={(valor) => setTelefono({ ...telefono, usuario_id: valor })} textoVacio="Selecciona una persona" opciones={opcionesPersonas} />
            <Text style={estilos.etiqueta}>Número (sin prefijo)</Text><View style={estilos.filaNumero}><View style={estilos.prefijo}><Text style={estilos.textoPrefijo}>CO  +57</Text></View><TextInput style={[estilos.entrada, estilos.entradaNumero]} value={telefono.numero} onChangeText={(valor) => setTelefono({ ...telefono, numero: valor.replace(/\D/g, '').slice(0, 10) })} keyboardType="phone-pad" placeholder="300 123 4567" placeholderTextColor="#8ca3b9" /></View>
            <Text style={estilos.etiqueta}>Tipo de telefono</Text><SelectorBonito valor={telefono.tipo} cambiar={(valor) => setTelefono({ ...telefono, tipo: valor })} opciones={[{ texto: 'Celular', valor: 'Celular' }, { texto: 'Fijo', valor: 'Fijo' }, { texto: 'Trabajo', valor: 'Trabajo' }, { texto: 'Otro', valor: 'Otro' }]} />
            <View style={estilos.filaSwitch}><Text style={estilos.etiqueta}>Telefono activo</Text><Switch value={telefono.activo} onValueChange={(valor) => setTelefono({ ...telefono, activo: valor })} /></View>
            {!!errorFormulario && <Text style={estilos.error}>{errorFormulario}</Text>}
            <Pressable style={[estilos.botonGuardar, guardando && { opacity: .6 }]} disabled={guardando} onPress={GuardarTelefono}><Text style={estilos.textoBlanco}>{guardando ? 'Guardando...' : 'Guardar telefono'}</Text></Pressable>
          </ScrollView>
        </SafeAreaView>
      </Modal>
      <ConfirmarAccion visible={!!telefonoEliminar} titulo="Eliminar telefono" mensaje="El telefono se quitara del registro. ¿Quieres continuar?" cancelar={() => setTelefonoEliminar(null)} confirmar={EliminarTelefono} peligro />
    </SafeAreaView>
  );
}

// Colores oscuros y cian para una apariencia de centro de control.
const estilos = StyleSheet.create({
  pagina: { flex: 1, backgroundColor: colors.background },
  encabezado: { marginHorizontal: 20, marginTop: 24, marginBottom: 12, paddingHorizontal: 2 },
  titulo: { fontSize: 32, fontWeight: '800', letterSpacing: -0.8, color: colors.text },
  filtro: { flexDirection: 'row', gap: 9, paddingHorizontal: 20, marginBottom: 12 },
  entradaFiltro: { flex: 1, height: 46, paddingHorizontal: 14, color: colors.text, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 10 },
  botonLimpiar: { minWidth: 70, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 12, backgroundColor: colors.raised, borderWidth: 1, borderColor: colors.border, borderRadius: 10 },
  textoLimpiar: { color: colors.accent, fontWeight: '700', fontSize: 12 },
  lista: { paddingHorizontal: 20, paddingBottom: 100 },
  vacio: { color: colors.muted, textAlign: 'center', padding: 24 },
  mensaje: { color: colors.mutedStrong, paddingHorizontal: 22, paddingBottom: 10 },
  modal: { flex: 1, backgroundColor: colors.background },
  encabezadoModal: { padding: 20, backgroundColor: colors.surface, flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 1, borderColor: colors.border },
  tituloModal: { color: colors.text, fontSize: 21, fontWeight: '800', letterSpacing: -0.3 },
  link: { color: colors.accent, fontWeight: '700' },
  formulario: { padding: 22 },
  etiqueta: { color: colors.mutedStrong, fontWeight: '700', fontSize: 13, marginTop: 14, marginBottom: 7 },
  entrada: { height: 48, color: colors.text, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderStrong, borderRadius: 10, paddingHorizontal: 13 },
  filaNumero: { flexDirection: 'row', gap: 9, alignItems: 'center' },
  prefijo: { height: 48, paddingHorizontal: 13, justifyContent: 'center', backgroundColor: colors.raised, borderWidth: 1, borderColor: colors.border, borderRadius: 10 },
  textoPrefijo: { color: colors.accent, fontWeight: '800' },
  entradaNumero: { flex: 1 },
  filaSwitch: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
  botonGuardar: { height: 50, marginTop: 22, borderRadius: 10, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  textoBlanco: { color: colors.background, fontWeight: '800' },
  error: { color: colors.danger, backgroundColor: colors.dangerWash, padding: 12, borderRadius: 10, marginTop: 14, lineHeight: 20 },
});
