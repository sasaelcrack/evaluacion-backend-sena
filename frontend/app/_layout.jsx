// Navegacion principal: primero ingreso y luego las pestañas de la aplicacion.
import { Stack } from 'expo-router';

export default function LayoutPrincipal() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Ingreso', headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}
