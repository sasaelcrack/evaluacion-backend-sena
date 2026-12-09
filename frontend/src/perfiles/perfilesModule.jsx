// Modulo de perfiles sociales: lista general, filtro por persona y CRUD.
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Modal, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CardPerfil from '../../components/perfiles/cardPerfil';
import BotonFlotante from '../../components/botonFlotante';
import ConfirmarAccion from '../../components/ui/confirmarAccion';
import SelectorBonito from '../../components/ui/selectorBonito';
import { API, crearConfig, mensajeError } from '../config';

export default function PerfilesModule() {
  const [listaPerfiles, setListaPerfiles] = useState([]);
  const [listaPersonas, setListaPersonas] = useState([]);
  const [listaRedes, setListaRedes] = useState([]);
  const [perfil, setPerfil] = useState({ usuario_id: '', red_social_id: '', url_perfil: '' });
  const [perfilEditando, setPerfilEditando] = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const [perfilEliminar, setPerfilEliminar] = useState(null);
  const [errorFormulario, setErrorFormulario] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState('');

  // Al abrir, carga perfiles y opciones para los selectores.
  useEffect(() => { ListarPerfiles(); ListarOpciones(); }, []);

  async function ListarPerfiles() {
    setCargando(true);
    try {
      const token = await AsyncStorage.getItem('@token');
      const respuesta = await axios.get(`${API.gestion}/api/perfiles-sociales`, crearConfig(token));
      setListaPerfiles(respuesta.data);
      setMensaje('');
    } catch (error) { setMensaje(mensajeError(error)); }
    finally { setCargando(false); }
  }

  // Carga personas y redes para que el usuario escoja sus IDs en un Picker.
  async function ListarOpciones() {
    try {
      const token = await AsyncStorage.getItem('@token');
      const config = crearConfig(token);
      const respuestaPersonas = await axios.get(`${API.gestion}/api/usuarios`, config);
      const respuestaRedes = await axios.get(`${API.gestion}/api/redes-sociales`, config);
      setListaPersonas(respuestaPersonas.data);
      setListaRedes(respuestaRedes.data);
    } catch (error) { setMensaje(mensajeError(error)); }
  }

  // Abre el formulario y deja seleccionados los IDs actuales al editar.
  function AbrirFormulario(datos = null) {
    setPerfilEditando(datos);
    setPerfil(datos ? { usuario_id: String(datos.usuario_id), red_social_id: String(datos.red_social_id), url_perfil: datos.url_perfil } : { usuario_id: '', red_social_id: '', url_perfil: '' });
    setErrorFormulario(''); setModalVisible(true);
  }

  // Crea o actualiza un perfil de una persona en una red.
  async function GuardarPerfil() {
    if (!perfil.usuario_id || !perfil.red_social_id) { setErrorFormulario('Selecciona una persona y una red social.'); return; }
    if (!/^https?:\/\/.+\..+/.test(perfil.url_perfil.trim())) { setErrorFormulario('Escribe una URL completa que empiece por https://'); return; }
    setGuardando(true); setErrorFormulario('');
    try {
      const token = await AsyncStorage.getItem('@token');
      const datos = { usuario_id: Number(perfil.usuario_id), red_social_id: Number(perfil.red_social_id), url_perfil: perfil.url_perfil };
      if (perfilEditando) {
        await axios.put(`${API.gestion}/api/perfiles-sociales/${perfilEditando.red_social_id}/${perfilEditando.usuario_id}`, { url_perfil: datos.url_perfil }, crearConfig(token));
      } else await axios.post(`${API.gestion}/api/perfiles-sociales`, datos, crearConfig(token));
      setModalVisible(false);
      await ListarPerfiles();
      setMensaje('Perfil social guardado.');
    } catch (error) { setErrorFormulario(mensajeError(error)); }
    finally { setGuardando(false); }
  }

  // El perfil se identifica con los IDs de persona y red social.
  async function EliminarPerfil() {
    try {
      const token = await AsyncStorage.getItem('@token');
      await axios.delete(`${API.gestion}/api/perfiles-sociales/${perfilEliminar.red_social_id}/${perfilEliminar.usuario_id}`, crearConfig(token));
      setPerfilEliminar(null); await ListarPerfiles();
      setMensaje('Perfil social eliminado.');
    } catch (error) { setMensaje(mensajeError(error)); setPerfilEliminar(null); }
  }

  const nombrePersona = (id) => { const p = listaPersonas.find((item) => String(item.id) === String(id)); return p ? `${p.nombres} ${p.apellidos}` : 'Persona'; };
  const nombreRed = (id) => listaRedes.find((red) => String(red.id) === String(id))?.nombre || '';
  const consulta = busqueda.toLowerCase().trim();
  const perfilesVisibles = listaPerfiles.filter((item) => `${nombrePersona(item.usuario_id)} ${item.red || nombreRed(item.red_social_id)} ${item.url_perfil}`.toLowerCase().includes(consulta));

  const encabezadoLista = (
    <View>
      <View style={estilos.encabezado}><Text style={estilos.titulo}>Perfiles sociales</Text><Text style={estilos.subtitulo}>Enlaces de cada persona en sus redes</Text></View>
      <View style={estilos.filtro}><TextInput style={estilos.entradaFiltro} value={busqueda} onChangeText={setBusqueda} placeholder="Buscar por persona o red social" placeholderTextColor="#8ca3b9" /><Pressable style={estilos.botonLimpiar} onPress={() => setBusqueda('')}><Text style={estilos.textoLimpiar}>Limpiar</Text></Pressable></View>
      {!!mensaje && <Text style={estilos.mensaje}>{mensaje}</Text>}
    </View>
  );

  return (
    <SafeAreaView style={estilos.pagina}>
      <FlatList data={cargando ? [] : perfilesVisibles.map((item) => ({ ...item, red: item.red || nombreRed(item.red_social_id), persona_nombre: nombrePersona(item.usuario_id) }))} ListHeaderComponent={encabezadoLista} keyExtractor={(item, indice) => `${item.red_social_id}-${item.usuario_id}-${indice}`} contentContainerStyle={estilos.lista}
        ListEmptyComponent={<Text style={estilos.vacio}>{cargando ? 'Cargando perfiles...' : 'No hay perfiles para mostrar.'}</Text>}
        renderItem={({ item }) => <CardPerfil perfil={item} editar={AbrirFormulario} eliminar={() => setPerfilEliminar(item)} />} />
      <BotonFlotante abrirFormulario={() => AbrirFormulario()} />

      {/* Los Picker usan IDs que ya existen en las listas del backend. */}
      <Modal visible={modalVisible} animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <SafeAreaView style={estilos.modal}>
          <View style={estilos.encabezadoModal}><Text style={estilos.tituloModal}>{perfilEditando ? 'Editar perfil' : 'Nuevo perfil'}</Text><Pressable onPress={() => setModalVisible(false)}><Text style={estilos.link}>Cerrar</Text></Pressable></View>
          <ScrollView contentContainerStyle={estilos.formulario}>
            {perfilEditando ? <>
              <Text style={estilos.etiqueta}>Persona</Text>
              <Text style={estilos.datoFijo}>{listaPersonas.find((persona) => String(persona.id) === perfil.usuario_id)?.nombres || `ID ${perfil.usuario_id}`}</Text>
              <Text style={estilos.etiqueta}>Red social</Text>
              <Text style={estilos.datoFijo}>{listaRedes.find((red) => String(red.id) === perfil.red_social_id)?.nombre || `ID ${perfil.red_social_id}`}</Text>
            </> : <>
              <Text style={estilos.etiqueta}>Persona</Text>
              <SelectorBonito valor={perfil.usuario_id} cambiar={(valor) => setPerfil({ ...perfil, usuario_id: valor })} textoVacio="Selecciona una persona" opciones={listaPersonas.map((persona) => ({ texto: `${persona.nombres} ${persona.apellidos}`, valor: String(persona.id) }))} />
              <Text style={estilos.etiqueta}>Red social</Text>
              <SelectorBonito valor={perfil.red_social_id} cambiar={(valor) => setPerfil({ ...perfil, red_social_id: valor })} textoVacio="Selecciona una red" opciones={listaRedes.map((red) => ({ texto: red.nombre, valor: String(red.id) }))} />
            </>}
            <Text style={estilos.etiqueta}>URL del perfil</Text>
            <TextInput style={estilos.entrada} value={perfil.url_perfil} onChangeText={(valor) => setPerfil({ ...perfil, url_perfil: valor })} placeholder="https://..." autoCapitalize="none" />
            {!!errorFormulario && <Text style={estilos.error}>{errorFormulario}</Text>}
            <Pressable style={estilos.botonGuardar} disabled={guardando} onPress={GuardarPerfil}><Text style={estilos.textoBlanco}>{guardando ? 'Guardando...' : 'Guardar perfil'}</Text></Pressable>
          </ScrollView>
        </SafeAreaView>
      </Modal>
      <ConfirmarAccion visible={!!perfilEliminar} titulo="Eliminar perfil social" mensaje="Se quitara el enlace social registrado. ¿Quieres continuar?" cancelar={() => setPerfilEliminar(null)} confirmar={EliminarPerfil} peligro />
    </SafeAreaView>
  );
}

// Estilos de la lista, los selectores y el formulario.
const estilos = StyleSheet.create({
  pagina: { flex: 1, backgroundColor: '#071a30' }, encabezado: { marginHorizontal: 14, marginTop: 12, marginBottom: 8, padding: 16, backgroundColor: '#102943', borderBottomWidth: 3, borderBottomColor: '#20d9f3', borderRadius: 14, shadowColor: '#020a16', shadowOpacity: 0.25, shadowRadius: 8, elevation: 3 }, titulo: { color: '#f4f8fc', fontSize: 26, fontWeight: '700' }, subtitulo: { color: '#9fb4c9', marginTop: 3 },
  filtro: { flexDirection: 'row', gap: 8, paddingHorizontal: 18, marginBottom: 10 }, entradaFiltro: { flex: 1, height: 42, paddingHorizontal: 12, color: '#f4f8fc', backgroundColor: '#102943', borderWidth: 1, borderColor: '#31516b', borderRadius: 8 }, botonLimpiar: { minWidth: 65, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 10, backgroundColor: '#173b57', borderRadius: 8 }, textoLimpiar: { color: '#20d9f3', fontWeight: '700', fontSize: 12 },
  mensaje: { paddingHorizontal: 18, paddingBottom: 8, color: '#bceef5' }, lista: { paddingHorizontal: 18, paddingBottom: 90 }, vacio: { color: '#9fb4c9', textAlign: 'center', padding: 20 },
  modal: { flex: 1, backgroundColor: '#071a30' }, encabezadoModal: { padding: 18, backgroundColor: '#102943', flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 1, borderColor: '#244760' }, tituloModal: { color: '#f4f8fc', fontSize: 20, fontWeight: '700' }, link: { color: '#20d9f3', fontWeight: '600' }, formulario: { padding: 18 },
  etiqueta: { color: '#c8d5e2', fontWeight: '600', marginTop: 12, marginBottom: 5 }, datoFijo: { padding: 12, backgroundColor: '#173b57', borderRadius: 7, color: '#c8d5e2' }, entrada: { height: 44, color: '#f4f8fc', paddingHorizontal: 10, backgroundColor: '#102943', borderWidth: 1, borderColor: '#31516b', borderRadius: 8 }, botonGuardar: { height: 48, marginTop: 20, borderRadius: 8, backgroundColor: '#087fa0', alignItems: 'center', justifyContent: 'center' }, error: { color: '#ffd0d0', backgroundColor: '#552b36', padding: 11, borderRadius: 8, marginTop: 14, lineHeight: 20 },
});
