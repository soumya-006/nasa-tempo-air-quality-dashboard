import React from 'react';
import { NavLink } from 'react-router-dom';

const Navbar = () => {
  return (
    <nav className="bg-white shadow-md">
      <div className="container mx-auto px-6 py-4 flex justify-between items-center">
        <div className="text-2xl font-bold text-gray-800">
          <NavLink to="/">AirQuality</NavLink>
        </div>
        <div>
          <ul className="flex space-x-6 items-center">
            <li>
              <NavLink
                to="/"
                className={({ isActive }) =>
                  `text-gray-600 hover:text-blue-600 transition-colors ${isActive ? 'font-bold text-blue-600' : ''}`
                }
              >
                Home
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/dashboard"
                className={({ isActive }) =>
                  `text-gray-600 hover:text-blue-600 transition-colors ${isActive ? 'font-bold text-blue-600' : ''}`
                }
              >
                Dashboard
              </NavLink>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

