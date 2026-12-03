require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDb = require("./database");
const routes = require("./routes/routes");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Fivlia Market API is running");
});
app.use("/fivlia", routes);
app.use("/", routes);

const startServer = async () => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing. Set it in Backend/.env before starting the server.");
  }

  await connectDb();
  const port = process.env.PORT || 8090;
  const host = process.env.HOST || "0.0.0.0";
  const server = await new Promise((resolve, reject) => {
    const listener = app.listen(port, host, () => resolve(listener));
    listener.once("error", reject);
  });

  require("./jobs/index");
  console.log(`Server running at http://${host}:${port}`);
  return server;
};

if (require.main === module) {
  startServer().catch((error) => {
    console.error(`Failed to start server: ${error.message}`);
    process.exitCode = 1;
  });
}

module.exports = { app, startServer };
