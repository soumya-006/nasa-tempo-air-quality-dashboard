import React, { useEffect, useState } from 'react';
import HistoricalChart from '../components/HistoricalChart';
import ForecastList from '../components/ForecastList';

const Dashboard = () => {
  const [airData, setAirData] = useState({});
  const [selectedCity, setSelectedCity] = useState('bangalore');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const targetCities = ['bangalore', 'chennai', 'pune', 'mumbai', 'hyderabad'];
  const apiKey = "YOUR_API_KEY_HERE"; // IMPORTANT: Replace with your WAQI API Key

  useEffect(() => {
    const fetchAirQualityData = async (city) => {
      try {
        const response = await fetch(`https://api.waqi.info/feed/${city}/?token=${apiKey}`);
        if (!response.ok) {
          throw new Error(`Failed to fetch data for ${city}. Status: ${response.status}`);
        }
        const data = await response.json();
        if (data.status !== 'ok') {
          throw new Error(`API error for ${city}: ${data.data}`);
        }
        return { [city]: data.data };
      } catch (err) {
        console.error(`Error fetching data for ${city}:`, err);
        return { [city]: { error: err.message } };
      }
    };

    const fetchAllData = async () => {
      setLoading(true);
      setError(null);
      const allDataPromises = targetCities.map(city => fetchAirQualityData(city));
      const allDataArray = await Promise.all(allDataPromises);
      const combinedData = Object.assign({}, ...allDataArray);
      setAirData(combinedData);
      setLoading(false);
    };

    fetchAllData();
  }, [apiKey]);

  const getAqiColor = (aqi) => {
    if (aqi <= 50) return 'bg-green-500 text-white';
    if (aqi <= 100) return 'bg-yellow-500 text-black';
    if (aqi <= 150) return 'bg-orange-500 text-white';
    if (aqi <= 200) return 'bg-red-500 text-white';
    if (aqi <= 300) return 'bg-purple-500 text-white';
    return 'bg-red-800 text-white';
  };

  const currentCityData = airData[selectedCity];

  return (
    <div className="container mx-auto p-4 md:p-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Air Quality Dashboard</h1>

      <div className="mb-6 flex flex-wrap gap-2">
        {targetCities.map(city => (
          <button
            key={city}
            onClick={() => setSelectedCity(city)}
            className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
              selectedCity === city
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-white text-gray-700 hover:bg-gray-200'
            }`}
          >
            {city.charAt(0).toUpperCase() + city.slice(1)}
          </button>
        ))}
      </div>

      {loading && <div className="text-center p-10">Loading city data...</div>}
      {!loading && currentCityData && currentCityData.error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
            <strong className="font-bold">Error!</strong>
            <span className="block sm:inline"> Could not load data for {selectedCity}. Please check your API key or try again later.</span>
        </div>
      )}
      
      {!loading && currentCityData && !currentCityData.error && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-1 bg-white p-6 rounded-lg shadow-lg">
            <h2 className="text-2xl font-bold text-gray-700 mb-2">{currentCityData.city?.name}</h2>
            <div className="flex items-center justify-center">
              <span className={`text-6xl font-bold p-4 rounded-lg ${getAqiColor(currentCityData.aqi)}`}>
                {currentCityData.aqi}
              </span>
            </div>
            <p className="text-center text-sm text-gray-500 mt-2">Live Air Quality Index</p>
            <div className="mt-4 border-t pt-4">
                <h3 className="font-semibold mb-2">Pollutant Details (μg/m³)</h3>
                <ul className="space-y-1 text-sm">
                    {currentCityData.iaqi && Object.entries(currentCityData.iaqi).map(([key, value]) => (
                        <li key={key} className="flex justify-between">
                            <span className="font-medium text-gray-600">{key.toUpperCase()}</span>
                            <span>{value.v.toFixed(1)}</span>
                        </li>
                    ))}
                </ul>
            </div>
          </div>

          <div className="md:col-span-2 bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-xl font-semibold text-gray-700 mb-4">Pollutant Forecast</h3>
            <ForecastList forecast={currentCityData.forecast?.daily} />
          </div>
          
          <div className="md:col-span-3 bg-white p-6 rounded-lg shadow-lg">
             <h3 className="text-xl font-semibold text-gray-700 mb-4">7-Day Forecast Chart</h3>
            <HistoricalChart forecast={currentCityData.forecast?.daily} />
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;

