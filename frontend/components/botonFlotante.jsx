// Boton redondo para abrir los formularios de creacion.
import { Pressable, StyleSheet, Text } from 'react-native';
import { colors } from './ui/theme';

export default function BotonFlotante({ abrirFormulario }) {
  return (
    <Pressable style={estilos.boton} onPress={abrirFormulario}>
      <Text style={estilos.texto}>+</Text>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  // Queda por encima de la barra inferior para no esconder el acceso de crear.
  boton: { position: 'absolute', right: 22, bottom: 22, zIndex: 20, width: 58, height: 58, borderRadius: 18, backgroundColor: colors.accent, justifyContent: 'center', alignItems: 'center', elevation: 8, shadowColor: colors.shadow, shadowOpacity: 0.38, shadowRadius: 12 },
  texto: { color: colors.background, fontSize: 30, lineHeight: 36, fontWeight: '600' },
});
