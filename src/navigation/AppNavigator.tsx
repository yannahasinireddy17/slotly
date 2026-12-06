import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { AgentHomeScreen } from '../screens/AgentHomeScreen';
import { CustomerAuthScreen } from '../screens/CustomerAuthScreen';
import { CustomerHomeScreen } from '../screens/CustomerHomeScreen';
import { ParcelManagementScreen } from '../screens/ParcelManagementScreen';
import { RoleSelectionScreen } from '../screens/RoleSelectionScreen';
import { SplashScreen } from '../screens/SplashScreen';
import { WelcomeScreen } from '../screens/WelcomeScreen';

export type RootStackParamList = {
  Splash: undefined;
  Welcome: undefined;
  RoleSelection: undefined;
  CustomerAuth: undefined;
  CustomerHome: undefined;
  ParcelManagement: undefined;
  AgentHome: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AppNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Splash"
      screenOptions={{ headerShown: false, animation: 'slide_from_right' }}
    >
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="RoleSelection" component={RoleSelectionScreen} />
      <Stack.Screen name="CustomerAuth" component={CustomerAuthScreen} />
      <Stack.Screen name="CustomerHome" component={CustomerHomeScreen} />
      <Stack.Screen name="ParcelManagement" component={ParcelManagementScreen} />
      <Stack.Screen name="AgentHome" component={AgentHomeScreen} />
    </Stack.Navigator>
  );
}
