import AppNavigator from "../../src/navigation/AppNavigator";
import { IdiomaProvider } from "../../src/services/IdiomaContext";

export default function Index() {
  return (
    <IdiomaProvider>
      <AppNavigator />
    </IdiomaProvider>
  );
}
