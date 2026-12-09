// Confirmacion visual para acciones que no se pueden deshacer facilmente.
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

export default function ConfirmarAccion({ visible, titulo, mensaje, cancelar, confirmar, peligro = false }) {
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={cancelar}>
      <View style={estilos.fondo}>
        <View style={estilos.tarjeta}>
          <Text style={estilos.titulo}>{titulo}</Text>
          <Text style={estilos.mensaje}>{mensaje}</Text>
          <View style={estilos.botones}>
            <Pressable style={estilos.cancelar} onPress={cancelar}><Text style={estilos.textoCancelar}>Cancelar</Text></Pressable>
            <Pressable style={[estilos.confirmar, peligro && estilos.peligro]} onPress={confirmar}><Text style={estilos.textoConfirmar}>Confirmar</Text></Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const estilos = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: 'rgba(2, 10, 22, .78)', justifyContent: 'center', alignItems: 'center', padding: 22 },
  tarjeta: { width: '100%', maxWidth: 430, borderRadius: 16, padding: 22, backgroundColor: '#102943', borderWidth: 1, borderColor: '#24516d' },
  titulo: { color: '#f4f8fc', fontSize: 20, fontWeight: '700' }, mensaje: { color: '#b9c9d8', lineHeight: 22, marginTop: 10 },
  botones: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 22 },
  cancelar: { paddingVertical: 11, paddingHorizontal: 16, borderRadius: 8, backgroundColor: '#203e57' }, textoCancelar: { color: '#dce9f3', fontWeight: '600' },
  confirmar: { paddingVertical: 11, paddingHorizontal: 16, borderRadius: 8, backgroundColor: '#20d9f3' }, peligro: { backgroundColor: '#d94b55' }, textoConfirmar: { color: '#061727', fontWeight: '700' },
});
