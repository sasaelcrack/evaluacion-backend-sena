// Modulo de telefonos: filtra por persona y permite crear, editar y eliminar.
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Modal, Pressable, SafeAreaView, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CardTelefono from '../../components/telefonos/cardTelefono';
import BotonFlotante from '../../components/botonFlotante';
import ConfirmarAccion from '../../components/ui/confirmarAccion';
import SelectorBonito from '../../components/ui/selectorBonito';
import { API, crearConfig, mensajeError } from '../config';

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

  useEffect(() => { ListarOpciones(); ListarTelefonos(); }, []);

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

  const nombrePersona = (id) => { const p = listaPersonas.find((item) => String(item.id) === String(id)); return p ? `${p.nombres} ${p.apellidos}` : 'Persona'; };
  const textoFiltro = personaFiltro.toLowerCase().trim();
  const telefonosVisibles = listaTelefonos.filter((item) => `${nombrePersona(item.usuario_id)} ${item.numero} ${item.tipo}`.toLowerCase().includes(textoFiltro));

  const encabezadoLista = (
    <View>
      <View style={estilos.encabezado}><Text style={estilos.titulo}>Teléfonos</Text><Text style={estilos.subtitulo}>Números asociados a cada persona</Text></View>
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
            <Text style={estilos.etiqueta}>Persona</Text><SelectorBonito valor={telefono.usuario_id} cambiar={(valor) => setTelefono({ ...telefono, usuario_id: valor })} textoVacio="Selecciona una persona" opciones={listaPersonas.map((p) => ({ texto: `${p.nombres} ${p.apellidos}`, valor: String(p.id) }))} />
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
  pagina: { flex: 1, backgroundColor: '#071a30' }, encabezado: { marginHorizontal: 14, marginTop: 12, marginBottom: 8, padding: 16, backgroundColor: '#102943', borderBottomWidth: 3, borderBottomColor: '#20d9f3', borderRadius: 14, shadowColor: '#020a16', shadowOpacity: 0.25, shadowRadius: 8, elevation: 3 }, titulo: { fontSize: 26, fontWeight: '700', color: '#f4f8fc' }, subtitulo: { color: '#9fb4c9', marginTop: 3 },
  filtro: { flexDirection: 'row', gap: 8, paddingHorizontal: 18, marginBottom: 10 }, entradaFiltro: { flex: 1, height: 42, paddingHorizontal: 12, color: '#f4f8fc', backgroundColor: '#102943', borderWidth: 1, borderColor: '#31516b', borderRadius: 8 }, botonLimpiar: { minWidth: 65, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 10, backgroundColor: '#173b57', borderRadius: 8 }, textoLimpiar: { color: '#20d9f3', fontWeight: '700', fontSize: 12 }, lista: { paddingHorizontal: 18, paddingBottom: 95 }, vacio: { color: '#9fb4c9', textAlign: 'center', padding: 20 }, mensaje: { color: '#bceef5', paddingHorizontal: 18, paddingBottom: 8 },
  modal: { flex: 1, backgroundColor: '#071a30' }, encabezadoModal: { padding: 18, backgroundColor: '#102943', flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 1, borderColor: '#244760' }, tituloModal: { color: '#f4f8fc', fontSize: 20, fontWeight: '700' }, link: { color: '#20d9f3', fontWeight: '600' }, formulario: { padding: 18 }, etiqueta: { color: '#c8d5e2', fontWeight: '600', marginTop: 12, marginBottom: 5 }, entrada: { height: 46, color: '#f4f8fc', backgroundColor: '#102943', borderWidth: 1, borderColor: '#31516b', borderRadius: 8, paddingHorizontal: 12 }, filaNumero: { flexDirection: 'row', gap: 8, alignItems: 'center' }, prefijo: { height: 46, paddingHorizontal: 13, justifyContent: 'center', backgroundColor: '#173b57', borderWidth: 1, borderColor: '#31516b', borderRadius: 8 }, textoPrefijo: { color: '#20d9f3', fontWeight: '700' }, entradaNumero: { flex: 1 }, filaSwitch: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }, botonGuardar: { height: 48, marginTop: 20, borderRadius: 8, backgroundColor: '#087fa0', alignItems: 'center', justifyContent: 'center' }, textoBlanco: { color: 'white', fontWeight: '700' }, error: { color: '#ffd0d0', backgroundColor: '#552b36', padding: 11, borderRadius: 8, marginTop: 14, lineHeight: 20 },
});
