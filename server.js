const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

const STATS_FILE = path.join(__dirname, "stats.json");

app.use(express.json());
app.use(express.static(__dirname));

function loadStats() {
  try {
    if (fs.existsSync(STATS_FILE)) {
      const raw = fs.readFileSync(STATS_FILE, "utf8");
      const parsed = JSON.parse(raw);
      return {
        siteVisits: Number(parsed.siteVisits) || 0,
        bypassRequests: Number(parsed.bypassRequests) || 0
      };
    }
  } catch (err) {
    console.error("Stats okuma hatasi:", err.message);
  }
  return { siteVisits: 0, bypassRequests: 0 };
}

function saveStats(stats) {
  try {
    fs.writeFileSync(STATS_FILE, JSON.stringify(stats, null, 2), "utf8");
  } catch (err) {
    console.error("Stats yazma hatasi:", err.message);
  }
}

let stats = loadStats();

// Siteye girenleri say
app.get(["/", "/index.html"], (req, res, next) => {
  stats.siteVisits += 1;
  saveStats(stats);
  next();
});

// Bypass endpoint
app.post("/api/bypass", async (req, res) => {
  const { url } = req.body || {};

  if (!url || typeof url !== "string") {
    return res.status(400).json({
      success: false,
      error: "Valid URL is required."
    });
  }

  stats.bypassRequests += 1;
  saveStats(stats);

  // Kendi bypass API / cozumleyici kodunu buraya baglayabilirsin
  return res.json({
    success: true,
    result: url
  });
});

// Anlik istatistikleri gormek icin: https://site-adresin/stats
app.get("/stats", (req, res) => {
  res.json({
    siteVisits: stats.siteVisits,
    bypassRequests: stats.bypassRequests
  });
});

app.listen(PORT, () => {
  console.log(`LFSHub server running on port ${PORT}`);
});
