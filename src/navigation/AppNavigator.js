// Navigatsiya: pastki 5 ta tab va ularning ustidan ochiladigan ekranlar (stack).

import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import HomeScreen from '../screens/HomeScreen';
import CalendarScreen from '../screens/CalendarScreen';
import EntriesScreen from '../screens/EntriesScreen';
import StatsScreen from '../screens/StatsScreen';
import SettingsScreen from '../screens/SettingsScreen';
import EntryEditorScreen from '../screens/EntryEditorScreen';
import EntryDetailScreen from '../screens/EntryDetailScreen';
import ChangePinScreen from '../screens/ChangePinScreen';
import { colors } from '../theme';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const TAB_ICONS = {
  Home: ['home', 'home-outline'],
  Calendar: ['calendar', 'calendar-outline'],
  Entries: ['book', 'book-outline'],
  Stats: ['stats-chart', 'stats-chart-outline'],
  Settings: ['settings', 'settings-outline'],
};

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: colors.bg,
    card: colors.bg,
    text: colors.text,
    border: colors.border,
    notification: colors.primary,
  },
};

const headerOptions = {
  headerStyle: { backgroundColor: colors.bg },
  headerTintColor: colors.text,
  headerTitleStyle: { color: colors.text, fontWeight: '700' },
  headerShadowVisible: false,
};

function MainTabs() {
  // Tab paneli biroz balandroq: yozuvlar kesilmasligi va tizim paneli ostida qolmasligi uchun.
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        ...headerOptions,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          height: 64 + insets.bottom,
          paddingTop: 4,
          paddingBottom: 4 + insets.bottom,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontSize: 11, lineHeight: 14, fontWeight: '600' },
        tabBarIcon: ({ focused, color, size }) => (
          <Ionicons name={TAB_ICONS[route.name][focused ? 0 : 1]} size={size} color={color} />
        ),
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Bosh sahifa', headerTitle: 'Shaxsiy kundalik' }} />
      <Tab.Screen name="Calendar" component={CalendarScreen} options={{ title: 'Kalendar' }} />
      <Tab.Screen name="Entries" component={EntriesScreen} options={{ title: 'Yozuvlar' }} />
      <Tab.Screen name="Stats" component={StatsScreen} options={{ title: 'Statistika' }} />
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ title: 'Sozlamalar' }} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator screenOptions={{ ...headerOptions, contentStyle: { backgroundColor: colors.bg } }}>
        <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
        <Stack.Screen name="EntryEditor" component={EntryEditorScreen} options={{ title: 'Yangi yozuv' }} />
        <Stack.Screen name="EntryDetail" component={EntryDetailScreen} options={{ title: 'Yozuv' }} />
        <Stack.Screen name="ChangePin" component={ChangePinScreen} options={{ title: "PIN-kodni o'zgartirish" }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
