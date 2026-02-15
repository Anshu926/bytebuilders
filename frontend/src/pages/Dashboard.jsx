import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { FaUser, FaSearch, FaNotesMedical, FaHeartbeat } from 'react-icons/fa';
import '../index.css';

const Dashboard = () => {
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();
    const [searchTerm, setSearchTerm] = useState('');
    const [stats, setStats] = useState({ totalPatients: 0, tumorCounts: {} });

    useEffect(() => {
        fetchPatients();
        fetchStats();
    }, []);

    const fetchPatients = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/patients/scans');
            setPatients(res.data);
        } catch (error) {
            console.error("Error fetching patients", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/patients/dashboard-stats');
            setStats(res.data);
        } catch (error) {
            console.error("Error fetching stats:", error);
        }
    };

    const filteredPatients = patients.filter(p =>
        p.patient_name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="animate-fade-in">
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                <div>
                    <h1 className="text-gradient" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Dashboard</h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>
                        Welcome back, <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>{user?.username}</span>
                    </p>
                </div>

                <div className="search-container">
                    <FaSearch className="search-icon" />
                    <input
                        type="text"
                        placeholder="Search patients..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input"
                    />
                </div>
            </header>

            {/* Quick Stats Row - Placeholder for visual balance if stats aren't fully ready, or use existing stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
                <div className="stat-card">
                    <div style={{ padding: '1rem', borderRadius: '50%', background: 'rgba(37, 99, 235, 0.1)', color: 'var(--primary)' }}>
                        <FaUser size={24} />
                    </div>
                    <div>
                        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Total Patients</p>
                        <h3 style={{ margin: 0, fontSize: '1.5rem' }}>{patients.length}</h3>
                    </div>
                </div>
                <div className="stat-card">
                    <div style={{ padding: '1rem', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' }}>
                        <FaHeartbeat size={24} />
                    </div>
                    <div>
                        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Normal Scans</p>
                        <h3 style={{ margin: 0, fontSize: '1.5rem' }}>
                            {patients.filter(p => p.prediction === 'Normal' || p.prediction === 'No Tumor').length}
                        </h3>
                    </div>
                </div>
                <div className="stat-card">
                    <div style={{ padding: '1rem', borderRadius: '50%', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--error)' }}>
                        <FaNotesMedical size={24} />
                    </div>
                    <div>
                        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Critical Cases</p>
                        <h3 style={{ margin: 0, fontSize: '1.5rem' }}>
                            {patients.filter(p => p.prediction !== 'Normal' && p.prediction !== 'No Tumor').length}
                        </h3>
                    </div>
                </div>
            </div>

            <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>Recent Scans</h2>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
                    <div style={{ display: 'inline-block', width: '2rem', height: '2rem', border: '3px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                    <p style={{ marginTop: '1rem' }}>Loading patient data...</p>
                    <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
                </div>
            ) : (
                <div className="dashboard-grid">
                    {filteredPatients.map(patient => (
                        <div key={patient.id} className="glass-panel" style={{ padding: '0', overflow: 'hidden', border: 'none' }}>
                            <div className="scan-card-image-container">
                                <img
                                    src={`http://localhost:5000${patient.scan_image_path}`}
                                    alt="Scan"
                                    className="scan-card-image"
                                />
                                <div className="scan-image-reveal">
                                    <img
                                        src={`http://localhost:5000${patient.scan_image_path}`}
                                        alt="Full Scan"
                                        className="full-image-preview"
                                    />
                                </div>
                                <div style={{
                                    position: 'absolute',
                                    top: '1rem',
                                    right: '1rem',
                                    background: patient.prediction === 'Normal' ? 'rgba(16, 185, 129, 0.9)' : 'rgba(239, 68, 68, 0.9)',
                                    color: 'white',
                                    padding: '0.25rem 0.75rem',
                                    borderRadius: '1rem',
                                    fontSize: '0.8rem',
                                    fontWeight: 600,
                                    backdropFilter: 'blur(4px)',
                                    zIndex: 20
                                }}>
                                    {patient.prediction}
                                </div>
                            </div>

                            <div style={{ padding: '1.5rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                                    <div>
                                        <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{patient.patient_name}</h3>
                                        <p style={{ margin: '0.25rem 0 0', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Age: {patient.patient_age}</p>
                                    </div>
                                    <div style={{
                                        width: '36px', height: '36px',
                                        borderRadius: '50%',
                                        background: 'var(--bg-body)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        color: 'var(--primary)'
                                    }}>
                                        <FaUser size={14} />
                                    </div>
                                </div>

                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    paddingTop: '1rem',
                                    borderTop: '1px solid var(--border)'
                                }}>
                                    <div>
                                        <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Confidence</p>
                                        <p style={{ margin: 0, fontWeight: 700, color: 'var(--text-main)' }}>{patient.confidence}</p>
                                    </div>
                                    <button className="btn" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', background: 'var(--bg-body)', color: 'var(--primary)' }}>
                                        View Details
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Dashboard;
