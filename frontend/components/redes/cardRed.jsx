// Tarjeta para una red social del catalogo.
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../ui/theme';

export default function CardRed({ red, editar, eliminar }) {
  return (
    <View style={estilos.tarjeta}>
      <Text style={estilos.titulo}>{red.nombre}</Text>
      <View style={estilos.acciones}>
        <Pressable style={estilos.boton} onPress={() => editar(red)}><Text style={estilos.textoBoton}>Editar</Text></Pressable>
        <Pressable style={estilos.botonBorrar} onPress={() => eliminar(red.id)}><Text style={estilos.textoBorrar}>Eliminar</Text></Pressable>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  tarjeta: { backgroundColor: colors.surface, padding: 17, marginBottom: 11, borderRadius: 13, borderWidth: 1, borderColor: colors.border, borderLeftWidth: 3, borderLeftColor: colors.accentDeep },
  titulo: { color: colors.text, fontSize: 17, fontWeight: '800', letterSpacing: -0.2 },
  acciones: { flexDirection: 'row', gap: 8, marginTop: 15 },
  boton: { minHeight: 38, minWidth: 82, padding: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.raised, borderWidth: 1, borderColor: colors.border, borderRadius: 9 },
  textoBoton: { color: colors.accent, fontWeight: '700', fontSize: 12 },
  botonBorrar: { minHeight: 38, minWidth: 88, padding: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.dangerWash, borderRadius: 9 },
  textoBorrar: { color: colors.danger, fontWeight: '700', fontSize: 12 },
});
