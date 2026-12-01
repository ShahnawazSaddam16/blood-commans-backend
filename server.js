const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const dbConnection = require("./src/config/dbConnection");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");

const bloodRequestRoutes = require("./src/routes/blood-requestRoutes");
const HospitalLoginRoutes = require("./src/routes/HospitalRoutes/hospital-loginRoutes");
const HospitalbloodRequestRoutes = require("./src/routes/HospitalRoutes/blood-requestRoutes");
const BloodBankLoginRoutes = require("./src/routes/BloodBankRoutes/loginRoutes");
const BloodBankInventoryRoutes = require("./src/routes/BloodBankRoutes/inventoryRoute");

dotenv.config();

const app = express();
const Port = process.env.PORT || 5020;

// Middleware
app.use(helmet());
app.use(express.json());
app.use(cookieParser());
app.set("trust proxy", 1);

app.use(
  cors({
    origin: ["http://localhost:3000", "https://resume-ai.buttnetworks.com", "https://blood-commans.vercel.app"],
    credentials: true,
  }),
);

// Routes
app.get("/", async (req, res) => {
  res
    .status(200)
    .json({ success: true, message: "Server Running Successfully" });
});

app.use("/api/blood-requests", bloodRequestRoutes);
app.use("/api/hospital-auth", HospitalLoginRoutes);
app.use("/api/hospital-blood-request", HospitalbloodRequestRoutes);
app.use("/api/bloodbank-auth", BloodBankLoginRoutes);
app.use("/api/bloodbank-inventory", BloodBankInventoryRoutes);

// Mongoose connect
dbConnection();

app.listen(Port, (err) => {
  if (err) {
    console.error("❌❌ Error Connecting Server", err);
  } else {
    console.log(`✅✅ Server Running at http://localhost:${Port}`);
  }
});
