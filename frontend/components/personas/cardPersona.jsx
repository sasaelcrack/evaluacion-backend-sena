// Tarjeta de persona con acciones faciles de identificar.
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../ui/theme';

export default function CardPersona({ persona, listaCompleta, verDetalle, editar, eliminar }) {
  return (
    <View style={estilos.tarjeta}>
      <Text style={estilos.nombre}>{persona.nombres} {persona.apellidos}</Text>
      <Text style={estilos.detalle}>{persona.ciudad} · {persona.edad} años</Text>
      <Text style={estilos.detalle}>{persona.fecha_nacimiento}</Text>
      {listaCompleta && <Text style={estilos.detalle}>Teléfonos: {persona.telefonos?.length || 0} · Perfiles: {persona.perfiles_sociales?.length || 0}</Text>}
      <View style={estilos.acciones}>
        <Pressable style={estilos.boton} onPress={() => verDetalle(persona.id)}><Text style={estilos.textoBoton}>Ver detalle</Text></Pressable>
        <Pressable style={estilos.boton} onPress={() => editar(persona)}><Text style={estilos.textoBoton}>Editar</Text></Pressable>
        <Pressable style={estilos.botonBorrar} onPress={() => eliminar(persona)}><Text style={estilos.textoBorrar}>Desactivar</Text></Pressable>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  tarjeta: { backgroundColor: colors.surface, padding: 17, marginBottom: 11, borderRadius: 13, borderWidth: 1, borderColor: colors.border, borderLeftWidth: 3, borderLeftColor: colors.accentDeep },
  nombre: { color: colors.text, fontSize: 17, fontWeight: '800', letterSpacing: -0.2 },
  detalle: { color: colors.muted, marginTop: 6, lineHeight: 19 },
  acciones: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 15 },
  boton: { minHeight: 38, minWidth: 82, paddingVertical: 9, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.raised, borderWidth: 1, borderColor: colors.border, borderRadius: 9 },
  textoBoton: { color: colors.accent, fontWeight: '700', fontSize: 12 },
  botonBorrar: { minHeight: 38, minWidth: 88, paddingVertical: 9, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.dangerWash, borderRadius: 9 },
  textoBorrar: { color: colors.danger, fontWeight: '700', fontSize: 12 },
});
