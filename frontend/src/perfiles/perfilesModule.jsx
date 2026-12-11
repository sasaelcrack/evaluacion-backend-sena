// Modulo de perfiles sociales: lista general, filtro por persona y CRUD.
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Modal, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CardPerfil from '../../components/perfiles/cardPerfil';
import BotonFlotante from '../../components/botonFlotante';
import ConfirmarAccion from '../../components/ui/confirmarAccion';
import SelectorBonito from '../../components/ui/selectorBonito';
import { API, crearConfig, mensajeError } from '../config';
import { colors } from '../../components/ui/theme';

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

  // Recarga perfiles y opciones cada vez que se vuelve a la pestaña.
  useFocusEffect(useCallback(() => {
    ListarPerfiles();
    ListarOpciones();
  }, []));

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

  // Carga personas y redes para mostrarlas por nombre en los selectores.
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
        const cambioAsociacion = String(perfil.usuario_id) !== String(perfilEditando.usuario_id)
          || String(perfil.red_social_id) !== String(perfilEditando.red_social_id);
        if (cambioAsociacion) {
          await axios.post(`${API.gestion}/api/perfiles-sociales`, datos, crearConfig(token));
          try {
            await axios.delete(`${API.gestion}/api/perfiles-sociales/${perfilEditando.red_social_id}/${perfilEditando.usuario_id}`, crearConfig(token));
          } catch (errorEliminarAnterior) {
            try {
              await axios.delete(`${API.gestion}/api/perfiles-sociales/${datos.red_social_id}/${datos.usuario_id}`, crearConfig(token));
            } catch (errorRevertirNuevo) {
              setErrorFormulario('Se creó el nuevo perfil, pero no se pudo quitar el anterior ni revertir el cambio. Revisa la lista de perfiles antes de volver a guardar.');
              return;
            }
            throw errorEliminarAnterior;
          }
        } else {
          await axios.put(`${API.gestion}/api/perfiles-sociales/${perfilEditando.red_social_id}/${perfilEditando.usuario_id}`, { url_perfil: datos.url_perfil }, crearConfig(token));
        }
      } else await axios.post(`${API.gestion}/api/perfiles-sociales`, datos, crearConfig(token));
      setModalVisible(false);
      await Promise.all([ListarPerfiles(), ListarOpciones()]);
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

  const nombrePersona = (id) => { const p = listaPersonas.find((item) => String(item.id) === String(id)); return p ? `${p.nombres} ${p.apellidos}` : `Persona no disponible (#${id})`; };
  const nombreRed = (id) => listaRedes.find((red) => String(red.id) === String(id))?.nombre || '';
  const opcionesPersonas = listaPersonas.map((persona) => ({ texto: `${persona.nombres} ${persona.apellidos}`, valor: String(persona.id) }));
  const opcionesRedes = listaRedes.map((red) => ({ texto: red.nombre, valor: String(red.id) }));
  if (perfilEditando && !opcionesPersonas.some((opcion) => opcion.valor === String(perfilEditando.usuario_id))) {
    opcionesPersonas.push({ texto: `Persona no disponible (#${perfilEditando.usuario_id})`, valor: String(perfilEditando.usuario_id) });
  }
  if (perfilEditando && !opcionesRedes.some((opcion) => opcion.valor === String(perfilEditando.red_social_id))) {
    opcionesRedes.push({ texto: `Red no disponible (#${perfilEditando.red_social_id})`, valor: String(perfilEditando.red_social_id) });
  }
  const consulta = busqueda.toLowerCase().trim();
  const perfilesVisibles = listaPerfiles.filter((item) => `${nombrePersona(item.usuario_id)} ${item.red || nombreRed(item.red_social_id)} ${item.url_perfil}`.toLowerCase().includes(consulta));

  const encabezadoLista = (
    <View>
      <View style={estilos.encabezado}><Text style={estilos.titulo}>Perfiles sociales</Text></View>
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
            <Text style={estilos.etiqueta}>Persona</Text>
            <SelectorBonito valor={perfil.usuario_id} cambiar={(valor) => setPerfil({ ...perfil, usuario_id: valor })} textoVacio="Selecciona una persona" opciones={opcionesPersonas} />
            <Text style={estilos.etiqueta}>Red social</Text>
            <SelectorBonito valor={perfil.red_social_id} cambiar={(valor) => setPerfil({ ...perfil, red_social_id: valor })} textoVacio="Selecciona una red" opciones={opcionesRedes} />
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
  pagina: { flex: 1, backgroundColor: colors.background },
  encabezado: { marginHorizontal: 20, marginTop: 24, marginBottom: 12, paddingHorizontal: 2 },
  titulo: { color: colors.text, fontSize: 32, fontWeight: '800', letterSpacing: -0.8 },
  filtro: { flexDirection: 'row', gap: 9, paddingHorizontal: 20, marginBottom: 12 },
  entradaFiltro: { flex: 1, height: 46, paddingHorizontal: 14, color: colors.text, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 10 },
  botonLimpiar: { minWidth: 70, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 12, backgroundColor: colors.raised, borderWidth: 1, borderColor: colors.border, borderRadius: 10 },
  textoLimpiar: { color: colors.accent, fontWeight: '700', fontSize: 12 },
  mensaje: { paddingHorizontal: 22, paddingBottom: 10, color: colors.mutedStrong },
  lista: { paddingHorizontal: 20, paddingBottom: 100 },
  vacio: { color: colors.muted, textAlign: 'center', padding: 24 },
  modal: { flex: 1, backgroundColor: colors.background },
  encabezadoModal: { padding: 20, backgroundColor: colors.surface, flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 1, borderColor: colors.border },
  tituloModal: { color: colors.text, fontSize: 21, fontWeight: '800', letterSpacing: -0.3 },
  link: { color: colors.accent, fontWeight: '700' },
  formulario: { padding: 22 },
  etiqueta: { color: colors.mutedStrong, fontWeight: '700', fontSize: 13, marginTop: 14, marginBottom: 7 },
  datoFijo: { padding: 13, backgroundColor: colors.raised, borderWidth: 1, borderColor: colors.border, borderRadius: 9, color: colors.mutedStrong },
  entrada: { height: 48, color: colors.text, paddingHorizontal: 13, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderStrong, borderRadius: 10 },
  botonGuardar: { height: 50, marginTop: 22, borderRadius: 10, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  error: { color: colors.danger, backgroundColor: colors.dangerWash, padding: 12, borderRadius: 10, marginTop: 14, lineHeight: 20 },
});
