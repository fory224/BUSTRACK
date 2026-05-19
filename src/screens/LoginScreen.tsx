import { signInWithEmailAndPassword } from "firebase/auth";
import { useState } from "react";
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { auth } from "../../src/services/firebase";
import { useIdioma } from "../../src/services/IdiomaContext";

export default function LoginScreen({ navigation }: any) {
  const { idioma, cambiarIdioma, t } = useIdioma();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [rol, setRol] = useState("padre");

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", t("login", "errorCampos"));
      return;
    }
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      if (rol === "conductor") {
        navigation.navigate("Conductor");
      } else if (rol === "admin") {
        navigation.navigate("Admin");
      } else {
        navigation.navigate("Padres");
      }
    } catch (error) {
      Alert.alert("Error", t("login", "errorCredenciales"));
    }
    setLoading(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.selectorIdioma}>
        <TouchableOpacity
          style={[styles.idiomaBoton, idioma === "es" && styles.idiomaActivo]}
          onPress={() => cambiarIdioma("es")}
        >
          <Text
            style={[
              styles.idiomaTexto,
              idioma === "es" && styles.idiomaTextoActivo,
            ]}
          >
            ES
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.idiomaBoton, idioma === "en" && styles.idiomaActivo]}
          onPress={() => cambiarIdioma("en")}
        >
          <Text
            style={[
              styles.idiomaTexto,
              idioma === "en" && styles.idiomaTextoActivo,
            ]}
          >
            EN
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.titulo}>{t("login", "titulo")}</Text>
      <Text style={styles.subtitulo}>{t("login", "subtitulo")}</Text>

      <View style={styles.selectorRol}>
        <TouchableOpacity
          style={[styles.rolBoton, rol === "padre" && styles.rolActivo]}
          onPress={() => setRol("padre")}
        >
          <Text
            style={[styles.rolTexto, rol === "padre" && styles.rolTextoActivo]}
          >
            {t("login", "padre")}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.rolBoton, rol === "conductor" && styles.rolActivo]}
          onPress={() => setRol("conductor")}
        >
          <Text
            style={[
              styles.rolTexto,
              rol === "conductor" && styles.rolTextoActivo,
            ]}
          >
            {t("login", "conductor")}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.rolBoton, rol === "admin" && styles.rolActivo]}
          onPress={() => setRol("admin")}
        >
          <Text
            style={[styles.rolTexto, rol === "admin" && styles.rolTextoActivo]}
          >
            {t("login", "admin")}
          </Text>
        </TouchableOpacity>
      </View>

      <TextInput
        style={styles.input}
        placeholder={t("login", "correo")}
        placeholderTextColor="#999"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <TextInput
        style={styles.input}
        placeholder={t("login", "contrasena")}
        placeholderTextColor="#999"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <TouchableOpacity style={styles.boton} onPress={handleLogin}>
        <Text style={styles.botonTexto}>
          {loading ? t("login", "entrando") : t("login", "entrar")}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1D9E75",
    alignItems: "center",
    justifyContent: "center",
    padding: 30,
  },
  selectorIdioma: {
    position: "absolute",
    top: 50,
    right: 20,
    flexDirection: "row",
    backgroundColor: "rgba(0,0,0,0.2)",
    borderRadius: 20,
    padding: 3,
  },
  idiomaBoton: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 },
  idiomaActivo: { backgroundColor: "white" },
  idiomaTexto: {
    color: "rgba(255,255,255,0.7)",
    fontWeight: "bold",
    fontSize: 13,
  },
  idiomaTextoActivo: { color: "#1D9E75" },
  titulo: { fontSize: 32, fontWeight: "bold", color: "white", marginBottom: 8 },
  subtitulo: { fontSize: 16, color: "white", opacity: 0.8, marginBottom: 30 },
  selectorRol: {
    flexDirection: "row",
    backgroundColor: "rgba(0,0,0,0.2)",
    borderRadius: 10,
    padding: 4,
    marginBottom: 24,
    width: "100%",
  },
  rolBoton: { flex: 1, padding: 12, borderRadius: 8, alignItems: "center" },
  rolActivo: { backgroundColor: "white" },
  rolTexto: {
    color: "rgba(255,255,255,0.7)",
    fontWeight: "bold",
    fontSize: 15,
  },
  rolTextoActivo: { color: "#1D9E75" },
  input: {
    width: "100%",
    backgroundColor: "white",
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    marginBottom: 15,
  },
  boton: {
    width: "100%",
    backgroundColor: "#085041",
    borderRadius: 10,
    padding: 15,
    alignItems: "center",
    marginTop: 10,
  },
  botonTexto: { color: "white", fontSize: 18, fontWeight: "bold" },
});
