// Boton redondo para abrir los formularios de creacion.
import { Pressable, StyleSheet, Text } from 'react-native';

export default function BotonFlotante({ abrirFormulario }) {
  return (
    <Pressable style={estilos.boton} onPress={abrirFormulario}>
      <Text style={estilos.texto}>+</Text>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  // Queda por encima de la barra inferior para no esconder el acceso de crear.
  boton: { position: 'absolute', right: 20, bottom: 20, zIndex: 20, width: 58, height: 58, borderRadius: 18, backgroundColor: '#20d9f3', justifyContent: 'center', alignItems: 'center', elevation: 8, shadowColor: '#020a16', shadowOpacity: 0.4, shadowRadius: 10 },
  texto: { color: '#071a30', fontSize: 30, lineHeight: 36, fontWeight: '600' },
});
