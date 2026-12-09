// Tarjeta que muestra el telefono y el nombre de su persona.
import { Pressable, StyleSheet, Text, View } from 'react-native';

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
  tarjeta: { backgroundColor: '#102943', padding: 14, marginBottom: 10, borderRadius: 12, borderWidth: 1, borderColor: '#244760' },
  filaNumero: { flexDirection: 'row', alignItems: 'center', gap: 8 }, prefijo: { color: '#20d9f3', fontSize: 13, fontWeight: '800', backgroundColor: '#173b57', paddingVertical: 4, paddingHorizontal: 7, borderRadius: 6 }, titulo: { color: '#f4f8fc', fontSize: 15, fontWeight: '700' }, detalle: { color: '#a9bbcd', marginTop: 4 },
  acciones: { flexDirection: 'row', gap: 8, marginTop: 12 }, boton: { minWidth: 74, padding: 8, alignItems: 'center', backgroundColor: '#173b57', borderRadius: 7 }, textoBoton: { color: '#20d9f3', fontWeight: '600' },
  botonBorrar: { minWidth: 82, padding: 8, alignItems: 'center', backgroundColor: '#512f3a', borderRadius: 7 }, textoBorrar: { color: '#ffb8bc', fontWeight: '600' },
});
