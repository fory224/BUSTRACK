import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  query,
  where
} from "firebase/firestore";
import { useEffect, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { auth, db } from "../../src/services/firebase";
import { useIdioma } from "../../src/services/IdiomaContext";

export default function BusPadreScreen({ navigation }: any) {
  const { t } = useIdioma();
  const [alumno, setAlumno] = useState<any>(null);
  const [alumnos, setAlumnos] = useState<any[]>([]);
  const [region, setRegion] = useState<any>(null);
  const [busUbicacion, setBusUbicacion] = useState<any>(null);

  useEffect(() => {
    obtenerAlumno();
    obtenerRuta();
    const unsub = onSnapshot(
      doc(db, "configuracion", "busUbicacion"),
      (snap) => {
        if (snap.exists()) {
          setBusUbicacion(snap.data());
        }
      },
    );
    return () => unsub();
  }, []);

  const obtenerAlumno = async () => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    const q = query(collection(db, "alumnos"), where("padreUid", "==", uid));
    const snapshot = await getDocs(q);
    if (!snapshot.empty) {
      const data = { id: snapshot.docs[0].id, ...snapshot.docs[0].data() };
      setAlumno(data);
      setRegion({
        latitude: (data as any).latitud,
        longitude: (data as any).longitud,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      });
    }
  };

  const obtenerRuta = async () => {
    const q = query(collection(db, "alumnos"), where("asiste", "==", true));
    const snapshot = await getDocs(q);
    const lista = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    setAlumnos(lista);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.titulo}>{t("busPadre", "titulo")}</Text>
        <Text style={styles.subtitulo}>
          {alumno
            ? `${t("busPadre", "tuParada")} — ${alumno.nombre}`
            : t("busPadre", "cargando")}
        </Text>
      </View>

      {region ? (
        <MapView style={styles.mapa} initialRegion={region}>
          {alumno && (
            <Marker
              coordinate={{
                latitude: alumno.latitud,
                longitude: alumno.longitud,
              }}
              title={alumno.nombre}
              description={t("busPadre", "tuParada")}
              pinColor="red"
            />
          )}
          {busUbicacion && (
            <Marker
              coordinate={{
                latitude: busUbicacion.latitude,
                longitude: busUbicacion.longitude,
              }}
              title={t("busPadre", "busEnCamino")}
              pinColor="blue"
            />
          )}
        </MapView>
      ) : (
        <View style={styles.mapaVacio}>
          <Text style={styles.mapaTexto}>{t("busPadre", "cargandoMapa")}</Text>
        </View>
      )}

      <View style={styles.infoCard}>
        <Text style={styles.infoTitulo}>{t("busPadre", "tuParada")}</Text>
        <Text style={styles.infoDireccion}>
          {alumno?.direccion || t("busPadre", "cargando")}
        </Text>
        <View
          style={[
            styles.badge,
            alumno?.asiste ? styles.badgeAsiste : styles.badgeNoAsiste,
          ]}
        >
          <Text style={styles.badgeTexto}>
            {alumno?.asiste
              ? t("busPadre", "hijoAsiste")
              : t("busPadre", "hijoNoAsiste")}
          </Text>
        </View>
        {busUbicacion ? (
          <Text style={styles.busTexto}>🚌 {t("busPadre", "busEnCamino")}</Text>
        ) : (
          <Text style={styles.busTexto}>
            ⏳ {t("busPadre", "sinUbicacion")}
          </Text>
        )}
      </View>

      <TouchableOpacity
        style={styles.botonVolver}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.botonTexto}>{t("busPadre", "volver")}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#1D9E75" },
  header: { padding: 40, paddingBottom: 20, alignItems: "center" },
  titulo: { fontSize: 28, fontWeight: "bold", color: "white", marginBottom: 4 },
  subtitulo: { fontSize: 16, color: "white", opacity: 0.8 },
  mapa: { flex: 1, margin: 16, borderRadius: 16 },
  mapaVacio: { flex: 1, alignItems: "center", justifyContent: "center" },
  mapaTexto: { color: "white", fontSize: 16 },
  infoCard: {
    backgroundColor: "rgba(0,0,0,0.2)",
    margin: 16,
    padding: 16,
    borderRadius: 12,
  },
  infoTitulo: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
  },
  infoDireccion: {
    color: "white",
    opacity: 0.8,
    fontSize: 14,
    marginBottom: 8,
  },
  busTexto: { color: "white", fontSize: 13, marginTop: 8, opacity: 0.9 },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  badgeAsiste: { backgroundColor: "#085041" },
  badgeNoAsiste: { backgroundColor: "#D85A30" },
  badgeTexto: { color: "white", fontWeight: "bold", fontSize: 12 },
  botonVolver: {
    backgroundColor: "#085041",
    margin: 16,
    marginTop: 4,
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  botonTexto: { color: "white", fontSize: 16, fontWeight: "bold" },
});
