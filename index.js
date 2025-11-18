// server.js
import http from "http";
import { initSocket } from "./utils/socket.js";
import { initApp } from "./start.js";
import dotenv from "dotenv";

dotenv.config();

const start = async () => {
  try {
    // Initialize express + DB
    const app = await initApp();

    // Create HTTP server
    const server = http.createServer(app);

    // Initialize socket.io server
    initSocket(server);

    // Railway assigns PORT automatically
    const PORT = process.env.PORT || 5000;

    server.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });

  } catch (err) {
    console.error("❌ Server start failed:", err);
    process.exit(1);
  }
};

start();
