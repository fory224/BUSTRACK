import { signOut } from "firebase/auth";
import {
  Timestamp,
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  updateDoc,
  where,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { auth, db } from "../../src/services/firebase";
import { useIdioma } from "../../src/services/IdiomaContext";
import { enviarNotificacionConductor } from "../../src/services/notificaciones";

export default function PadresScreen({ navigation }: any) {
  const { t } = useIdioma();
  const [alumnos, setAlumnos] = useState<any[]>([]);
  const [horaPermitida, setHoraPermitida] = useState(true);
  const [horaLimiteTexto, setHoraLimiteTexto] = useState("7:00");

  useEffect(() => {
    obtenerAlumnos();
    verificarHora();
  }, []);

  const verificarHora = async () => {
    const docRef = doc(db, "configuracion", "horario");
    const snapshot = await getDoc(docRef);
    if (snapshot.exists()) {
      const data = snapshot.data();
      const horaL = data.horaLimite;
      const minutosL = data.minutosLimite;
      setHoraLimiteTexto(`${horaL}:${String(minutosL).padStart(2, "0")}`);
      const ahora = new Date();
      const totalMinutos = ahora.getHours() * 60 + ahora.getMinutes();
      const limite = horaL * 60 + minutosL;
      setHoraPermitida(totalMinutos <= limite);
    }
  };

  const obtenerAlumnos = async () => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    const q = query(collection(db, "alumnos"), where("padreUid", "==", uid));
    const snapshot = await getDocs(q);
    const lista = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    setAlumnos(lista);
  };

  const toggleAsistencia = async (alumno: any) => {
    if (!horaPermitida) {
      Alert.alert(
        t("padres", "horaLimiteSuperada"),
        `${t("padres", "horaLimiteSuperada")} ${horaLimiteTexto}`,
      );
      return;
    }
    const nuevoEstado = !alumno.asiste;
    const mensaje = nuevoEstado
      ? `${alumno.nombre} ${t("padres", "marcadoAsiste")}`
      : `${alumno.nombre} ${t("padres", "marcadoNoAsiste")}`;

    await updateDoc(doc(db, "alumnos", alumno.id), { asiste: nuevoEstado });
    await addDoc(collection(db, "historial"), {
      alumnoId: alumno.id,
      alumnoNombre: alumno.nombre,
      asiste: nuevoEstado,
      fecha: Timestamp.now(),
    });
    await enviarNotificacionConductor(
      nuevoEstado
        ? `${alumno.nombre} ahora ASISTE — actualiza tu ruta`
        : `${alumno.nombre} NO asistirá hoy — se quitó de la ruta`,
    );
    Alert.alert(t("padres", "actualizado"), mensaje);
    obtenerAlumnos();
  };

  const cerrarSesion = async () => {
    await signOut(auth);
    navigation.navigate("Login");
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.titulo}>{t("padres", "titulo")}</Text>
        <Text style={styles.subtitulo}>{t("padres", "subtitulo")}</Text>
      </View>

      {!horaPermitida ? (
        <View style={styles.avisoHora}>
          <Text style={styles.avisoTexto}>
            {t("padres", "horaLimiteSuperada")} {horaLimiteTexto}
          </Text>
        </View>
      ) : (
        <View style={styles.avisoOk}>
          <Text style={styles.avisoOkTexto}>
            {t("padres", "horaLimite")} {horaLimiteTexto}
          </Text>
        </View>
      )}

      <FlatList
        style={styles.lista}
        data={alumnos}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <View style={styles.vacio}>
            <Text style={styles.vacioTexto}>{t("padres", "sinAlumnos")}</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.alumnoCard}>
            <View style={styles.alumnoFotoContainer}>
              {item.foto ? (
                <Image source={{ uri: item.foto }} style={styles.alumnoFoto} />
              ) : (
                <View style={styles.alumnoFotoVacia}>
                  <Text style={styles.alumnoFotoInicial}>{item.nombre[0]}</Text>
                </View>
              )}
            </View>
            <View style={styles.alumnoInfo}>
              <Text style={styles.alumnoNombre}>{item.nombre}</Text>
              <Text style={styles.alumnoDireccion}>{item.direccion}</Text>
            </View>
            <TouchableOpacity
              style={[
                styles.botonEstado,
                item.asiste ? styles.asiste : styles.noAsiste,
                !horaPermitida && styles.botonDesactivado,
              ]}
              onPress={() => toggleAsistencia(item)}
            >
              <Text style={styles.botonEstadoTexto}>
                {item.asiste ? t("padres", "asiste") : t("padres", "noAsiste")}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      />

      <TouchableOpacity
        style={styles.botonBus}
        onPress={() => navigation.navigate("BusPadreScreen")}
      >
        <Text style={styles.botonTexto}>{t("padres", "verBus")}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.botonCerrar} onPress={cerrarSesion}>
        <Text style={styles.botonTexto}>{t("padres", "cerrarSesion")}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#1D9E75" },
  header: { padding: 40, paddingBottom: 20, alignItems: "center" },
  titulo: { fontSize: 28, fontWeight: "bold", color: "white", marginBottom: 4 },
  subtitulo: { fontSize: 16, color: "white", opacity: 0.8 },
  avisoHora: {
    backgroundColor: "#D85A30",
    margin: 16,
    padding: 12,
    borderRadius: 10,
  },
  avisoTexto: { color: "white", textAlign: "center", fontWeight: "bold" },
  avisoOk: {
    backgroundColor: "rgba(0,0,0,0.2)",
    margin: 16,
    padding: 12,
    borderRadius: 10,
  },
  avisoOkTexto: { color: "white", textAlign: "center" },
  lista: { flex: 1, marginHorizontal: 16 },
  vacio: { alignItems: "center", marginTop: 40 },
  vacioTexto: {
    color: "white",
    opacity: 0.7,
    fontSize: 15,
    textAlign: "center",
  },
  alumnoCard: {
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  alumnoFotoContainer: { marginRight: 12 },
  alumnoFoto: { width: 52, height: 52, borderRadius: 26 },
  alumnoFotoVacia: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#085041",
    alignItems: "center",
    justifyContent: "center",
  },
  alumnoFotoInicial: { color: "white", fontSize: 22, fontWeight: "bold" },
  alumnoInfo: { flex: 1 },
  alumnoNombre: { color: "white", fontSize: 16, fontWeight: "bold" },
  alumnoDireccion: { color: "white", opacity: 0.7, fontSize: 13, marginTop: 2 },
  botonEstado: {
    padding: 10,
    borderRadius: 8,
    minWidth: 90,
    alignItems: "center",
  },
  asiste: { backgroundColor: "#085041" },
  noAsiste: { backgroundColor: "#D85A30" },
  botonDesactivado: { opacity: 0.4 },
  botonEstadoTexto: { color: "white", fontWeight: "bold", fontSize: 13 },
  botonBus: {
    backgroundColor: "#085041",
    margin: 16,
    marginBottom: 8,
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  botonCerrar: {
    backgroundColor: "#D85A30",
    margin: 16,
    marginTop: 4,
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  botonTexto: { color: "white", fontSize: 16, fontWeight: "bold" },
});
