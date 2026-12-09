// Modulo de redes sociales: lista, crea, edita y elimina redes.
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Modal, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CardRed from '../../components/redes/cardRed';
import BotonFlotante from '../../components/botonFlotante';
import ConfirmarAccion from '../../components/ui/confirmarAccion';
import { API, crearConfig, mensajeError } from '../config';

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

  // Consulta las redes sociales cuando se abre la pestaña.
  useEffect(() => { ListarRedes(); }, []);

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
    } catch (error) { setMensaje(mensajeError(error)); setRedEliminar(null); }
  }

  const encabezadoLista = (
    <View>
      <View style={estilos.encabezado}><Text style={estilos.titulo}>Redes sociales</Text><Text style={estilos.subtitulo}>Catálogo de redes disponibles</Text></View>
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
      <ConfirmarAccion visible={!!redEliminar} titulo="Eliminar red social" mensaje="Si esta red tiene perfiles asociados, el servidor no permitira borrarla. ¿Quieres intentarlo?" cancelar={() => setRedEliminar(null)} confirmar={EliminarRed} peligro />
    </SafeAreaView>
  );
}

// Estilos de la lista y del formulario.
const estilos = StyleSheet.create({
  pagina: { flex: 1, backgroundColor: '#071a30' }, encabezado: { marginHorizontal: 14, marginTop: 12, marginBottom: 8, padding: 16, backgroundColor: '#102943', borderBottomWidth: 3, borderBottomColor: '#20d9f3', borderRadius: 14, shadowColor: '#020a16', shadowOpacity: 0.25, shadowRadius: 8, elevation: 3 }, titulo: { color: '#f4f8fc', fontSize: 26, fontWeight: '700' }, subtitulo: { color: '#9fb4c9', marginTop: 3 }, filtro: { flexDirection: 'row', gap: 8, paddingHorizontal: 18, marginBottom: 10 }, entradaFiltro: { flex: 1, height: 42, paddingHorizontal: 12, color: '#f4f8fc', backgroundColor: '#102943', borderWidth: 1, borderColor: '#31516b', borderRadius: 8 }, botonLimpiar: { minWidth: 65, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 10, backgroundColor: '#173b57', borderRadius: 8 }, textoLimpiar: { color: '#20d9f3', fontWeight: '700', fontSize: 12 }, mensaje: { paddingHorizontal: 18, paddingBottom: 8, color: '#bceef5' }, lista: { paddingHorizontal: 18, paddingBottom: 90 }, vacio: { color: '#9fb4c9', textAlign: 'center', padding: 20 },
  modal: { flex: 1, backgroundColor: '#071a30' }, encabezadoModal: { padding: 18, backgroundColor: '#102943', flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 1, borderColor: '#244760' }, tituloModal: { color: '#f4f8fc', fontSize: 20, fontWeight: '700' }, link: { color: '#20d9f3', fontWeight: '600' }, formulario: { padding: 18 }, etiqueta: { color: '#c8d5e2', fontWeight: '600', marginTop: 12, marginBottom: 5 }, entrada: { height: 44, color: '#f4f8fc', backgroundColor: '#102943', borderWidth: 1, borderColor: '#31516b', borderRadius: 8, paddingHorizontal: 10 }, botonGuardar: { height: 48, marginTop: 20, borderRadius: 8, backgroundColor: '#087fa0', alignItems: 'center', justifyContent: 'center' }, textoBlanco: { color: 'white', fontWeight: '600' }, error: { color: '#ffd0d0', backgroundColor: '#552b36', padding: 11, borderRadius: 8, marginTop: 14, lineHeight: 20 },
});
