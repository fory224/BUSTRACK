import { signOut } from "firebase/auth";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { useEffect, useState } from "react";
import {
  FlatList, StyleSheet, Text, TouchableOpacity, View,
} from "react-native";
import { auth, db } from "../../src/services/firebase";
import { useIdioma } from "../../src/services/IdiomaContext";

export default function HistorialScreen({ navigation }: any) {
  const { t, idioma } = useIdioma();
  const [historial, setHistorial] = useState<any[]>([]);

  useEffect(() => {
    obtenerHistorial();
  }, []);

  const obtenerHistorial = async () => {
    const q = query(collection(db, "historial"), orderBy("fecha", "desc"));
    const snapshot = await getDocs(q);
    const lista = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    setHistorial(lista);
  };

  const formatearFecha = (timestamp: any) => {
    if (!timestamp) return "";
    const fecha = timestamp.toDate();
    return fecha.toLocaleDateString(idioma === "en" ? "en-US" : "es-MX", {
      day: "2-digit", month: "short", year: "numeric",
      hour: "2-digit", minute: "2-digit",
    });
  };

  const cerrarSesion = async () => {
    await signOut(auth);
    navigation.navigate("Login");
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.titulo}>{t("historial", "titulo")}</Text>
        <Text style={styles.subtitulo}>{t("historial", "subtitulo")}</Text>
      </View>

      <FlatList
        style={styles.lista}
        data={historial}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <View style={styles.vacio}>
            <Text style={styles.vacioTexto}>{t("historial", "vacio")}</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardInfo}>
              <Text style={styles.cardNombre}>{item.alumnoNombre}</Text>
              <Text style={styles.cardFecha}>{formatearFecha(item.fecha)}</Text>
            </View>
            <View style={[styles.badge, item.asiste ? styles.badgeAsiste : styles.badgeNoAsiste]}>
              <Text style={styles.badgeTexto}>
                {item.asiste ? t("historial", "asistio") : t("historial", "noAsistio")}
              </Text>
            </View>
          </View>
        )}
      />

      <TouchableOpacity style={styles.botonCerrar} onPress={cerrarSesion}>
        <Text style={styles.botonTexto}>{t("historial", "cerrarSesion")}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#2C3E50" },
  header: { padding: 40, paddingBottom: 20, alignItems: "center" },
  titulo: { fontSize: 28, fontWeight: "bold", color: "white", marginBottom: 4 },
  subtitulo: { fontSize: 16, color: "white", opacity: 0.8 },
  lista: { flex: 1, marginHorizontal: 16 },
  vacio: { alignItems: "center", marginTop: 40 },
  vacioTexto: { color: "white", opacity: 0.5, fontSize: 16 },
  card: {
    backgroundColor: "rgba(255,255,255,0.1)", borderRadius: 12,
    padding: 16, marginBottom: 10, flexDirection: "row",
    alignItems: "center", justifyContent: "space-between",
  },
  cardInfo: { flex: 1 },
  cardNombre: { color: "white", fontSize: 16, fontWeight: "bold" },
  cardFecha: { color: "white", opacity: 0.6, fontSize: 12, marginTop: 4 },
  badge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  badgeAsiste: { backgroundColor: "#1D9E75" },
  badgeNoAsiste: { backgroundColor: "#D85A30" },
  badgeTexto: { color: "white", fontWeight: "bold", fontSize: 12 },
  botonCerrar: {
    backgroundColor: "#D85A30", margin: 16, padding: 15,
    borderRadius: 10, alignItems: "center",
  },
  botonTexto: { color: "white", fontSize: 16, fontWeight: "bold" },
});