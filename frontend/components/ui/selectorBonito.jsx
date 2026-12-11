// Selector con opciones grandes y legibles en web y en celular.
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import { useState } from 'react';
import { colors } from './theme';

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
  caja: { minHeight: 49, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderStrong, borderRadius: 10 },
  texto: { color: colors.text, fontSize: 15, flex: 1 },
  textoVacio: { color: colors.muted },
  flecha: { color: colors.accent, fontSize: 22, marginLeft: 12, marginTop: -7 },
  fondo: { flex: 1, padding: 22, backgroundColor: 'rgba(2, 8, 18, .82)', justifyContent: 'center', alignItems: 'center' },
  panel: { width: '100%', maxWidth: 440, maxHeight: '75%', padding: 20, borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  titulo: { color: colors.text, fontSize: 19, fontWeight: '800', letterSpacing: -0.3, marginBottom: 14 },
  lista: { flexGrow: 0 },
  buscar: { height: 46, color: colors.text, paddingHorizontal: 13, marginBottom: 9, backgroundColor: colors.inset, borderWidth: 1, borderColor: colors.border, borderRadius: 10 },
  sinResultados: { color: colors.muted, padding: 16, textAlign: 'center' },
  opcion: { padding: 14, borderRadius: 9, borderBottomWidth: 1, borderColor: colors.border },
  opcionActiva: { backgroundColor: colors.accentWash },
  textoOpcion: { color: colors.mutedStrong, fontSize: 15 },
  textoActivo: { color: colors.accent, fontWeight: '800' },
  cerrar: { alignSelf: 'flex-end', paddingVertical: 12, paddingHorizontal: 14, marginTop: 6 },
  textoCerrar: { color: colors.accent, fontWeight: '800' },
});
