import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as api from '@/lib/weatherApi';
import { toast } from 'sonner';

const WeatherContext = createContext();

export function WeatherProvider({ children }) {
  const [currentWeather, setCurrentWeather] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [airQuality, setAirQuality] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [unit, setUnit] = useState('metric');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [apiKeyMissing, setApiKeyMissing] = useState(false);

  const fetchWeatherData = useCallback(async (lat, lon) => {
    setLoading(true);
    setError(null);
    setApiKeyMissing(false);
    try {
      const [weather, forecastData, aqiData] = await Promise.all([
        api.getCurrentWeather(lat, lon),
        api.getForecast(lat, lon),
        api.getAirQuality(lat, lon),
      ]);
      setCurrentWeather(weather);
      setForecast(forecastData);
      setAirQuality(aqiData);
    } catch (err) {
      const status = err?.response?.status;
      if (status === 503) {
        setApiKeyMissing(true);
      } else {
        setError(err?.response?.data?.detail || err.message || 'Failed to load weather');
        toast.error('Failed to load weather data');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const selectCity = useCallback(async (lat, lon) => {
    await fetchWeatherData(lat, lon);
  }, [fetchWeatherData]);

  const loadFavorites = useCallback(async () => {
    try {
      const data = await api.getFavorites();
      setFavorites(data);
    } catch {}
  }, []);

  const addFavorite = useCallback(async (cityData) => {
    try {
      const fav = await api.addFavorite(cityData);
      setFavorites(prev => {
        if (prev.find(f => f.id === fav.id)) return prev;
        return [...prev, fav];
      });
      toast.success(`${cityData.city_name} added to favorites`);
    } catch {
      toast.error('Failed to add favorite');
    }
  }, []);

  const removeFavorite = useCallback(async (id) => {
    try {
      await api.removeFavorite(id);
      setFavorites(prev => prev.filter(f => f.id !== id));
      toast.success('Removed from favorites');
    } catch {
      toast.error('Failed to remove favorite');
    }
  }, []);

  const toggleUnit = useCallback(() => {
    setUnit(u => u === 'metric' ? 'imperial' : 'metric');
  }, []);

  useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => fetchWeatherData(pos.coords.latitude, pos.coords.longitude),
        () => fetchWeatherData(51.5074, -0.1278)
      );
    } else {
      fetchWeatherData(51.5074, -0.1278);
    }
  }, [fetchWeatherData]);

  return (
    <WeatherContext.Provider value={{
      currentWeather, forecast, airQuality, favorites,
      unit, loading, error, apiKeyMissing,
      fetchWeatherData, selectCity, toggleUnit,
      addFavorite, removeFavorite,
    }}>
      {children}
    </WeatherContext.Provider>
  );
}

export const useWeather = () => useContext(WeatherContext);
