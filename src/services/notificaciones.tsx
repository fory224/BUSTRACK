import * as Notifications from "expo-notifications";

export async function enviarNotificacionConductor(mensaje: string) {
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== "granted") return;

  await Notifications.scheduleNotificationAsync({
    content: {
      title: "BusTrack — Cambio en ruta",
      body: mensaje,
      sound: true,
    },
    trigger: null,
  });
}
