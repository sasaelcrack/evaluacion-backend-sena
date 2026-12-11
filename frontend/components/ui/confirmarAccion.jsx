// Confirmacion visual para acciones que no se pueden deshacer facilmente.
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from './theme';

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
  fondo: { flex: 1, backgroundColor: 'rgba(2, 8, 18, .82)', justifyContent: 'center', alignItems: 'center', padding: 22 },
  tarjeta: { width: '100%', maxWidth: 430, borderRadius: 16, padding: 24, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  titulo: { color: colors.text, fontSize: 21, fontWeight: '800', letterSpacing: -0.3 },
  mensaje: { color: colors.mutedStrong, lineHeight: 22, marginTop: 11 },
  botones: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 22 },
  cancelar: { paddingVertical: 11, paddingHorizontal: 16, borderRadius: 9, backgroundColor: colors.raised },
  textoCancelar: { color: colors.mutedStrong, fontWeight: '700' },
  confirmar: { paddingVertical: 11, paddingHorizontal: 16, borderRadius: 9, backgroundColor: colors.accent },
  peligro: { backgroundColor: colors.danger },
  textoConfirmar: { color: colors.background, fontWeight: '800' },
});
