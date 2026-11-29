const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 8080;

const BYPASS_API_KEY = (
  process.env.BYPASS_API_KEY ||
  "dby_3db6dc54c59b5cfa32a905b18ff4cfe63163d43ddc77c707"
).trim();

const BYPASS_API_URL = (
  process.env.BYPASS_API_URL || "https://deltabypass.com/api/bypass"
).trim();

app.use(express.json());
app.use(express.static(__dirname));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.get("/health", (req, res) => {
  res.json({ ok: true, port: PORT });
});

app.post("/api/bypass", async (req, res) => {
  try {
    const rawUrl = typeof req.body?.url === "string" ? req.body.url.trim() : "";

    if (!rawUrl) {
      return res.status(400).json({ error: "Lütfen geçerli bir link gir." });
    }

    let parsedTarget;
    try {
      parsedTarget = new URL(rawUrl);
    } catch {
      return res.status(400).json({ error: "Link formatı geçersiz (http/https ile başlamalı)." });
    }

    if (!["http:", "https:"].includes(parsedTarget.protocol)) {
      return res.status(400).json({ error: "Sadece http ve https linkleri desteklenir." });
    }

    const targetEndpoint = new URL(BYPASS_API_URL);
    targetEndpoint.searchParams.set("url", rawUrl);
    targetEndpoint.searchParams.set("api_key", BYPASS_API_KEY);
    targetEndpoint.searchParams.set("key", BYPASS_API_KEY);

    const headers = {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "User-Agent": "LFS-Hub-Bypass/1.0",
      "x-api-key": BYPASS_API_KEY,
      "api-key": BYPASS_API_KEY,
      "Authorization": `Bearer ${BYPASS_API_KEY}`
    };

    const apiResponse = await fetch(targetEndpoint.toString(), {
      method: "POST",
      headers,
      body: JSON.stringify({
        url: rawUrl,
        apiKey: BYPASS_API_KEY,
        api_key: BYPASS_API_KEY,
        key: BYPASS_API_KEY
      })
    });

    const contentType = apiResponse.headers.get("content-type") || "";
    let payload;

    if (contentType.includes("application/json")) {
      payload = await apiResponse.json();
    } else {
      const text = await apiResponse.text();
      try {
        payload = JSON.parse(text);
      } catch {
        payload = { raw: text };
      }
    }

    if (!apiResponse.ok) {
      const apiMessage =
        payload?.message ||
        payload?.error ||
        payload?.raw ||
        `API hatası (${apiResponse.status})`;

      return res.status(apiResponse.status).json({
        error: `Hata oluştu (${apiResponse.status}): ${apiMessage}`,
        details: payload
      });
    }

    const result =
      payload?.result ||
      payload?.bypassed ||
      payload?.destination ||
      payload?.url ||
      payload?.key ||
      payload?.data ||
      payload;

    return res.json({
      success: true,
      result,
      raw: payload
    });
  } catch (err) {
    console.error("Bypass isteği hatası:", err);
    return res.status(500).json({
      error: `Sunucu hatası: ${err.message}`
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Çalışıyor: ${PORT}`);
});
