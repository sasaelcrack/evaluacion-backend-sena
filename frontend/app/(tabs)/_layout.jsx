// Pestañas principales de la aplicacion. Cada una abre su modulo de src.
import { Tabs } from 'expo-router';
import { IconHome, IconPeople, IconPhone, IconNetwork, IconProfile, IconReport } from '../../components/ui/icons';

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarShowLabel: true,
      tabBarLabelPosition: 'below-icon',
      tabBarActiveTintColor: '#20d9f3',
      tabBarInactiveTintColor: '#8ca3b9',
      // La barra conserva el titulo de cada seccion y reserva su espacio abajo.
      tabBarStyle: { height: 68, paddingTop: 4, paddingBottom: 5, backgroundColor: '#102943', borderTopWidth: 1, borderTopColor: '#31516b', borderTopLeftRadius: 14, borderTopRightRadius: 14, elevation: 8 },
      tabBarItemStyle: { paddingHorizontal: 0, borderRadius: 10 },
      tabBarActiveBackgroundColor: '#173b57',
      tabBarIconStyle: { marginBottom: -2 },
      tabBarLabelStyle: { fontSize: 9, fontWeight: '700', marginTop: 1 },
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
