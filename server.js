const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

const API_KEY = "ASHX_SECRET";

let servers = [];

// ---------------- AUTO UPDATE FROM SCRIPT ----------------
app.post("/api/update", (req, res) => {
    const {
        name,
        ip,
        port,
        players,
        currentMap,
        nextMap,
        status,
        key
    } = req.body;

    // 🔐 AUTH
    if (key !== API_KEY) {
        return res.status(403).json({ error: "Unauthorized" });
    }

    if (!ip || !port) {
        return res.status(400).json({ error: "Missing data" });
    }

    const existing = servers.find(s => s.ip === ip && s.port === port);

    if (existing) {
        existing.name = name || existing.name;
        existing.players = (players !== undefined) ? players : existing.players;

        // 🔥 NEW FIELDS
        existing.currentMap = currentMap || existing.currentMap;
        existing.nextMap = nextMap || existing.nextMap;
        existing.status = status || "online";

        existing.lastSeen = Date.now();
    } else {
        servers.push({
            name: name || "Unknown Server",
            ip,
            port,
            players: players || 0,

            // 🔥 NEW DATA
            currentMap: currentMap || "-",
            nextMap: nextMap || "-",
            status: status || "online",

            lastSeen: Date.now()
        });
    }

    res.json({ success: true });
});

// ---------------- GET SERVERS ----------------
app.get("/api/servers", (req, res) => {
    const now = Date.now();

    const updated = servers.map(s => {
        const isAlive = (now - s.lastSeen) < 15000; // 15 sec timeout

        return {
            ...s,
            status: isAlive ? "online" : "offline"
        };
    });

    res.json(updated);
});

// ---------------- FRONTEND ----------------
app.use(express.static(path.join(__dirname, "public")));

// ---------------- START ----------------
app.listen(3000, () => {
    console.log("🚀 Web running on port 3000");
}); 

