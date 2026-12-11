// Tarjeta de perfil social con el nombre de la persona y la red.
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../ui/theme';

export default function CardPerfil({ perfil, editar, eliminar }) {
  return (
    <View style={estilos.tarjeta}>
      <Text style={estilos.titulo}>{perfil.red || `Red ${perfil.red_social_id}`}</Text>
      <Text style={estilos.detalle}>{perfil.persona_nombre || `Persona ${perfil.usuario_id}`}</Text>
      <Text style={estilos.url}>{perfil.url_perfil}</Text>
      <View style={estilos.acciones}>
        <Pressable style={estilos.boton} onPress={() => editar(perfil)}><Text style={estilos.textoBoton}>Editar</Text></Pressable>
        <Pressable style={estilos.botonBorrar} onPress={() => eliminar(perfil)}><Text style={estilos.textoBorrar}>Eliminar</Text></Pressable>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  tarjeta: { backgroundColor: colors.surface, padding: 17, marginBottom: 11, borderRadius: 13, borderWidth: 1, borderColor: colors.border, borderLeftWidth: 3, borderLeftColor: colors.accentDeep },
  titulo: { color: colors.text, fontSize: 17, fontWeight: '800', letterSpacing: -0.2 },
  detalle: { color: colors.muted, marginTop: 6 },
  url: { color: colors.accent, marginTop: 8, lineHeight: 19 },
  acciones: { flexDirection: 'row', gap: 8, marginTop: 15 },
  boton: { minHeight: 38, minWidth: 82, padding: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.raised, borderWidth: 1, borderColor: colors.border, borderRadius: 9 },
  textoBoton: { color: colors.accent, fontWeight: '700', fontSize: 12 },
  botonBorrar: { minHeight: 38, minWidth: 88, padding: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.dangerWash, borderRadius: 9 },
  textoBorrar: { color: colors.danger, fontWeight: '700', fontSize: 12 },
});
