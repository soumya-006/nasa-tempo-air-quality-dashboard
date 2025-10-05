import React from 'react';

const ForecastList = ({ forecast }) => {
  if (!forecast || Object.keys(forecast).length === 0) {
    return <p style={{textAlign: 'center', color: '#666'}}>Loading forecast data...</p>;
  }

  const dailyForecasts = {};
  Object.entries(forecast).forEach(([pollutant, dataPoints]) => {
    dataPoints.forEach(point => {
      if (!dailyForecasts[point.day]) dailyForecasts[point.day] = {};
      dailyForecasts[point.day][pollutant] = point;
    });
  });

  const getAqiColor = (aqi) => {
    if (aqi <= 50) return '#dcfce7';
    if (aqi <= 100) return '#fef3c7'; 
    if (aqi <= 150) return '#fed7aa';
    return '#fecaca';
  };

  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: '1.5rem'}}>
      {Object.entries(dailyForecasts).map(([day, pollutants]) => (
        <div key={day} style={{
          backgroundColor: '#f9fafb', padding: '1.5rem', borderRadius: '12px',
          border: '1px solid #e5e7eb', boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <h4 style={{fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1rem', marginTop: 0}}>
            {new Date(day).toLocaleDateString('en-US', {weekday: 'long', month: 'short', day: 'numeric'})}
          </h4>
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '1.5rem', textAlign: 'center'}}>
            {['pm25', 'pm10', 'o3'].map(pollutant => pollutants[pollutant] && (
              <div key={pollutant}>
                <p style={{fontSize: '0.875rem', fontWeight: '600', color: '#6b7280', margin: '0 0 0.5rem 0'}}>
                  {pollutant.toUpperCase()}
                </p>
                <p style={{
                  fontWeight: 'bold', fontSize: '1.5rem', padding: '0.5rem', borderRadius: '8px',
                  backgroundColor: getAqiColor(pollutants[pollutant].avg),
                  color: pollutants[pollutant].avg <= 100 ? '#166534' : '#dc2626',
                  margin: '0 0 0.25rem 0'
                }}>
                  {pollutants[pollutant].avg}
                </p>
                <p style={{fontSize: '0.75rem', color: '#6b7280', margin: 0}}>
                  {pollutants[pollutant].min}-{pollutants[pollutant].max}
                </p>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ForecastList;
