// Selector con opciones grandes y legibles en web y en celular.
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import { useState } from 'react';

export default function SelectorBonito({ valor, opciones, cambiar, textoVacio = 'Selecciona una opcion' }) {
  const [abierto, setAbierto] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const seleccion = opciones.find((opcion) => String(opcion.valor) === String(valor));
  const opcionesVisibles = opciones.filter((opcion) => opcion.texto.toLowerCase().includes(busqueda.toLowerCase().trim()));

  return (
    <>
      <Pressable style={estilos.caja} onPress={() => { setBusqueda(''); setAbierto(true); }}>
        <Text style={[estilos.texto, !seleccion && estilos.textoVacio]}>{seleccion?.texto || textoVacio}</Text>
        <Text style={estilos.flecha}>⌄</Text>
      </Pressable>
      <Modal transparent visible={abierto} animationType="fade" onRequestClose={() => setAbierto(false)}>
        <Pressable style={estilos.fondo} onPress={() => setAbierto(false)}>
          <Pressable style={estilos.panel} onPress={() => {}}>
            <Text style={estilos.titulo}>Elige una opcion</Text>
            <TextInput style={estilos.buscar} value={busqueda} onChangeText={setBusqueda} placeholder="Escribe para buscar" placeholderTextColor="#8ca3b9" autoFocus />
            <ScrollView style={estilos.lista}>
              {opcionesVisibles.map((opcion) => (
                <Pressable key={String(opcion.valor)} style={[estilos.opcion, String(opcion.valor) === String(valor) && estilos.opcionActiva]} onPress={() => { cambiar(opcion.valor); setAbierto(false); }}>
                  <Text style={[estilos.textoOpcion, String(opcion.valor) === String(valor) && estilos.textoActivo]}>{opcion.texto}</Text>
                </Pressable>
              ))}
              {opcionesVisibles.length === 0 && <Text style={estilos.sinResultados}>No hay resultados con ese nombre.</Text>}
            </ScrollView>
            <Pressable style={estilos.cerrar} onPress={() => setAbierto(false)}><Text style={estilos.textoCerrar}>Cerrar</Text></Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const estilos = StyleSheet.create({
  caja: { minHeight: 48, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#102943', borderWidth: 1, borderColor: '#31516b', borderRadius: 9 },
  texto: { color: '#f4f8fc', fontSize: 15, flex: 1 }, textoVacio: { color: '#9fb4c9' }, flecha: { color: '#20d9f3', fontSize: 22, marginLeft: 12, marginTop: -7 },
  fondo: { flex: 1, padding: 22, backgroundColor: 'rgba(2, 10, 22, .78)', justifyContent: 'center', alignItems: 'center' },
  panel: { width: '100%', maxWidth: 440, maxHeight: '75%', padding: 18, borderRadius: 16, backgroundColor: '#102943', borderWidth: 1, borderColor: '#31516b' },
  titulo: { color: '#f4f8fc', fontSize: 18, fontWeight: '700', marginBottom: 12 }, lista: { flexGrow: 0 },
  buscar: { height: 44, color: '#f4f8fc', paddingHorizontal: 12, marginBottom: 8, backgroundColor: '#071a30', borderWidth: 1, borderColor: '#31516b', borderRadius: 8 }, sinResultados: { color: '#9fb4c9', padding: 15, textAlign: 'center' },
  opcion: { padding: 14, borderRadius: 8, borderBottomWidth: 1, borderColor: '#244760' }, opcionActiva: { backgroundColor: '#087fa0' }, textoOpcion: { color: '#dce9f3', fontSize: 15 }, textoActivo: { color: 'white', fontWeight: '700' },
  cerrar: { alignSelf: 'flex-end', paddingVertical: 12, paddingHorizontal: 14, marginTop: 6 }, textoCerrar: { color: '#20d9f3', fontWeight: '700' },
});
