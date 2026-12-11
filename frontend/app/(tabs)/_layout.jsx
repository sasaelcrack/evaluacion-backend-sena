// Pestañas principales de la aplicacion. Cada una abre su modulo de src.
import { Tabs } from 'expo-router';
import { IconHome, IconPeople, IconPhone, IconNetwork, IconProfile, IconReport } from '../../components/ui/icons';
import { colors } from '../../components/ui/theme';

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarShowLabel: true,
      tabBarLabelPosition: 'below-icon',
      tabBarActiveTintColor: colors.accent,
      tabBarInactiveTintColor: colors.muted,
      // La barra conserva el titulo de cada seccion y reserva su espacio abajo.
      tabBarStyle: { height: 72, paddingTop: 7, paddingBottom: 7, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border, elevation: 12 },
      tabBarItemStyle: { paddingHorizontal: 0, borderRadius: 10, marginHorizontal: 2 },
      tabBarActiveBackgroundColor: colors.raised,
      tabBarIconStyle: { marginBottom: 1 },
      tabBarLabelStyle: { fontSize: 10, fontWeight: '700', marginTop: 2 },
    }}>
      <Tabs.Screen name="index" options={{ title: 'Inicio', tabBarIcon: ({ color, size }) => <IconHome color={color} size={size} /> }} />
      <Tabs.Screen name="personas" options={{ title: 'Personas', tabBarIcon: ({ color, size }) => <IconPeople color={color} size={size} /> }} />
      <Tabs.Screen name="telefonos" options={{ title: 'Teléfonos', tabBarIcon: ({ color, size }) => <IconPhone color={color} size={size} /> }} />
      <Tabs.Screen name="redes" options={{ title: 'Redes', tabBarIcon: ({ color, size }) => <IconNetwork color={color} size={size} /> }} />
      <Tabs.Screen name="perfiles" options={{ title: 'Perfiles', tabBarIcon: ({ color, size }) => <IconProfile color={color} size={size} /> }} />
      <Tabs.Screen name="reportes" options={{ title: 'Reporte', tabBarIcon: ({ color, size }) => <IconReport color={color} size={size} /> }} />
    </Tabs>
  );
}
