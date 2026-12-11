// Navegacion principal: primero ingreso y luego las pestañas de la aplicacion.
import { Stack } from 'expo-router';

export default function LayoutPrincipal() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" options={{ title: 'Ingreso', headerShown: false }} />
      <Stack.Screen name="login" options={{ title: 'Ingreso', headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="oauth/resultado" options={{ headerShown: false }} />
    </Stack>
  );
}
