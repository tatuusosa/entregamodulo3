const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const dataDir = path.join(__dirname, "data");
const ordenesPath = path.join(dataDir, "ordenes.json");

// Crear carpeta data si no existe
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir);
}

// Crear archivo ordenes.json si no existe
if (!fs.existsSync(ordenesPath)) {
  fs.writeFileSync(ordenesPath, "[]");
}

app.get("/", (req, res) => {
  res.send("Servidor de Distribuidora Luna funcionando");
});

app.post("/ordenes", (req, res) => {
  try {
    console.log("Llegó una orden:", req.body);

    const nuevaOrden = req.body;

    if (!nuevaOrden.usuario || !nuevaOrden.productos || nuevaOrden.productos.length === 0) {
      return res.status(400).json({
        mensaje: "Faltan datos para generar la orden"
      });
    }

    const orden = {
      id: Date.now(),
      usuario: nuevaOrden.usuario,
      productos: nuevaOrden.productos,
      total: nuevaOrden.total,
      fecha: new Date().toLocaleString()
    };

    const contenido = fs.readFileSync(ordenesPath, "utf-8");
    const ordenes = JSON.parse(contenido || "[]");

    ordenes.push(orden);

    fs.writeFileSync(ordenesPath, JSON.stringify(ordenes, null, 2));

    res.status(201).json({
      mensaje: "Orden generada correctamente",
      orden: orden
    });

  } catch (error) {
    console.error("Error en /ordenes:", error);

    res.status(500).json({
      mensaje: "Error interno del servidor al guardar la orden",
      error: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});