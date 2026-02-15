import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { FaUserPlus, FaChartLine, FaSignOutAlt, FaBrain, FaUsers, FaRobot } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import '../index.css';

const Sidebar = () => {
    const { logout } = useAuth();
    const location = useLocation();

    const isActiveLink = (path) => {
        if (path === '/') return location.pathname === '/';

        // Handle query parameters
        if (path.includes('?')) {
            return location.pathname + location.search === path;
        }

        // Special handling for /add-patient to avoid matching when tab=scan
        if (path === '/add-patient') {
            return location.pathname === '/add-patient' && location.search !== '?tab=scan';
        }

        return location.pathname.startsWith(path);
    };

    const navItems = [
        { path: '/', name: 'Dashboard', icon: <FaChartLine size={20} /> },
        { path: '/add-patient', name: 'Add Patient', icon: <FaUserPlus size={20} /> },
        { path: '/add-patient?tab=scan', name: 'Smart Scan DO', icon: <FaBrain size={20} /> },
        { path: '/reports', name: 'Reports Analytics', icon: <FaChartLine size={20} /> },
        { path: '/patients', name: 'Patients', icon: <FaUsers size={20} /> },
    ];

    return (
        <aside className="sidebar">
            <div className="logo-container">
                <div style={{
                    width: '40px',
                    height: '40px',
                    background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                    borderRadius: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 4px 10px rgba(37, 99, 235, 0.3)'
                }}>
                    <FaBrain size={24} color="white" />
                </div>
                <span className="logo-text">ChronoScan AI</span>
            </div>

            <nav className="nav-links">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={() =>
                            isActiveLink(item.path) ? 'nav-item active' : 'nav-item'
                        }
                    >
                        {item.icon}
                        <span>{item.name}</span>
                    </NavLink>
                ))}
            </nav>

            <button onClick={logout} className="logout-btn">
                <FaSignOutAlt />
                <span>Sign Out</span>
            </button>
        </aside>
    );
};

export default Sidebar;
