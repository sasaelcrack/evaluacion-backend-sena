// Modulo de personas: lista, detalle, crear, editar y desactivar.
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Modal, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CardPersona from '../../components/personas/cardPersona';
import BotonFlotante from '../../components/botonFlotante';
import ConfirmarAccion from '../../components/ui/confirmarAccion';
import { API, crearConfig, mensajeError } from '../config';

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

  // Muestra las personas completas al entrar a la pantalla.
  useEffect(() => { ListarPersonas(true); }, []);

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
    if (!String(id).trim()) { setMensaje('Escribe el ID de la persona.'); return; }
    try {
      const token = await AsyncStorage.getItem('@token');
      const respuesta = await axios.get(`${API.gestion}/api/usuarios/${id}`, crearConfig(token));
      setPersonaDetalle(respuesta.data);
      setMensaje('');
    } catch (error) { setPersonaDetalle(null); setMensaje(mensajeError(error)); }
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
      if (personaEditando) await axios.put(`${API.gestion}/api/usuarios/${personaEditando.id}`, persona, crearConfig(token));
      else await axios.post(`${API.gestion}/api/usuarios`, persona, crearConfig(token));
      setModalVisible(false);
      await ListarPersonas(listaCompleta);
      setMensaje('Persona guardada correctamente.');
    } catch (error) { setErrorFormulario(mensajeError(error)); }
    finally { setGuardando(false); }
  }

  // El borrado de personas es logico: el backend las marca como inactivas.
  async function EliminarPersona() {
    try {
      const token = await AsyncStorage.getItem('@token');
      await axios.delete(`${API.gestion}/api/usuarios/${personaEliminar.id}`, crearConfig(token));
      setPersonaEliminar(null);
      await ListarPersonas(listaCompleta);
      setMensaje('Persona desactivada. Ya no aparece en la lista de personas activas.');
    } catch (error) { setMensaje(mensajeError(error)); setPersonaEliminar(null); }
  }

  const encabezadoLista = (
    <View>
      <View style={estilos.encabezado}>
        <Text style={estilos.titulo}>Personas</Text><Text style={estilos.subtitulo}>Registro del personal</Text>
      </View>
      <View style={estilos.controles}>
        <Pressable style={[estilos.botonLista, listaCompleta && estilos.botonActivo]} onPress={() => ListarPersonas(true)}><Text style={estilos.textoLista}>Completa</Text></Pressable>
        <Pressable style={[estilos.botonLista, !listaCompleta && estilos.botonActivo]} onPress={() => ListarPersonas(false)}><Text style={estilos.textoLista}>Básica</Text></Pressable>
      </View>
      <Text style={estilos.ayudaLista}>{listaCompleta ? 'Incluye los teléfonos y perfiles sociales de cada persona.' : 'Muestra solo los datos personales: nombre, fecha y ciudad.'}</Text>
      <View style={estilos.buscar}>
        <TextInput style={estilos.entradaBuscar} value={idBuscado} onChangeText={setIdBuscado} placeholder="Filtrar por nombre o ciudad" />
        <Pressable style={estilos.botonDetalle} onPress={() => setIdBuscado('')}><Text style={estilos.textoBoton}>Limpiar</Text></Pressable>
      </View>
      {personaDetalle && <View style={estilos.tarjetaDetalle}>
        <Text style={estilos.nombreDetalle}>{personaDetalle.nombres} {personaDetalle.apellidos}</Text>
        <Text>{personaDetalle.fecha_nacimiento} · {personaDetalle.edad} años · {personaDetalle.ciudad}</Text>
        <Text>Telefonos: {personaDetalle.telefonos?.length || 0} · Perfiles: {personaDetalle.perfiles_sociales?.length || 0}</Text>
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
  pagina: { flex: 1, backgroundColor: '#071a30' }, encabezado: { marginHorizontal: 14, marginTop: 12, marginBottom: 8, padding: 16, backgroundColor: '#102943', borderBottomWidth: 3, borderBottomColor: '#20d9f3', borderRadius: 14, shadowColor: '#020a16', shadowOpacity: 0.25, shadowRadius: 8, elevation: 3 },
  titulo: { fontSize: 26, fontWeight: '700', color: '#f4f8fc' }, subtitulo: { color: '#9fb4c9', marginTop: 3 },
  controles: { flexDirection: 'row', gap: 8, paddingHorizontal: 18, marginVertical: 8 }, botonLista: { paddingVertical: 9, paddingHorizontal: 12, borderRadius: 8, backgroundColor: '#102943' }, botonActivo: { backgroundColor: '#087fa0' }, textoLista: { color: '#e6f3fa', fontWeight: '600' },
  ayudaLista: { color: '#9fb4c9', fontSize: 12, paddingHorizontal: 18, marginBottom: 6 },
  buscar: { flexDirection: 'row', gap: 8, paddingHorizontal: 18, marginBottom: 8 }, entradaBuscar: { flex: 1, height: 42, paddingHorizontal: 10, color: '#f4f8fc', backgroundColor: '#102943', borderWidth: 1, borderColor: '#31516b', borderRadius: 8 }, botonDetalle: { minWidth: 82, backgroundColor: '#087fa0', borderRadius: 8, justifyContent: 'center', alignItems: 'center' }, textoBoton: { color: 'white', fontWeight: '600' },
  tarjetaDetalle: { marginHorizontal: 18, padding: 12, backgroundColor: '#123b53', borderRadius: 8, gap: 4 }, nombreDetalle: { color: '#f4f8fc', fontWeight: '700' }, mensaje: { color: '#bceef5', paddingHorizontal: 18, paddingVertical: 6 },
  lista: { paddingHorizontal: 18, paddingTop: 6, paddingBottom: 95 }, vacio: { color: '#9fb4c9', padding: 20, textAlign: 'center' },
  modal: { flex: 1, backgroundColor: '#071a30' }, encabezadoModal: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 18, backgroundColor: '#102943', borderBottomWidth: 1, borderColor: '#244760' }, tituloModal: { color: '#f4f8fc', fontSize: 20, fontWeight: '700' }, cerrar: { color: '#20d9f3', fontWeight: '600' }, formulario: { padding: 18 },
  etiqueta: { color: '#c8d5e2', fontWeight: '600', marginTop: 12, marginBottom: 5 }, entrada: { height: 44, color: '#f4f8fc', paddingHorizontal: 10, backgroundColor: '#102943', borderWidth: 1, borderColor: '#31516b', borderRadius: 8 }, botonGuardar: { height: 48, marginTop: 20, backgroundColor: '#087fa0', borderRadius: 8, alignItems: 'center', justifyContent: 'center' }, textoGuardar: { color: 'white', fontWeight: '700' }, error: { color: '#ffd0d0', backgroundColor: '#552b36', padding: 11, borderRadius: 8, marginTop: 14, lineHeight: 20 },
});
