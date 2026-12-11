// Modulo de redes sociales: lista, crea, edita y elimina redes.
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Modal, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CardRed from '../../components/redes/cardRed';
import BotonFlotante from '../../components/botonFlotante';
import ConfirmarAccion from '../../components/ui/confirmarAccion';
import { API, crearConfig, mensajeError } from '../config';
import { colors } from '../../components/ui/theme';

export default function RedesModule() {
  const [listaRedes, setListaRedes] = useState([]);
  const [nombre, setNombre] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [redEditando, setRedEditando] = useState(null);
  const [redEliminar, setRedEliminar] = useState(null);
  const [errorFormulario, setErrorFormulario] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState('');

  // Recarga el catalogo al volver a la pestaña.
  useFocusEffect(useCallback(() => { ListarRedes(); }, []));

  async function ListarRedes() {
    setCargando(true);
    try {
      const token = await AsyncStorage.getItem('@token');
      const respuesta = await axios.get(`${API.gestion}/api/redes-sociales`, crearConfig(token));
      setListaRedes(respuesta.data);
    } catch (error) { setMensaje(mensajeError(error)); }
    finally { setCargando(false); }
  }

  // Abre el formulario para crear o editar una red.
  function AbrirFormulario(red = null) {
    setRedEditando(red);
    setNombre(red ? red.nombre : '');
    setErrorFormulario('');
    setModalVisible(true);
  }

  // Guarda los cambios usando POST o PUT.
  async function GuardarRed() {
    if (!nombre.trim()) { setErrorFormulario('Escribe el nombre de la red social.'); return; }
    setGuardando(true); setErrorFormulario('');
    try {
      const token = await AsyncStorage.getItem('@token');
      if (redEditando) await axios.put(`${API.gestion}/api/redes-sociales/${redEditando.id}`, { nombre }, crearConfig(token));
      else await axios.post(`${API.gestion}/api/redes-sociales`, { nombre }, crearConfig(token));
      setModalVisible(false);
      await ListarRedes();
      setMensaje('Red social guardada.');
    } catch (error) { setErrorFormulario(mensajeError(error)); }
    finally { setGuardando(false); }
  }

  // El backend responde con conflicto si la red todavia tiene perfiles.
  async function EliminarRed() {
    try {
      const token = await AsyncStorage.getItem('@token');
      await axios.delete(`${API.gestion}/api/redes-sociales/${redEliminar.id}`, crearConfig(token));
      setRedEliminar(null); await ListarRedes();
      setMensaje('Red social eliminada.');
    } catch (error) {
      const detalle = mensajeError(error);
      const status = error?.response?.status;
      const errorServidor = (status === 400 || status === 409) && !/perfil/i.test(detalle)
        ? `${detalle} Verifica que la red no tenga perfiles asociados; elimínalos primero desde Perfiles sociales.`
        : detalle;
      setRedEliminar(null);
      await ListarRedes();
      setMensaje(errorServidor);
    }
  }

  const encabezadoLista = (
    <View>
      <View style={estilos.encabezado}><Text style={estilos.titulo}>Redes sociales</Text></View>
      <View style={estilos.filtro}><TextInput style={estilos.entradaFiltro} value={busqueda} onChangeText={setBusqueda} placeholder="Buscar red social por nombre" placeholderTextColor="#8ca3b9" /><Pressable style={estilos.botonLimpiar} onPress={() => setBusqueda('')}><Text style={estilos.textoLimpiar}>Limpiar</Text></Pressable></View>
      {!!mensaje && <Text style={estilos.mensaje}>{mensaje}</Text>}
    </View>
  );

  return (
    <SafeAreaView style={estilos.pagina}>
      <FlatList data={cargando ? [] : listaRedes.filter((red) => red.nombre.toLowerCase().includes(busqueda.toLowerCase().trim()))} ListHeaderComponent={encabezadoLista} keyExtractor={(item) => String(item.id)} contentContainerStyle={estilos.lista}
        ListEmptyComponent={<Text style={estilos.vacio}>{cargando ? 'Cargando redes...' : 'No hay redes sociales.'}</Text>}
        renderItem={({ item }) => <CardRed red={item} editar={AbrirFormulario} eliminar={() => setRedEliminar(item)} />} />
      <BotonFlotante abrirFormulario={() => AbrirFormulario()} />

      {/* Formulario simple para el nombre de la red. */}
      <Modal visible={modalVisible} animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <SafeAreaView style={estilos.modal}>
          <View style={estilos.encabezadoModal}><Text style={estilos.tituloModal}>{redEditando ? 'Editar red' : 'Nueva red'}</Text><Pressable onPress={() => setModalVisible(false)}><Text style={estilos.link}>Cerrar</Text></Pressable></View>
          <ScrollView contentContainerStyle={estilos.formulario}>
            <Text style={estilos.etiqueta}>Nombre de la red</Text>
            <TextInput style={estilos.entrada} value={nombre} onChangeText={setNombre} placeholder="Ejemplo: LinkedIn" />
            {!!errorFormulario && <Text style={estilos.error}>{errorFormulario}</Text>}
            <Pressable style={estilos.botonGuardar} disabled={guardando} onPress={GuardarRed}><Text style={estilos.textoBlanco}>{guardando ? 'Guardando...' : 'Guardar red'}</Text></Pressable>
          </ScrollView>
        </SafeAreaView>
      </Modal>
      <ConfirmarAccion visible={!!redEliminar} titulo="Eliminar red social" mensaje="Si tiene perfiles asociados, primero elimínalos desde Perfiles sociales. ¿Quieres continuar?" cancelar={() => setRedEliminar(null)} confirmar={EliminarRed} peligro />
    </SafeAreaView>
  );
}

// Estilos de la lista y del formulario.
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
  entrada: { height: 48, color: colors.text, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderStrong, borderRadius: 10, paddingHorizontal: 13 },
  botonGuardar: { height: 50, marginTop: 22, borderRadius: 10, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  textoBlanco: { color: colors.background, fontWeight: '800' },
  error: { color: colors.danger, backgroundColor: colors.dangerWash, padding: 12, borderRadius: 10, marginTop: 14, lineHeight: 20 },
});
