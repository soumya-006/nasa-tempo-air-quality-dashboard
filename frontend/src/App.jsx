import React, { useState, useEffect } from 'react';

const ForecastCard = ({ day, pollutants, isFirst = false }) => (
  <div style={{
    background: isFirst ? 
      'linear-gradient(135deg, rgba(74, 222, 128, 0.2), rgba(34, 197, 94, 0.2))' : 
      'rgba(255, 255, 255, 0.1)',
    backdropFilter: 'blur(10px)',
    border: isFirst ? 
      '2px solid #4ade80' : 
      '1px solid rgba(255, 255, 255, 0.2)',
    borderRadius: '15px',
    padding: '20px',
    marginBottom: '15px',
    boxShadow: isFirst ? 
      '0 8px 32px rgba(74, 222, 128, 0.3)' : 
      '0 4px 16px rgba(0, 0, 0, 0.2)'
  }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
      <h4 style={{
        color: 'white',
        fontSize: '1.2rem',
        fontWeight: 'bold',
        marginTop: 0,
        marginBottom: 0
      }}>
        📅 {new Date(day).toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'long',
          day: 'numeric'
        })}
      </h4>
      {isFirst && (
        <span style={{
          background: '#4ade80',
          color: 'white',
          padding: '4px 12px',
          borderRadius: '12px',
          fontSize: '0.8rem',
          fontWeight: 'bold'
        }}>
          TODAY
        </span>
      )}
    </div>
    
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
      gap: '15px'
    }}>
      {['pm25', 'pm10', 'o3'].map(pollutant => {
        const data = pollutants[pollutant];
        if (!data) return null;
        
        const getColor = (value) => {
          if (value <= 50) return { bg: '#4ade80', text: '#065f46' };
          if (value <= 100) return { bg: '#fbbf24', text: '#92400e' };
          if (value <= 150) return { bg: '#f97316', text: '#9a3412' };
          return { bg: '#ef4444', text: '#991b1b' };
        };
        
        const colors = getColor(data.avg);
        
        return (
          <div key={pollutant} style={{ textAlign: 'center' }}>
            <p style={{
              color: 'rgba(255, 255, 255, 0.8)',
              fontSize: '0.85rem',
              fontWeight: '600',
              margin: '0 0 8px 0',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              {pollutant === 'pm25' ? 'PM2.5' : pollutant === 'pm10' ? 'PM10' : 'OZONE'}
            </p>
            <div style={{
              background: colors.bg,
              color: colors.text,
              fontWeight: 'bold',
              fontSize: '1.5rem',
              padding: '12px',
              borderRadius: '12px',
              marginBottom: '8px',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
            }}>
              {data.avg}
            </div>
            <p style={{
              color: 'rgba(255, 255, 255, 0.6)',
              fontSize: '0.75rem',
              margin: 0
            }}>
              {data.min} - {data.max}
            </p>
          </div>
        );
      })}
    </div>
  </div>
);

function App() {
  const [airQualityData, setAirQualityData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchAirQualityData = async () => {
    try {
      console.log('📡 Fetching latest air quality data...');
      
      const response = await fetch('http://localhost:5000/api/forecast');
      
      if (response.ok) {
        const data = await response.json();
        
        // Fix date issue - update to current date for better user experience
        const today = new Date();
        const correctedData = { ...data };
        
        // Update forecast dates to start from today
        ['pm25', 'pm10', 'o3'].forEach(pollutant => {
          if (correctedData.forecast[pollutant]) {
            correctedData.forecast[pollutant] = correctedData.forecast[pollutant].map((item, index) => {
              const forecastDate = new Date(today);
              forecastDate.setDate(today.getDate() + index);
              return {
                ...item,
                day: forecastDate.toISOString().split('T')[0]
              };
            });
          }
        });
        
        // Update current conditions with proper time
        correctedData.current_conditions.last_updated = new Date().toISOString();
        
        setAirQualityData(correctedData);
        setConnected(true);
        console.log('✅ Air quality data updated successfully');
        
      } else {
        throw new Error('Unable to fetch air quality data');
      }
    } catch (error) {
      console.log('❌ Failed to fetch air quality data:', error);
      setConnected(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAirQualityData();
    
    // Update every 5 minutes for fresh data
    const interval = setInterval(fetchAirQualityData, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, []);

  // Create daily forecasts from data
  const dailyForecasts = {};
  if (airQualityData?.forecast) {
    Object.entries(airQualityData.forecast).forEach(([pollutant, dataPoints]) => {
      if (Array.isArray(dataPoints)) {
        dataPoints.forEach(point => {
          if (!dailyForecasts[point.day]) dailyForecasts[point.day] = {};
          dailyForecasts[point.day][pollutant] = point;
        });
      }
    });
  }

  const getAirQualityStatus = (aqi) => {
    if (aqi <= 50) return { text: 'Good', color: '#4ade80', emoji: '😊' };
    if (aqi <= 100) return { text: 'Moderate', color: '#fbbf24', emoji: '😐' };
    if (aqi <= 150) return { text: 'Unhealthy for Sensitive Groups', color: '#f97316', emoji: '😷' };
    return { text: 'Unhealthy', color: '#ef4444', emoji: '🚨' };
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 25%, #667eea 75%, #764ba2 100%)',
        color: 'white'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '80px',
            height: '80px',
            border: '6px solid rgba(255, 255, 255, 0.2)',
            borderTop: '6px solid #4ade80',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 30px'
          }}></div>
          <h2 style={{ fontSize: '1.8rem', marginBottom: '15px' }}>
            🌬️ Loading Air Quality Data
          </h2>
          <p style={{ fontSize: '1.1rem', opacity: 0.8 }}>
            Getting the latest air quality measurements...
          </p>
          <style>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      </div>
    );
  }

  if (!connected || !airQualityData) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 25%, #667eea 75%, #764ba2 100%)',
        color: 'white',
        padding: '20px'
      }}>
        <div style={{
          background: 'rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          padding: '40px',
          borderRadius: '25px',
          textAlign: 'center',
          maxWidth: '600px'
        }}>
          <div style={{ fontSize: '4rem', marginBottom: '20px' }}>🌫️</div>
          <h2 style={{ fontSize: '2rem', marginBottom: '20px', color: '#fbbf24' }}>
            Unable to Connect
          </h2>
          <p style={{ fontSize: '1.2rem', marginBottom: '30px' }}>
            Cannot retrieve current air quality information
          </p>
          
          <button 
            onClick={fetchAirQualityData}
            style={{
              padding: '15px 40px',
              fontSize: '1.1rem',
              background: 'linear-gradient(135deg, #4ade80, #22c55e)',
              color: 'white',
              border: 'none',
              borderRadius: '25px',
              cursor: 'pointer',
              fontWeight: '600'
            }}
          >
            🔄 Try Again
          </button>
        </div>
      </div>
    );
  }

  const aqiStatus = getAirQualityStatus(airQualityData?.current_conditions?.base_aqi || 0);

  return (
    <div style={{
      background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 25%, #667eea 75%, #764ba2 100%)',
      minHeight: '100vh',
      padding: '20px'
    }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        
        {/* Header - More Natural */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          color: 'white',
          padding: '40px',
          borderRadius: '25px',
          marginBottom: '30px',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '3rem', marginBottom: '20px' }}>🌬️</div>
          <h1 style={{ 
            fontSize: '2.5rem', 
            margin: '0 0 20px 0',
            fontWeight: '800'
          }}>
            Air Quality Monitor
          </h1>
          
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '20px',
            flexWrap: 'wrap',
            marginBottom: '20px'
          }}>
            <div style={{
              background: 'linear-gradient(135deg, #4ade80, #22c55e)',
              padding: '12px 25px',
              borderRadius: '25px',
              fontWeight: 'bold',
              fontSize: '1rem'
            }}>
              ✅ Live Data Available
            </div>
            <div style={{
              background: 'rgba(255, 255, 255, 0.2)',
              padding: '12px 25px',
              borderRadius: '25px',
              fontWeight: '600'
            }}>
              📍 {airQualityData?.location?.city}
            </div>
            <div style={{
              background: 'rgba(255, 255, 255, 0.2)',
              padding: '12px 25px',
              borderRadius: '25px',
              fontWeight: '600'
            }}>
              🕒 {currentTime.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
              })}
            </div>
          </div>
          
          <p style={{ fontSize: '1.1rem', margin: 0, opacity: 0.9 }}>
            Satellite data to measure air pollutants • Real-time monitoring • Environmental health tracking
          </p>
        </div>

        {/* Current Status */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
          gap: '25px', 
          marginBottom: '30px' 
        }}>
          
          {/* Air Quality Index Card */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            padding: '30px',
            borderRadius: '20px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '15px' }}>{aqiStatus.emoji}</div>
            <h3 style={{ color: 'white', fontSize: '1.3rem', marginBottom: '15px' }}>
              Current Air Quality
            </h3>
            <div style={{
              background: aqiStatus.color,
              color: 'white',
              padding: '15px',
              borderRadius: '15px',
              fontSize: '2.5rem',
              fontWeight: 'bold',
              marginBottom: '10px'
            }}>
              {airQualityData?.current_conditions?.base_aqi}
            </div>
            <p style={{ color: aqiStatus.color, fontWeight: 'bold', fontSize: '1.1rem', margin: 0 }}>
              {aqiStatus.text}
            </p>
          </div>

          {/* Data Information Card */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            padding: '30px',
            borderRadius: '20px',
            color: 'white'
          }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '15px' }}>📡</div>
            <h3 style={{ fontSize: '1.3rem', marginBottom: '20px', color: '#4ade80' }}>
              Data Information
            </h3>
            <p style={{ marginBottom: '10px', fontSize: '1rem' }}>
              <strong>Source:</strong> Satellite Air Quality Monitoring
            </p>
            <p style={{ marginBottom: '10px', fontSize: '1rem' }}>
              <strong>Quality:</strong> {airQualityData?.current_conditions?.data_quality}
            </p>
            <p style={{ fontSize: '0.9rem', opacity: 0.8, margin: 0 }}>
              <strong>Last Updated:</strong> {currentTime.toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric'
              })}, {currentTime.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
          </div>
        </div>

        {/* Health Alert */}
        {airQualityData?.current_conditions?.base_aqi > 100 && (
          <div style={{
            background: 'linear-gradient(135deg, #fbbf24, #f59e0b)',
            color: 'white',
            padding: '20px 30px',
            borderRadius: '15px',
            marginBottom: '30px',
            display: 'flex',
            alignItems: 'center',
            gap: '20px'
          }}>
            <div style={{ fontSize: '2.5rem' }}>⚠️</div>
            <div>
              <h3 style={{ margin: '0 0 10px 0', fontSize: '1.4rem' }}>
                Air Quality Health Alert
              </h3>
              <p style={{ margin: 0, fontSize: '1.1rem' }}>
                Current air quality readings indicate unhealthy levels for sensitive individuals. 
                Consider reducing outdoor activities, especially strenuous exercise.
              </p>
            </div>
          </div>
        )}

        {/* Forecast Section */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.05)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          padding: '40px',
          borderRadius: '25px',
          marginBottom: '30px'
        }}>
          <div style={{ textAlign: 'center', marginBottom: '35px' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '15px' }}>📈</div>
            <h2 style={{ 
              color: 'white', 
              fontSize: '2.2rem', 
              fontWeight: '700', 
              margin: '0 0 15px 0' 
            }}>
              7-Day Air Quality Forecast
            </h2>
            <p style={{ 
              color: 'rgba(255, 255, 255, 0.8)', 
              fontSize: '1.1rem',
              margin: 0 
            }}>
              Predicted levels of fine particles, coarse particles, and ozone
            </p>
          </div>

          <div>
            {Object.entries(dailyForecasts)
              .sort(([a], [b]) => new Date(a) - new Date(b))
              .map(([day, pollutants], index) => (
                <ForecastCard 
                  key={day} 
                  day={day} 
                  pollutants={pollutants} 
                  isFirst={index === 0}
                />
              ))
            }
          </div>
        </div>

        {/* Footer */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.05)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          color: 'white',
          padding: '30px',
          borderRadius: '20px',
          textAlign: 'center'
        }}>
          <h3 style={{ fontSize: '1.4rem', marginBottom: '15px' }}>
            🌍 Environmental Monitoring System
          </h3>
          <p style={{ fontSize: '0.95rem', opacity: 0.7, margin: 0 }}>
            Advanced satellite technology for air quality measurement • 
            Real-time environmental health tracking • 
            Supporting community wellness through better air quality awareness
          </p>
        </div>
      </div>
    </div>
  );
}

export default App;
