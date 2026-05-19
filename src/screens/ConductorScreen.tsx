import * as Location from "expo-location";
import { signOut } from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { useEffect, useRef, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import MapView, { Marker, Polyline } from "react-native-maps";
import { auth, db } from "../../src/services/firebase";
import { useIdioma } from "../../src/services/IdiomaContext";

export default function ConductorScreen({ navigation }: any) {
  const { t } = useIdioma();
  const [location, setLocation] = useState<any>(null);
  const [alumnos, setAlumnos] = useState<any[]>([]);
  const [ruta, setRuta] = useState<any[]>([]);
  const [resumenRuta, setResumenRuta] = useState<string>("");
  const [paradaActual, setParadaActual] = useState<number>(0);
  const mapRef = useRef<any>(null);

  useEffect(() => {
    restablecerAsistencia();
    obtenerUbicacion();
  }, []);

  useEffect(() => {
    const intervalo = setInterval(() => {
      if (location) obtenerAlumnos(location);
    }, 30000);
    return () => clearInterval(intervalo);
  }, [location]);

  useEffect(() => {
    if (mapRef.current && alumnos.length > 0 && location) {
      const coords = [
        { latitude: location.latitude, longitude: location.longitude },
        ...alumnos.map((a: any) => ({
          latitude: a.latitud,
          longitude: a.longitud,
        })),
      ];
      setTimeout(() => {
        mapRef.current?.fitToCoordinates(coords, {
          edgePadding: { top: 50, right: 50, bottom: 50, left: 50 },
          animated: true,
        });
      }, 1000);
    }
  }, [alumnos, location]);

  const restablecerAsistencia = async () => {
    const hoy = new Date().toDateString();
    const docRef = doc(db, "configuracion", "ultimoReset");
    const snap = await getDoc(docRef);
    if (snap.exists() && snap.data().fecha === hoy) return;
    const snapshot = await getDocs(collection(db, "alumnos"));
    const batch = writeBatch(db);
    snapshot.docs.forEach((d) => {
      batch.update(d.ref, { asiste: true });
    });
    await batch.commit();
    await setDoc(docRef, { fecha: hoy });
    console.log("Asistencia restablecida para hoy:", hoy);
  };

  const obtenerUbicacion = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") return;
    const loc = await Location.getCurrentPositionAsync({});
    setLocation(loc.coords);
    obtenerAlumnos(loc.coords);

    await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        timeInterval: 5000,
        distanceInterval: 50,
      },
      async (nuevaUbicacion) => {
        setLocation(nuevaUbicacion.coords);
        obtenerAlumnos(nuevaUbicacion.coords);
        await setDoc(doc(db, "configuracion", "busUbicacion"), {
          latitude: nuevaUbicacion.coords.latitude,
          longitude: nuevaUbicacion.coords.longitude,
          timestamp: new Date(),
        });
      },
    );
  };

  const obtenerAlumnos = async (ubicacion: any) => {
    const q = query(collection(db, "alumnos"), where("asiste", "==", true));
    const snapshot = await getDocs(q);
    const lista = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    if (lista.length > 0) {
      await obtenerRuta(lista, ubicacion);
    } else {
      setAlumnos([]);
      setRuta([]);
      setResumenRuta("");
    }
  };

  const obtenerRuta = async (paradas: any[], ubicacionActual: any) => {
    try {
      setAlumnos(paradas);
      setParadaActual(0);
      setResumenRuta(`${paradas.length} ${t("conductor", "alumnos")}`);

      const puntos = [
        `${ubicacionActual.longitude},${ubicacionActual.latitude}`,
        ...paradas.map((p: any) => `${p.longitud},${p.latitud}`),
      ].join(";");

      const response = await fetch(
        `https://router.project-osrm.org/route/v1/driving/${puntos}?overview=full&geometries=geojson`,
      );
      const data = await response.json();

      if (data.routes && data.routes[0]) {
        const coords = data.routes[0].geometry.coordinates.map((c: any) => ({
          latitude: c[1],
          longitude: c[0],
        }));
        setRuta(coords);
        const minutos = Math.round(data.routes[0].duration / 60);
        const km = (data.routes[0].distance / 1000).toFixed(1);
        setResumenRuta(
          `${minutos} min · ${km} km · ${paradas.length} ${t("conductor", "alumnos")}`,
        );
      }
    } catch (error) {
      console.log("Error en ruta:", error);
      setAlumnos(paradas);
    }
  };

  const marcarParadaCompletada = () => {
    if (paradaActual < alumnos.length) {
      setParadaActual(paradaActual + 1);
    }
  };

  const cerrarSesion = async () => {
    await signOut(auth);
    navigation.navigate("Login");
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.titulo}>{t("conductor", "titulo")}</Text>
        <Text style={styles.subtitulo}>
          {alumnos.length} {t("conductor", "alumnos")}
        </Text>
        {resumenRuta ? <Text style={styles.resumen}>{resumenRuta}</Text> : null}
      </View>

      {location ? (
        <MapView
          ref={mapRef}
          style={styles.mapa}
          initialRegion={{
            latitude: location.latitude,
            longitude: location.longitude,
            latitudeDelta: 0.5,
            longitudeDelta: 0.5,
          }}
        >
          <Marker
            coordinate={{
              latitude: location.latitude,
              longitude: location.longitude,
            }}
            title="Tu ubicación"
            pinColor="blue"
          />
          {alumnos.map((alumno, index) => (
            <Marker
              key={alumno.id}
              coordinate={{
                latitude: alumno.latitud,
                longitude: alumno.longitud,
              }}
              title={`${index + 1}. ${alumno.nombre}`}
              description={alumno.direccion}
              pinColor={
                index < paradaActual
                  ? "gray"
                  : index === paradaActual
                    ? "red"
                    : "green"
              }
            />
          ))}
          {ruta.length > 0 && (
            <Polyline
              coordinates={ruta}
              strokeColor="#1D9E75"
              strokeWidth={4}
            />
          )}
        </MapView>
      ) : (
        <View style={styles.mapaVacio}>
          <Text style={styles.mapaTexto}>{t("conductor", "cargando")}</Text>
        </View>
      )}

      <FlatList
        style={styles.lista}
        data={alumnos}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <View
            style={[
              styles.alumnoItem,
              index < paradaActual && styles.alumnoCompletado,
              index === paradaActual && styles.alumnoActual,
            ]}
          >
            <View style={styles.alumnoNumero}>
              <Text style={styles.numeroTexto}>{index + 1}</Text>
            </View>
            <View style={styles.alumnoInfo}>
              <Text style={styles.alumnoNombre}>{item.nombre}</Text>
              <Text style={styles.alumnoDireccion}>{item.direccion}</Text>
            </View>
            {index < paradaActual && <Text style={styles.checkTexto}>✓</Text>}
          </View>
        )}
      />

      {paradaActual < alumnos.length && alumnos.length > 0 && (
        <TouchableOpacity
          style={styles.botonParada}
          onPress={marcarParadaCompletada}
        >
          <Text style={styles.botonTexto}>
            ✓ {t("conductor", "recoger")} {alumnos[paradaActual]?.nombre}
          </Text>
        </TouchableOpacity>
      )}

      {paradaActual === alumnos.length && alumnos.length > 0 && (
        <View style={styles.botonParada}>
          <Text style={styles.botonTexto}>
            🎉 {t("conductor", "completada")}
          </Text>
        </View>
      )}

      <TouchableOpacity style={styles.botonCerrar} onPress={cerrarSesion}>
        <Text style={styles.botonTexto}>{t("conductor", "cerrarSesion")}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#085041" },
  header: { padding: 40, paddingBottom: 20, alignItems: "center" },
  titulo: { fontSize: 28, fontWeight: "bold", color: "white", marginBottom: 4 },
  subtitulo: { fontSize: 16, color: "white", opacity: 0.8 },
  resumen: { fontSize: 14, color: "#9FE1CB", marginTop: 4, fontWeight: "bold" },
  mapa: { height: 280, margin: 16, borderRadius: 16 },
  mapaVacio: { height: 280, alignItems: "center", justifyContent: "center" },
  mapaTexto: { color: "white", fontSize: 16 },
  lista: { flex: 1, marginHorizontal: 16 },
  alumnoItem: {
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    flexDirection: "row",
    alignItems: "center",
  },
  alumnoActual: {
    backgroundColor: "rgba(216,90,48,0.4)",
    borderWidth: 1,
    borderColor: "#D85A30",
  },
  alumnoCompletado: { opacity: 0.4 },
  alumnoNumero: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#1D9E75",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  numeroTexto: { color: "white", fontWeight: "bold", fontSize: 13 },
  alumnoInfo: { flex: 1 },
  alumnoNombre: { color: "white", fontSize: 16, fontWeight: "bold" },
  alumnoDireccion: { color: "white", opacity: 0.7, fontSize: 13, marginTop: 2 },
  checkTexto: { color: "#1D9E75", fontSize: 20, fontWeight: "bold" },
  botonParada: {
    backgroundColor: "#1D9E75",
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
