import React, { useState } from "react";
import axios from "axios";
import WeatherInput from "./components/WeatherInput";
import WeatherDisplay from "./components/WeatherDisplay";
import "./App.css";

export default function App() {
    const [weather, setWeather] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const getWeather = async (city) => {
        setLoading(true);
        setError(null);

        try {
            const res = await axios.get(`http://localhost:5000/api/weather?city=${city}`);
            setWeather(res.data.data);
        } catch (e) {
            console.error(e);

            let errorMessage = "Unknown error. Check the backend console.";
            if (e.response?.status === 404) {
                errorMessage = `City "${city}" not found.`;
            } else if (e.code === 'ERR_NETWORK' || e.message.includes('5000')) {
                errorMessage = "Connection error. Check if the backend is running on http://localhost:5000.";
            } else {
                errorMessage = e.message;
            }

            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="app-container">
            <header>
                <h1>Прогноз Погоди 🌤️</h1>
            </header>
            <main>
                <WeatherInput onSearch={getWeather} />

                {loading && <p className="loading-message">Завантаження...</p>}
                {error && <p className="error-message">{error}</p>}

                {weather && <WeatherDisplay weatherData={weather} />}

            </main>
        </div>
    );
}
