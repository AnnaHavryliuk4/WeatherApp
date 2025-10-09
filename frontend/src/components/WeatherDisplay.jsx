import React from 'react';

export default function WeatherDisplay({ weatherData }) {
    if (!weatherData) {
        return <p className="info-message">Введіть місто для отримання прогнозу.</p>;
    }

    const { name, main, weather, wind } = weatherData;

    if (!name || !main || !weather || weather.length === 0) {
        return <p className="error-message">Неправильний формат даних про погоду.</p>;
    }

    // Основні дані
    const temp = Math.round(main.temp);
    const description = weather[0].description;
    const iconCode = weather[0].icon;
    const iconUrl = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;

    return (
        <div className="weather-card">
            <h2>Погода у місті {name}</h2>

            <div className="weather-main-info">
                <img src={iconUrl} alt={description} className="weather-icon" />
                <span className="temperature">{temp}°C</span>
            </div>

            <p className="description">{description}</p>

            <div className="details">
                <p>
                    Відчувається як: {Math.round(main.feels_like)}°C
                </p>
                <p>
                    Вологість: {main.humidity}%
                </p>
                {wind && (
                    <p>
                        Швидкість вітру: {wind.speed.toFixed(1)} м/с
                    </p>
                )}
                <p>
                    Макс./Мін. темп.: {Math.round(main.temp_max)}°C / {Math.round(main.temp_min)}°C
                </p>
            </div>
        </div>
    );
}