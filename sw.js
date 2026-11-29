const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(__dirname));

app.get("/sw.js", (req, res) => {
  res.type("application/javascript");
  res.sendFile(path.join(__dirname, "sw.js"));
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.post("/api/bypass", async (req, res) => {
  try {
    const { url } = req.body || {};
    if (!url || typeof url !== "string") {
      return res.status(400).json({ success: false, error: "URL is required." });
    }

    // Mevcut bypass endpoint/mantigin buradaysa buraya baglayabilirsin
    return res.status(501).json({
      success: false,
      error: "Bypass backend endpoint is not configured yet."
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`LFSHub running on port ${PORT}`);
});
