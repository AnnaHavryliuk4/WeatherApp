import express from "express";
import cors from "cors";
import fetch from "node-fetch";
import sqlite3 from "sqlite3";
import { open } from "sqlite";
import fs from "fs/promises";
import path from "path";

const API_KEY = "57e44f4363f4f1957a6ad93ab4f0e3d3";
const app = express();
app.use(cors());
app.use(express.json());

const LOG_FILE_PATH = path.resolve(process.cwd(), "search_log.txt");
const DB_FILE_PATH = path.resolve(process.cwd(), "weather.db");

let db;

(async () => {
    try {
        db = await open({
            filename: DB_FILE_PATH,
            driver: sqlite3.Database,
        });

        await db.exec(`
            CREATE TABLE IF NOT EXISTS Weather (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                city TEXT,
                json TEXT,
                display TEXT,
                date TEXT
            )
        `);
        console.log("Database initialized and 'Weather' table ensured.");

    } catch (error) {
        console.error("Error initializing database:", error);
    }
})();

app.get("/api/weather", async (req, res) => {
    const city = req.query.city;
    if (!city) return res.status(400).json({ error: "City required" });

    let data;
    let display;
    const timestamp = new Date().toISOString();

    try {
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
            city
        )}&appid=${API_KEY}&units=metric&lang=ua`;

        const r = await fetch(url);
        data = await r.json();

        if (data.cod && data.cod !== 200) {
            return res.status(data.cod).json({ error: data.message });
        }

        display = `Місто: ${data.name}, Температура: ${data.main.temp} °C, Погода: ${data.weather[0].description}`;

        await db.run(
            "INSERT INTO Weather (city, json, display, date) VALUES (?, ?, ?, ?)",
            [city, JSON.stringify(data), display, timestamp]
        );

        const logEntry = `[${timestamp}] Місто: ${city}. Результат: ${display}\n`;

        try {
            await fs.appendFile(LOG_FILE_PATH, logEntry, 'utf8');
            console.log(`Успішний запис у лог: ${city}`);
        } catch (fileError) {
            console.error(`ПОМИЛКА ЗАПИСУ У ФАЙЛ ${LOG_FILE_PATH}:`, fileError.message);
        }

        res.json({ data, display });
    } catch (e) {
        console.error("Backend fetch error:", e);
        res.status(500).json({ error: e.message });
    }
});

app.get("/api/history", async (_, res) => {
    try {
        const rows = await db.all("SELECT * FROM Weather ORDER BY id DESC");
        res.json(rows);
    } catch (error) {
        console.error("Error fetching history:", error);
        res.status(500).json({ error: "Could not retrieve history." });
    }
});


app.listen(5000, () => console.log("✅ Backend on http://localhost:5000"));
