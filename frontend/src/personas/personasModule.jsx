// Modulo de personas: lista, detalle, crear, editar y desactivar.
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Modal, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CardPersona from '../../components/personas/cardPersona';
import BotonFlotante from '../../components/botonFlotante';
import ConfirmarAccion from '../../components/ui/confirmarAccion';
import { API, crearConfig, mensajeError } from '../config';
import { colors } from '../../components/ui/theme';

export default function PersonasModule() {
  const [listaPersonas, setListaPersonas] = useState([]);
  const [persona, setPersona] = useState({ nombres: '', apellidos: '', fecha_nacimiento: '', ciudad: '' });
  const [personaEditando, setPersonaEditando] = useState(null);
  const [personaDetalle, setPersonaDetalle] = useState(null);
  const [idBuscado, setIdBuscado] = useState('');
  const [personaEliminar, setPersonaEliminar] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [errorFormulario, setErrorFormulario] = useState('');
  const [listaCompleta, setListaCompleta] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState('');

  // Recarga la vista al volver a la pestaña y conserva el tipo de lista elegido.
  useFocusEffect(useCallback(() => {
    ListarPersonas(listaCompleta);
  }, [listaCompleta]));

  // Lista personas. La lista completa tambien trae telefonos y perfiles.
  async function ListarPersonas(completa = listaCompleta) {
    setCargando(true);
    try {
      const token = await AsyncStorage.getItem('@token');
      const ruta = completa ? '/api/usuarios/activos/completo' : '/api/usuarios';
      const respuesta = await axios.get(`${API.gestion}${ruta}`, crearConfig(token));
      setListaPersonas(respuesta.data);
      setListaCompleta(completa);
      setMensaje('');
    } catch (error) { setMensaje(mensajeError(error)); }
    finally { setCargando(false); }
  }

  // Consulta una persona y sus telefonos y perfiles por su ID.
  async function VerDetalle(id = idBuscado) {
    if (!String(id).trim()) { setMensaje('Escribe el ID de la persona.'); return false; }
    try {
      const token = await AsyncStorage.getItem('@token');
      const respuesta = await axios.get(`${API.gestion}/api/usuarios/${id}`, crearConfig(token));
      setPersonaDetalle(respuesta.data);
      setMensaje('');
      return true;
    } catch (error) { setPersonaDetalle(null); setMensaje(mensajeError(error)); }
    return false;
  }

  function CambiarLista(completa) {
    setPersonaDetalle(null);
    setIdBuscado('');
    ListarPersonas(completa);
  }

  // Abre el formulario vacio para crear o con datos para editar.
  function AbrirFormulario(datos = null) {
    setPersonaEditando(datos);
    setPersona(datos ? {
      nombres: datos.nombres, apellidos: datos.apellidos,
      fecha_nacimiento: String(datos.fecha_nacimiento).slice(0, 10), ciudad: datos.ciudad,
    } : { nombres: '', apellidos: '', fecha_nacimiento: '', ciudad: '' });
    setErrorFormulario(''); setModalVisible(true);
  }

  // Guarda una persona nueva o actualiza la que se esta editando.
  async function GuardarPersona() {
    if (!persona.nombres.trim() || !persona.apellidos.trim() || !persona.fecha_nacimiento.trim() || !persona.ciudad.trim()) { setErrorFormulario('Completa nombres, apellidos, fecha de nacimiento y ciudad.'); return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(persona.fecha_nacimiento)) { setErrorFormulario('Usa el formato de fecha AAAA-MM-DD, por ejemplo 1998-04-12.'); return; }
    setGuardando(true); setErrorFormulario('');
    try {
      const token = await AsyncStorage.getItem('@token');
      const detalleEditado = personaEditando && String(personaDetalle?.id) === String(personaEditando.id);
      if (personaEditando) await axios.put(`${API.gestion}/api/usuarios/${personaEditando.id}`, persona, crearConfig(token));
      else await axios.post(`${API.gestion}/api/usuarios`, persona, crearConfig(token));
      setModalVisible(false);
      await ListarPersonas(listaCompleta);
      const detalleActualizado = !detalleEditado || await VerDetalle(personaEditando.id);
      setMensaje(detalleActualizado ? 'Persona guardada correctamente.' : 'Persona guardada, pero no se pudo actualizar el detalle. Vuelve a abrirlo.');
    } catch (error) { setErrorFormulario(mensajeError(error)); }
    finally { setGuardando(false); }
  }

  // El borrado de personas es logico: el backend las marca como inactivas.
  async function EliminarPersona() {
    try {
      const token = await AsyncStorage.getItem('@token');
      await axios.delete(`${API.gestion}/api/usuarios/${personaEliminar.id}`, crearConfig(token));
      if (String(personaDetalle?.id) === String(personaEliminar.id)) setPersonaDetalle(null);
      setPersonaEliminar(null);
      await ListarPersonas(listaCompleta);
      setMensaje('Persona desactivada. Ya no aparece en la lista de personas activas.');
    } catch (error) { setMensaje(mensajeError(error)); setPersonaEliminar(null); }
  }

  const encabezadoLista = (
    <View>
      <View style={estilos.encabezado}>
        <Text style={estilos.titulo}>Personas</Text>
      </View>
      <View style={estilos.controles}>
        <Pressable style={[estilos.botonLista, listaCompleta && estilos.botonActivo]} onPress={() => CambiarLista(true)}><Text style={estilos.textoLista}>Completa</Text></Pressable>
        <Pressable style={[estilos.botonLista, !listaCompleta && estilos.botonActivo]} onPress={() => CambiarLista(false)}><Text style={estilos.textoLista}>Básica</Text></Pressable>
      </View>
      <Text style={estilos.ayudaLista}>{listaCompleta ? 'Incluye los teléfonos y perfiles sociales de cada persona.' : 'Muestra solo los datos personales: nombre, fecha y ciudad.'}</Text>
      <View style={estilos.buscar}>
        <TextInput style={estilos.entradaBuscar} value={idBuscado} onChangeText={setIdBuscado} placeholder="Filtrar por nombre o ciudad" />
        <Pressable style={estilos.botonDetalle} onPress={() => setIdBuscado('')}><Text style={estilos.textoBoton}>Limpiar</Text></Pressable>
      </View>
      {personaDetalle && <View style={estilos.tarjetaDetalle}>
        <View style={estilos.filaDetalle}>
          <Text style={estilos.nombreDetalle}>{personaDetalle.nombres} {personaDetalle.apellidos}</Text>
          <Pressable onPress={() => setPersonaDetalle(null)}><Text style={estilos.cerrarDetalle}>Cerrar</Text></Pressable>
        </View>
        <Text>{personaDetalle.fecha_nacimiento} · {personaDetalle.edad} años · {personaDetalle.ciudad}</Text>
        {listaCompleta && <Text>Telefonos: {personaDetalle.telefonos?.length || 0} · Perfiles: {personaDetalle.perfiles_sociales?.length || 0}</Text>}
      </View>}
      {!!mensaje && <Text style={estilos.mensaje}>{mensaje}</Text>}
    </View>
  );

  return (
    <SafeAreaView style={estilos.pagina}>
      <FlatList
        ListHeaderComponent={encabezadoLista}
        data={cargando ? [] : listaPersonas.filter((item) => `${item.nombres} ${item.apellidos} ${item.ciudad}`.toLowerCase().includes(idBuscado.toLowerCase().trim()))}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={estilos.lista}
        ListEmptyComponent={<Text style={estilos.vacio}>{cargando ? 'Cargando personas...' : 'No hay personas para mostrar.'}</Text>}
        renderItem={({ item }) => <CardPersona persona={item} listaCompleta={listaCompleta} verDetalle={VerDetalle} editar={AbrirFormulario} eliminar={() => setPersonaEliminar(item)} />}
      />
      <BotonFlotante abrirFormulario={() => AbrirFormulario()} />

      {/* El modal contiene los campos que acepta el endpoint de personas. */}
      <Modal visible={modalVisible} animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <SafeAreaView style={estilos.modal}>
          <View style={estilos.encabezadoModal}>
            <Text style={estilos.tituloModal}>{personaEditando ? 'Editar persona' : 'Nueva persona'}</Text>
            <Pressable onPress={() => setModalVisible(false)}><Text style={estilos.cerrar}>Cerrar</Text></Pressable>
          </View>
          <ScrollView contentContainerStyle={estilos.formulario}>
            <Text style={estilos.etiqueta}>Nombres</Text><TextInput style={estilos.entrada} value={persona.nombres} onChangeText={(valor) => setPersona({ ...persona, nombres: valor })} />
            <Text style={estilos.etiqueta}>Apellidos</Text><TextInput style={estilos.entrada} value={persona.apellidos} onChangeText={(valor) => setPersona({ ...persona, apellidos: valor })} />
            <Text style={estilos.etiqueta}>Fecha de nacimiento (AAAA-MM-DD)</Text><TextInput style={estilos.entrada} value={persona.fecha_nacimiento} onChangeText={(valor) => setPersona({ ...persona, fecha_nacimiento: valor })} placeholder="1998-04-12" />
            <Text style={estilos.etiqueta}>Ciudad</Text><TextInput style={estilos.entrada} value={persona.ciudad} onChangeText={(valor) => setPersona({ ...persona, ciudad: valor })} />
            {!!errorFormulario && <Text style={estilos.error}>{errorFormulario}</Text>}
            <Pressable style={estilos.botonGuardar} disabled={guardando} onPress={GuardarPersona}><Text style={estilos.textoGuardar}>{guardando ? 'Guardando...' : 'Guardar persona'}</Text></Pressable>
          </ScrollView>
        </SafeAreaView>
      </Modal>
      <ConfirmarAccion visible={!!personaEliminar} titulo="Desactivar persona" mensaje={`¿Quieres desactivar a ${personaEliminar?.nombres || ''} ${personaEliminar?.apellidos || ''}? Dejará de aparecer en la lista de personas activas.`} cancelar={() => setPersonaEliminar(null)} confirmar={EliminarPersona} peligro />
    </SafeAreaView>
  );
}

// Estilos de la lista, el detalle y el formulario.
const estilos = StyleSheet.create({
  pagina: { flex: 1, backgroundColor: colors.background },
  encabezado: { marginHorizontal: 20, marginTop: 24, marginBottom: 10, paddingHorizontal: 2 },
  titulo: { fontSize: 32, fontWeight: '800', letterSpacing: -0.8, color: colors.text },
  controles: { flexDirection: 'row', gap: 7, padding: 4, marginHorizontal: 20, marginVertical: 10, alignSelf: 'flex-start', backgroundColor: colors.surface, borderRadius: 11, borderWidth: 1, borderColor: colors.border },
  botonLista: { paddingVertical: 9, paddingHorizontal: 15, borderRadius: 8, backgroundColor: 'transparent' },
  botonActivo: { backgroundColor: colors.accentWash },
  textoLista: { color: colors.mutedStrong, fontWeight: '700', fontSize: 13 },
  ayudaLista: { color: colors.muted, fontSize: 12, paddingHorizontal: 22, marginBottom: 10 },
  buscar: { flexDirection: 'row', gap: 9, paddingHorizontal: 20, marginBottom: 10 },
  entradaBuscar: { flex: 1, height: 46, paddingHorizontal: 14, color: colors.text, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 10 },
  botonDetalle: { minWidth: 82, backgroundColor: colors.raised, borderWidth: 1, borderColor: colors.border, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  textoBoton: { color: colors.accent, fontWeight: '700' },
  tarjetaDetalle: { marginHorizontal: 20, marginBottom: 10, padding: 15, backgroundColor: colors.raised, borderWidth: 1, borderColor: colors.border, borderRadius: 12, gap: 5 },
  filaDetalle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  nombreDetalle: { color: colors.text, fontWeight: '800', fontSize: 16 },
  cerrarDetalle: { color: colors.accent, fontSize: 12, fontWeight: '800', padding: 5 },
  mensaje: { color: colors.mutedStrong, paddingHorizontal: 22, paddingVertical: 8 },
  lista: { paddingHorizontal: 20, paddingTop: 6, paddingBottom: 100 },
  vacio: { color: colors.muted, padding: 24, textAlign: 'center' },
  modal: { flex: 1, backgroundColor: colors.background },
  encabezadoModal: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, backgroundColor: colors.surface, borderBottomWidth: 1, borderColor: colors.border },
  tituloModal: { color: colors.text, fontSize: 21, fontWeight: '800', letterSpacing: -0.3 },
  cerrar: { color: colors.accent, fontWeight: '700' },
  formulario: { padding: 22 },
  etiqueta: { color: colors.mutedStrong, fontWeight: '700', fontSize: 13, marginTop: 14, marginBottom: 7 },
  entrada: { height: 48, color: colors.text, paddingHorizontal: 13, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderStrong, borderRadius: 10 },
  botonGuardar: { height: 50, marginTop: 22, backgroundColor: colors.accent, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  textoGuardar: { color: colors.background, fontWeight: '800', letterSpacing: 0.2 },
  error: { color: colors.danger, backgroundColor: colors.dangerWash, padding: 12, borderRadius: 10, marginTop: 14, lineHeight: 20 },
});
