import express from "express";
import { createServer as createViteServer } from "vite";
import { spawn } from "child_process";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API routes FIRST
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.post("/api/agent", (req, res) => {
    const pythonProcess = spawn("python3", ["main_graph.py"]);
    
    let dataString = "";
    let errorString = "";

    pythonProcess.stdout.on("data", (data) => {
      dataString += data.toString();
    });

    pythonProcess.stderr.on("data", (data) => {
      errorString += data.toString();
    });

    pythonProcess.on("close", (code) => {
      if (code !== 0) {
        console.error("Python script exited with code", code);
        console.error(errorString);
        return res.status(500).json({ error: "Python script failed", details: errorString });
      }
      try {
        const result = JSON.parse(dataString);
        res.json(result);
      } catch (e) {
        console.error("Failed to parse Python output:", dataString);
        res.status(500).json({ error: "Invalid JSON from Python script", output: dataString });
      }
    });

    // Send state to python script
    pythonProcess.stdin.write(JSON.stringify(req.body));
    pythonProcess.stdin.end();
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
