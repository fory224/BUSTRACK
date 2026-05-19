import * as ImagePicker from "expo-image-picker";
import { createUserWithEmailAndPassword, signOut } from "firebase/auth";
import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDoc,
    getDocs,
    setDoc,
    updateDoc,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import {
    Alert,
    FlatList,
    Image,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { auth, db } from "../../src/services/firebase";
import { useIdioma } from "../../src/services/IdiomaContext";

export default function AdminScreen({ navigation }: any) {
  const { t } = useIdioma();
  const [alumnos, setAlumnos] = useState<any[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalHoraVisible, setModalHoraVisible] = useState(false);
  const [modalEditarVisible, setModalEditarVisible] = useState(false);
  const [alumnoSeleccionado, setAlumnoSeleccionado] = useState<any>(null);
  const [horaLimite, setHoraLimite] = useState("7");
  const [minutosLimite, setMinutosLimite] = useState("0");
  const [nombre, setNombre] = useState("");
  const [direccion, setDireccion] = useState("");
  const [latitud, setLatitud] = useState("");
  const [longitud, setLongitud] = useState("");
  const [emailPadre, setEmailPadre] = useState("");
  const [passwordPadre, setPasswordPadre] = useState("");
  const [foto, setFoto] = useState<string | null>(null);
  const [editNombre, setEditNombre] = useState("");
  const [editDireccion, setEditDireccion] = useState("");
  const [editLatitud, setEditLatitud] = useState("");
  const [editLongitud, setEditLongitud] = useState("");
  const [editFoto, setEditFoto] = useState<string | null>(null);

  useEffect(() => {
    obtenerAlumnos();
    obtenerHoraLimite();
  }, []);

  const obtenerAlumnos = async () => {
    const snapshot = await getDocs(collection(db, "alumnos"));
    const lista = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    setAlumnos(lista);
  };

  const obtenerHoraLimite = async () => {
    const docRef = doc(db, "configuracion", "horario");
    const snapshot = await getDoc(docRef);
    if (snapshot.exists()) {
      const data = snapshot.data();
      setHoraLimite(String(data.horaLimite));
      setMinutosLimite(String(data.minutosLimite));
    }
  };

  const guardarHoraLimite = async () => {
    await setDoc(doc(db, "configuracion", "horario"), {
      horaLimite: parseInt(horaLimite),
      minutosLimite: parseInt(minutosLimite),
    });
    Alert.alert(
      "Listo",
      `${t("admin", "horaLimite")}: ${horaLimite}:${minutosLimite.padStart(2, "0")}`,
    );
    setModalHoraVisible(false);
  };

  const seleccionarFoto = async (setFotoFn: any) => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
      base64: true,
    });
    if (!result.canceled && result.assets[0]) {
      setFotoFn(`data:image/jpeg;base64,${result.assets[0].base64}`);
    }
  };

  const agregarAlumno = async () => {
    if (
      !nombre ||
      !direccion ||
      !latitud ||
      !longitud ||
      !emailPadre ||
      !passwordPadre
    ) {
      Alert.alert("Error", "Por favor llena todos los campos obligatorios");
      return;
    }
    if (passwordPadre.length < 6) {
      Alert.alert("Error", "La contraseña debe tener al menos 6 caracteres");
      return;
    }
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        emailPadre,
        passwordPadre,
      );
      const uid = userCredential.user.uid;
      await addDoc(collection(db, "alumnos"), {
        nombre,
        direccion,
        latitud: parseFloat(latitud),
        longitud: parseFloat(longitud),
        asiste: true,
        busId: "bus1",
        emailPadre,
        padreUid: uid,
        foto: foto || null,
      });
      await addDoc(collection(db, "usuarios"), {
        email: emailPadre,
        rol: "padre",
        uid,
        fechaCreacion: new Date(),
      });
      Alert.alert(
        "Listo",
        `${t("admin", "agregarAlumno")}\n${emailPadre}\n${passwordPadre}`,
      );
      setNombre("");
      setDireccion("");
      setLatitud("");
      setLongitud("");
      setEmailPadre("");
      setPasswordPadre("");
      setFoto(null);
      setModalVisible(false);
      obtenerAlumnos();
    } catch (error: any) {
      if (error.code === "auth/email-already-in-use") {
        Alert.alert("Error", "Este correo ya está registrado");
      } else {
        Alert.alert("Error", "No se pudo registrar el alumno");
      }
    }
  };

  const abrirEditar = (alumno: any) => {
    setAlumnoSeleccionado(alumno);
    setEditNombre(alumno.nombre);
    setEditDireccion(alumno.direccion);
    setEditLatitud(String(alumno.latitud));
    setEditLongitud(String(alumno.longitud));
    setEditFoto(alumno.foto || null);
    setModalEditarVisible(true);
  };

  const guardarEdicion = async () => {
    if (!editNombre || !editDireccion || !editLatitud || !editLongitud) {
      Alert.alert("Error", "Por favor llena todos los campos");
      return;
    }
    await updateDoc(doc(db, "alumnos", alumnoSeleccionado.id), {
      nombre: editNombre,
      direccion: editDireccion,
      latitud: parseFloat(editLatitud),
      longitud: parseFloat(editLongitud),
      foto: editFoto || null,
    });
    Alert.alert("Listo", "Datos actualizados correctamente");
    setModalEditarVisible(false);
    obtenerAlumnos();
  };

  const eliminarAlumno = (alumno: any) => {
    Alert.alert("Eliminar", `¿Eliminar a ${alumno.nombre}?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: async () => {
          await deleteDoc(doc(db, "alumnos", alumno.id));
          obtenerAlumnos();
        },
      },
    ]);
  };

  const cerrarSesion = async () => {
    await signOut(auth);
    navigation.navigate("Login");
  };

  const asistentes = alumnos.filter((a) => a.asiste).length;
  const ausentes = alumnos.filter((a) => !a.asiste).length;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.titulo}>{t("admin", "titulo")}</Text>
        <Text style={styles.subtitulo}>{t("admin", "subtitulo")}</Text>
      </View>

      <View style={styles.stats}>
        <View style={styles.statCard}>
          <Text style={styles.statNumero}>{alumnos.length}</Text>
          <Text style={styles.statLabel}>{t("admin", "total")}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statNumero, { color: "#1D9E75" }]}>
            {asistentes}
          </Text>
          <Text style={styles.statLabel}>{t("admin", "asisten")}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statNumero, { color: "#D85A30" }]}>
            {ausentes}
          </Text>
          <Text style={styles.statLabel}>{t("admin", "noAsisten")}</Text>
        </View>
        <TouchableOpacity
          style={styles.statCard}
          onPress={() => setModalHoraVisible(true)}
        >
          <Text style={styles.statNumero}>
            {horaLimite}:{minutosLimite.padStart(2, "0")}
          </Text>
          <Text style={styles.statLabel}>{t("admin", "horaLimite")}</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        style={styles.lista}
        data={alumnos}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.alumnoCard}
            onPress={() => abrirEditar(item)}
          >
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
              <Text style={styles.alumnoPadre}>{item.emailPadre}</Text>
              <View
                style={[
                  styles.badge,
                  item.asiste ? styles.badgeAsiste : styles.badgeNoAsiste,
                ]}
              >
                <Text style={styles.badgeTexto}>
                  {item.asiste
                    ? t("admin", "asistenHoy")
                    : t("admin", "noAsisteHoy")}
                </Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.botonEliminar}
              onPress={() => eliminarAlumno(item)}
            >
              <Text style={styles.botonEliminarTexto}>X</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity
        style={[styles.botonAgregar, { backgroundColor: "#2C3E50" }]}
        onPress={() => navigation.navigate("Historial")}
      >
        <Text style={styles.botonTexto}>{t("admin", "verHistorial")}</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.botonAgregar}
        onPress={() => setModalVisible(true)}
      >
        <Text style={styles.botonTexto}>{t("admin", "agregarAlumno")}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.botonCerrar} onPress={cerrarSesion}>
        <Text style={styles.botonTexto}>{t("admin", "cerrarSesion")}</Text>
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalFondo}>
          <ScrollView>
            <View style={styles.modalContenido}>
              <Text style={styles.modalTitulo}>Nuevo alumno</Text>
              <TouchableOpacity
                style={styles.fotoBoton}
                onPress={() => seleccionarFoto(setFoto)}
              >
                {foto ? (
                  <Image source={{ uri: foto }} style={styles.fotoPreview} />
                ) : (
                  <Text style={styles.fotoBotonTexto}>
                    + Foto del alumno (opcional)
                  </Text>
                )}
              </TouchableOpacity>
              <Text style={styles.seccionTitulo}>Datos del alumno</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Nombre completo"
                value={nombre}
                onChangeText={setNombre}
              />
              <TextInput
                style={styles.modalInput}
                placeholder="Dirección"
                value={direccion}
                onChangeText={setDireccion}
              />
              <TextInput
                style={styles.modalInput}
                placeholder="Latitud (ej: 42.2626)"
                value={latitud}
                onChangeText={setLatitud}
                keyboardType="numeric"
              />
              <TextInput
                style={styles.modalInput}
                placeholder="Longitud (ej: -71.8023)"
                value={longitud}
                onChangeText={setLongitud}
                keyboardType="numeric"
              />
              <Text style={styles.seccionTitulo}>Cuenta del padre</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Correo del padre"
                value={emailPadre}
                onChangeText={setEmailPadre}
                keyboardType="email-address"
                autoCapitalize="none"
              />
              <TextInput
                style={styles.modalInput}
                placeholder="Contraseña (mín. 6 caracteres)"
                value={passwordPadre}
                onChangeText={setPasswordPadre}
                secureTextEntry
              />
              <TouchableOpacity
                style={styles.botonGuardar}
                onPress={agregarAlumno}
              >
                <Text style={styles.botonTexto}>Registrar alumno</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.botonCancelar}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.botonCancelarTexto}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>

      <Modal visible={modalEditarVisible} animationType="slide" transparent>
        <View style={styles.modalFondo}>
          <ScrollView>
            <View style={styles.modalContenido}>
              <Text style={styles.modalTitulo}>Editar alumno</Text>
              <TouchableOpacity
                style={styles.fotoBoton}
                onPress={() => seleccionarFoto(setEditFoto)}
              >
                {editFoto ? (
                  <Image
                    source={{ uri: editFoto }}
                    style={styles.fotoPreview}
                  />
                ) : (
                  <Text style={styles.fotoBotonTexto}>
                    + Foto del alumno (opcional)
                  </Text>
                )}
              </TouchableOpacity>
              <TextInput
                style={styles.modalInput}
                placeholder="Nombre completo"
                value={editNombre}
                onChangeText={setEditNombre}
              />
              <TextInput
                style={styles.modalInput}
                placeholder="Dirección"
                value={editDireccion}
                onChangeText={setEditDireccion}
              />
              <TextInput
                style={styles.modalInput}
                placeholder="Latitud"
                value={editLatitud}
                onChangeText={setEditLatitud}
                keyboardType="numeric"
              />
              <TextInput
                style={styles.modalInput}
                placeholder="Longitud"
                value={editLongitud}
                onChangeText={setEditLongitud}
                keyboardType="numeric"
              />
              <TouchableOpacity
                style={[styles.botonGuardar, { backgroundColor: "#2C3E50" }]}
                onPress={() => {
                  setModalEditarVisible(false);
                  navigation.navigate("HistorialAlumno", {
                    alumno: alumnoSeleccionado,
                  });
                }}
              >
                <Text style={styles.botonTexto}>
                  Ver historial de asistencias
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.botonGuardar}
                onPress={guardarEdicion}
              >
                <Text style={styles.botonTexto}>Guardar cambios</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.botonCancelar}
                onPress={() => setModalEditarVisible(false)}
              >
                <Text style={styles.botonCancelarTexto}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>

      <Modal visible={modalHoraVisible} animationType="slide" transparent>
        <View style={styles.modalFondo}>
          <View style={styles.modalContenido}>
            <Text style={styles.modalTitulo}>{t("admin", "horaLimite")}</Text>
            <Text style={styles.modalSubtitulo}>
              Los padres solo podrán reportar ausencias antes de esta hora
            </Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Hora (0-23)"
              value={horaLimite}
              onChangeText={setHoraLimite}
              keyboardType="numeric"
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Minutos (0-59)"
              value={minutosLimite}
              onChangeText={setMinutosLimite}
              keyboardType="numeric"
            />
            <TouchableOpacity
              style={styles.botonGuardar}
              onPress={guardarHoraLimite}
            >
              <Text style={styles.botonTexto}>Guardar hora</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.botonCancelar}
              onPress={() => setModalHoraVisible(false)}
            >
              <Text style={styles.botonCancelarTexto}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#2C3E50" },
  header: { padding: 40, paddingBottom: 20, alignItems: "center" },
  titulo: { fontSize: 28, fontWeight: "bold", color: "white", marginBottom: 4 },
  subtitulo: { fontSize: 16, color: "white", opacity: 0.8 },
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
  statNumero: { fontSize: 22, fontWeight: "bold", color: "white" },
  statLabel: {
    fontSize: 11,
    color: "white",
    opacity: 0.7,
    marginTop: 4,
    textAlign: "center",
  },
  lista: { flex: 1, marginHorizontal: 16 },
  alumnoCard: {
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  alumnoFotoContainer: { marginRight: 12 },
  alumnoFoto: { width: 48, height: 48, borderRadius: 24 },
  alumnoFotoVacia: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#1D9E75",
    alignItems: "center",
    justifyContent: "center",
  },
  alumnoFotoInicial: { color: "white", fontSize: 20, fontWeight: "bold" },
  alumnoInfo: { flex: 1 },
  alumnoNombre: { color: "white", fontSize: 16, fontWeight: "bold" },
  alumnoDireccion: { color: "white", opacity: 0.7, fontSize: 13, marginTop: 2 },
  alumnoPadre: { color: "white", opacity: 0.5, fontSize: 11, marginTop: 2 },
  badge: {
    marginTop: 6,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  badgeAsiste: { backgroundColor: "#1D9E75" },
  badgeNoAsiste: { backgroundColor: "#D85A30" },
  badgeTexto: { color: "white", fontSize: 11, fontWeight: "bold" },
  botonEliminar: {
    backgroundColor: "#D85A30",
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  botonEliminarTexto: { color: "white", fontWeight: "bold", fontSize: 14 },
  botonAgregar: {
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
    marginTop: 8,
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  botonTexto: { color: "white", fontSize: 16, fontWeight: "bold" },
  modalFondo: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    padding: 20,
  },
  modalContenido: { backgroundColor: "white", borderRadius: 16, padding: 24 },
  modalTitulo: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 16,
    color: "#2C3E50",
  },
  modalSubtitulo: { fontSize: 13, color: "#888", marginBottom: 16 },
  seccionTitulo: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#2C3E50",
    marginBottom: 8,
    marginTop: 8,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    fontSize: 15,
  },
  fotoBoton: {
    borderWidth: 2,
    borderColor: "#ddd",
    borderStyle: "dashed",
    borderRadius: 10,
    padding: 20,
    alignItems: "center",
    marginBottom: 16,
  },
  fotoBotonTexto: { color: "#999", fontSize: 14 },
  fotoPreview: { width: 100, height: 100, borderRadius: 50 },
  botonGuardar: {
    backgroundColor: "#1D9E75",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 8,
  },
  botonCancelar: { padding: 12, alignItems: "center" },
  botonCancelarTexto: { color: "#999", fontSize: 15 },
});
