import { createNativeStackNavigator } from "@react-navigation/native-stack";
import AdminScreen from "../screens/AdminScreen";
import BusPadreScreen from "../screens/BusPadreScreen";
import ConductorScreen from "../screens/ConductorScreen";
import HistorialAlumnoScreen from "../screens/HistorialAlumnoScreen";
import HistorialScreen from "../screens/HistorialScreen";
import LoginScreen from "../screens/LoginScreen";
import PadresScreen from "../screens/PadresScreen";

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Login"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Padres" component={PadresScreen} />
      <Stack.Screen name="Conductor" component={ConductorScreen} />
      <Stack.Screen name="Admin" component={AdminScreen} />
      <Stack.Screen name="Historial" component={HistorialScreen} />
      <Stack.Screen name="HistorialAlumno" component={HistorialAlumnoScreen} />
      <Stack.Screen name="BusPadreScreen" component={BusPadreScreen} />
    </Stack.Navigator>
  );
}
