// Tarjeta de perfil social con el nombre de la persona y la red.
import { Pressable, StyleSheet, Text, View } from 'react-native';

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

const estilos = StyleSheet.create({ tarjeta: { backgroundColor: '#102943', padding: 14, marginBottom: 10, borderRadius: 12, borderWidth: 1, borderColor: '#244760' }, titulo: { color: '#f4f8fc', fontSize: 15, fontWeight: '700' }, detalle: { color: '#a9bbcd', marginTop: 4 }, url: { color: '#20d9f3', marginTop: 6 }, acciones: { flexDirection: 'row', gap: 8, marginTop: 12 }, boton: { minWidth: 74, padding: 8, alignItems: 'center', backgroundColor: '#173b57', borderRadius: 7 }, textoBoton: { color: '#20d9f3', fontWeight: '600' }, botonBorrar: { minWidth: 82, padding: 8, alignItems: 'center', backgroundColor: '#512f3a', borderRadius: 7 }, textoBorrar: { color: '#ffb8bc', fontWeight: '600' } });
