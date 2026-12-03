require("dotenv").config();

const express = require("express");
const cors = require("cors");
const turnoRoutes = require("./routes/turnoRoutes");

const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
  })
);

app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ mensaje: "Backend funcionando" });
});

app.use("/api", turnoRoutes);

module.exports = app;