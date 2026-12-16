import "dotenv/config";

import app from "./app";
import { connectDB } from "./src/config/db";
import { seedRoles } from "./src/seed/seedRoles";
import { seedAdmin } from "./src/seed/seedAdmin";


const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await connectDB();
    await seedRoles();
    await seedAdmin();

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();