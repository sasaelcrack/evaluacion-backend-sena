// Tarjeta que muestra el telefono y el nombre de su persona.
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../ui/theme';

export default function CardTelefono({ telefono, editar, eliminar }) {
  const numero = String(telefono.numero || '');
  const esColombiano = numero.startsWith('+57');
  const numeroLocal = esColombiano ? numero.slice(3) : numero;
  const numeroVisible = esColombiano && numeroLocal.length === 10 ? `${numeroLocal.slice(0, 3)} ${numeroLocal.slice(3, 6)} ${numeroLocal.slice(6)}` : numeroLocal;
  return (
    <View style={estilos.tarjeta}>
      <View style={estilos.filaNumero}>{esColombiano && <Text style={estilos.prefijo}>+57</Text>}<Text style={estilos.titulo}>{numeroVisible}</Text></View>
      <Text style={estilos.detalle}>{telefono.persona_nombre} · {telefono.tipo} · {telefono.activo ? 'Activo' : 'Inactivo'}</Text>
      <View style={estilos.acciones}>
        <Pressable style={estilos.boton} onPress={() => editar(telefono)}><Text style={estilos.textoBoton}>Editar</Text></Pressable>
        <Pressable style={estilos.botonBorrar} onPress={() => eliminar(telefono)}><Text style={estilos.textoBorrar}>Eliminar</Text></Pressable>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  tarjeta: { backgroundColor: colors.surface, padding: 17, marginBottom: 11, borderRadius: 13, borderWidth: 1, borderColor: colors.border, borderLeftWidth: 3, borderLeftColor: colors.accentDeep },
  filaNumero: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  prefijo: { color: colors.accent, fontSize: 12, fontWeight: '800', backgroundColor: colors.accentWash, paddingVertical: 5, paddingHorizontal: 8, borderRadius: 7 },
  titulo: { color: colors.text, fontSize: 17, fontWeight: '800', letterSpacing: 0.2 },
  detalle: { color: colors.muted, marginTop: 7 },
  acciones: { flexDirection: 'row', gap: 8, marginTop: 15 },
  boton: { minHeight: 38, minWidth: 82, padding: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.raised, borderWidth: 1, borderColor: colors.border, borderRadius: 9 },
  textoBoton: { color: colors.accent, fontWeight: '700', fontSize: 12 },
  botonBorrar: { minHeight: 38, minWidth: 88, padding: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.dangerWash, borderRadius: 9 },
  textoBorrar: { color: colors.danger, fontWeight: '700', fontSize: 12 },
});
