import React from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const HistoricalChart = ({ forecast }) => {
  // We'll use the forecast data for the chart, as the API provides this structure.
  if (!forecast || Object.keys(forecast).length === 0) {
    return <p className="text-center text-gray-500">Chart data is not available.</p>;
  }

  // Assuming 'o3', 'pm10', 'pm25' are the pollutants we want to chart
  const pollutants = ['o3', 'pm10', 'pm25'];
  const forecastData = pollutants.reduce((acc, pollutant) => {
    if (forecast[pollutant]) {
      acc[pollutant] = forecast[pollutant];
    }
    return acc;
  }, {});
  
  if (Object.keys(forecastData).length === 0) {
      return <p className="text-center text-gray-500">No forecast data to display in chart.</p>;
  }

  const labels = forecastData[Object.keys(forecastData)[0]].map(day => 
    new Date(day.day).toLocaleDateString('en-US', { weekday: 'short' })
  );

  const datasets = Object.entries(forecastData).map(([pollutant, dataPoints], index) => {
    const colors = [
      { border: 'rgb(75, 192, 192)', bg: 'rgba(75, 192, 192, 0.5)' },
      { border: 'rgb(255, 159, 64)', bg: 'rgba(255, 159, 64, 0.5)' },
      { border: 'rgb(54, 162, 235)', bg: 'rgba(54, 162, 235, 0.5)' },
    ];
    return {
      label: `${pollutant.toUpperCase()} Forecast (Avg)`,
      data: dataPoints.map(d => d.avg),
      borderColor: colors[index % colors.length].border,
      backgroundColor: colors[index % colors.length].bg,
      fill: true,
      tension: 0.4,
    };
  });

  const data = {
    labels,
    datasets,
  };
  
  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: '7-Day Pollutant Forecast',
      },
    },
    scales: {
        y: {
            beginAtZero: true,
            title: {
                display: true,
                text: 'Average Concentration'
            }
        }
    }
  };

  return <Line options={options} data={data} />;
};

export default HistoricalChart;

