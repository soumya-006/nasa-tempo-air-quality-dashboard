import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icon issue with webpack
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});


const Map = () => {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const [pollutant, setPollutant] = useState('pm25'); // Default pollutant
  const [aqiData, setAqiData] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  const cities = {
    bangalore: { lat: 12.9716, lng: 77.5946, name: 'Bangalore' },
    chennai: { lat: 13.0827, lng: 80.2707, name: 'Chennai' },
    pune: { lat: 18.5204, lng: 73.8567, name: 'Pune' },
    mumbai: { lat: 19.0760, lng: 72.8777, name: 'Mumbai' },
    hyderabad: { lat: 17.3850, lng: 78.4867, name: 'Hyderabad' },
  };
  
  const pollutants = [
      { id: 'pm25', name: 'PM2.5' },
      { id: 'pm10', name: 'PM10' },
      { id: 'o3', name: 'Ozone (O₃)' },
      { id: 'no2', name: 'NO₂' },
      { id: 'co', name: 'CO' },
  ];

  // Fetch data for all cities
  useEffect(() => {
    const fetchAllAqiData = async () => {
      setIsLoading(true);
      const data = {};
      const requests = Object.keys(cities).map(city =>
        fetch(`https://api.waqi.info/feed/${city}/?token=YOUR_API_KEY_HERE`)
          .then(res => res.json())
          .then(result => {
            if (result.status === 'ok') {
              data[city] = result.data;
            }
          })
      );
      await Promise.all(requests);
      setAqiData(data);
      setIsLoading(false);
    };
    fetchAllAqiData();
  }, []);

  // Initialize map
  useEffect(() => {
    if (!mapRef.current) {
      mapRef.current = L.map(mapContainerRef.current).setView([17.0, 78.0], 5); // Centered on India
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(mapRef.current);
    }
  }, []);

  // Update markers when data or pollutant changes
  useEffect(() => {
    if (mapRef.current && !isLoading) {
        // Clear existing markers
        mapRef.current.eachLayer(layer => {
            if (layer instanceof L.Marker) {
                mapRef.current.removeLayer(layer);
            }
        });

      Object.entries(cities).forEach(([cityId, cityDetails]) => {
        const data = aqiData[cityId];
        if (data && data.iaqi && data.iaqi[pollutant]) {
          const value = data.iaqi[pollutant].v;
          const aqi = data.aqi;
          const marker = L.marker([cityDetails.lat, cityDetails.lng]).addTo(mapRef.current);
          marker.bindPopup(
            `<b>${cityDetails.name}</b><br>
             Overall AQI: ${aqi}<br>
             ${pollutants.find(p=>p.id === pollutant).name}: ${value}`
          );
        }
      });
    }
  }, [aqiData, pollutant, isLoading, cities]);


  return (
    <div>
        <h1 className="text-3xl font-bold text-sky-800 mb-4">Live Pollution Map</h1>
        <div className="flex flex-wrap items-center bg-white p-3 rounded-lg shadow-md mb-4 gap-4">
            <span className="font-semibold text-gray-700">Select Pollutant:</span>
            <div className="flex flex-wrap gap-2">
                {pollutants.map(p => (
                    <button 
                        key={p.id} 
                        onClick={() => setPollutant(p.id)}
                        className={`px-4 py-2 text-sm font-medium rounded-full transition-colors ${pollutant === p.id ? 'bg-sky-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-sky-200'}`}
                    >
                        {p.name}
                    </button>
                ))}
            </div>
        </div>
      <div ref={mapContainerRef} style={{ height: '600px', width: '100%' }} className="rounded-lg shadow-lg" />
       {isLoading && <p className="text-center mt-4">Loading map data...</p>}
       <p className="text-xs text-gray-500 mt-2">Note: You need to replace "YOUR_API_KEY_HERE" in the code with a valid key from <a href="https://aqicn.org/data-platform/token/" className="text-sky-600 hover:underline">aqicn.org</a> for the map to fetch data.</p>
    </div>
  );
};

export default Map;
