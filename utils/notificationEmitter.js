import { getIO } from "./socket.js";

export const emitNotification = (notification) => {
  if (!notification) return;

  try {
    const io = getIO();
    io.emit("notification_created", { notification });
  } catch (err) {
    console.warn("Notification emit skipped:", err.message);
  }
};

