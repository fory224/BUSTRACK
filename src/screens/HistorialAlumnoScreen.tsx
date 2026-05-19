import { collection, getDocs, orderBy, query, where } from "firebase/firestore";
import { useEffect, useState } from "react";
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { db } from "../../src/services/firebase";
import { useIdioma } from "../../src/services/IdiomaContext";

export default function HistorialAlumnoScreen({ navigation, route }: any) {
  const { alumno } = route.params;
  const { t, idioma } = useIdioma();
  const [historial, setHistorial] = useState<any[]>([]);
  const [stats, setStats] = useState({ asistencias: 0, ausencias: 0 });

  useEffect(() => {
    obtenerHistorial();
  }, []);

  const obtenerHistorial = async () => {
    const q = query(
      collection(db, "historial"),
      where("alumnoId", "==", alumno.id),
      orderBy("fecha", "desc"),
    );
    const snapshot = await getDocs(q);
    const lista = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    setHistorial(lista);
    const asistencias = lista.filter((h: any) => h.asiste).length;
    const ausencias = lista.filter((h: any) => !h.asiste).length;
    setStats({ asistencias, ausencias });
  };

  const formatearFecha = (timestamp: any) => {
    if (!timestamp) return "";
    const fecha = timestamp.toDate();
    return fecha.toLocaleDateString(idioma === "en" ? "en-US" : "es-MX", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        {alumno.foto ? (
          <Image source={{ uri: alumno.foto }} style={styles.foto} />
        ) : (
          <View style={styles.fotoVacia}>
            <Text style={styles.fotoInicial}>{alumno.nombre[0]}</Text>
          </View>
        )}
        <Text style={styles.titulo}>{alumno.nombre}</Text>
        <Text style={styles.subtitulo}>{alumno.direccion}</Text>
      </View>

      <View style={styles.stats}>
        <View style={styles.statCard}>
          <Text style={[styles.statNumero, { color: "#1D9E75" }]}>
            {stats.asistencias}
          </Text>
          <Text style={styles.statLabel}>
            {t("historialAlumno", "asistencias")}
          </Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statNumero, { color: "#D85A30" }]}>
            {stats.ausencias}
          </Text>
          <Text style={styles.statLabel}>
            {t("historialAlumno", "ausencias")}
          </Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumero}>{historial.length}</Text>
          <Text style={styles.statLabel}>
            {t("historialAlumno", "totalRegistros")}
          </Text>
        </View>
      </View>

      <FlatList
        style={styles.lista}
        data={historial}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <View style={styles.vacio}>
            <Text style={styles.vacioTexto}>
              {t("historialAlumno", "vacio")}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardInfo}>
              <Text style={styles.cardFecha}>{formatearFecha(item.fecha)}</Text>
            </View>
            <View
              style={[
                styles.badge,
                item.asiste ? styles.badgeAsiste : styles.badgeNoAsiste,
              ]}
            >
              <Text style={styles.badgeTexto}>
                {item.asiste
                  ? t("historialAlumno", "asistio")
                  : t("historialAlumno", "noAsistio")}
              </Text>
            </View>
          </View>
        )}
      />

      <TouchableOpacity
        style={styles.botonVolver}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.botonTexto}>{t("historialAlumno", "volver")}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#2C3E50" },
  header: { padding: 40, paddingBottom: 20, alignItems: "center" },
  foto: { width: 80, height: 80, borderRadius: 40, marginBottom: 12 },
  fotoVacia: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#1D9E75",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  fotoInicial: { color: "white", fontSize: 32, fontWeight: "bold" },
  titulo: { fontSize: 24, fontWeight: "bold", color: "white", marginBottom: 4 },
  subtitulo: { fontSize: 14, color: "white", opacity: 0.7 },
  stats: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginBottom: 16,
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },
  statNumero: { fontSize: 28, fontWeight: "bold", color: "white" },
  statLabel: {
    fontSize: 11,
    color: "white",
    opacity: 0.7,
    marginTop: 4,
    textAlign: "center",
  },
  lista: { flex: 1, marginHorizontal: 16 },
  vacio: { alignItems: "center", marginTop: 40 },
  vacioTexto: { color: "white", opacity: 0.5, fontSize: 16 },
  card: {
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardInfo: { flex: 1 },
  cardFecha: { color: "white", opacity: 0.8, fontSize: 13 },
  badge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  badgeAsiste: { backgroundColor: "#1D9E75" },
  badgeNoAsiste: { backgroundColor: "#D85A30" },
  badgeTexto: { color: "white", fontWeight: "bold", fontSize: 12 },
  botonVolver: {
    backgroundColor: "#1D9E75",
    margin: 16,
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  botonTexto: { color: "white", fontSize: 16, fontWeight: "bold" },
});
