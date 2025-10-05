import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="flex flex-col items-center justify-center h-[calc(100vh-80px)] text-center px-4">
      <h1 className="text-4xl md:text-6xl font-bold text-gray-800 mb-4">
        Welcome to the Air Quality Dashboard
      </h1>
      <p className="text-lg md:text-xl text-gray-600 mb-8 max-w-2xl">
        Monitor real-time air quality index (AQI) and detailed pollutant data for major cities in India. Make informed decisions for a healthier life.
      </p>
      <Link
        to="/dashboard"
        className="px-8 py-4 bg-blue-600 text-white font-semibold rounded-lg shadow-lg hover:bg-blue-700 transition-transform transform hover:scale-105"
      >
        Go to Dashboard
      </Link>
    </div>
  );
};

export default Home;

