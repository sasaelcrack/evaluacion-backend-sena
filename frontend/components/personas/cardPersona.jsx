// Tarjeta de persona con acciones faciles de identificar.
import { Pressable, StyleSheet, Text, View } from 'react-native';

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
  tarjeta: { backgroundColor: '#102943', padding: 14, marginBottom: 10, borderRadius: 12, borderWidth: 1, borderColor: '#244760' },
  nombre: { color: '#f4f8fc', fontSize: 16, fontWeight: '700' }, detalle: { color: '#a9bbcd', marginTop: 4 },
  acciones: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }, boton: { minWidth: 74, paddingVertical: 8, paddingHorizontal: 10, alignItems: 'center', backgroundColor: '#173b57', borderRadius: 7 },
  textoBoton: { color: '#20d9f3', fontWeight: '600' }, botonBorrar: { minWidth: 84, paddingVertical: 8, paddingHorizontal: 10, alignItems: 'center', backgroundColor: '#512f3a', borderRadius: 7 }, textoBorrar: { color: '#ffb8bc', fontWeight: '600' },
});
