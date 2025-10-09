import React, { useState } from 'react';
export default function WeatherInput({ onSearch }) {
    const [city, setCity] = useState('');

    const handleSearch = () => {
        if (city.trim()) {
            onSearch(city);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    };

    return (
        <div className="weather-input-container">
            <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Введіть назву міста..."
                className="city-input"
            />
            <button onClick={handleSearch} className="search-button">
                Показати Погоду
            </button>
        </div>
    );
}
