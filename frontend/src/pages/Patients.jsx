import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { NavLink, useNavigate } from 'react-router-dom';
import { FaUserCircle, FaSearch, FaArrowRight, FaUsers, FaTrash } from 'react-icons/fa';
import '../index.css';

const Patients = () => {
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        fetchPatients();
    }, []);

    const fetchPatients = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/patients');
            setPatients(res.data);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching patients:", error);
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this patient and all their records? This cannot be undone.")) {
            try {
                await axios.delete(`http://localhost:5000/api/patients/${id}`);
                setPatients(patients.filter(p => p.id !== id));
            } catch (error) {
                console.error("Error deleting patient:", error);
                alert("Failed to delete patient. Please try again.");
            }
        }
    };

    const filteredPatients = patients.filter(patient =>
        patient.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="animate-fade-in" style={{ padding: '0 2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                <div>
                    <h1 className="text-gradient" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Patients Directory</h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>Manage and view all registered patient files.</p>
                </div>

                <div className="search-container" style={{ width: '300px' }}>
                    <FaSearch className="search-icon" />
                    <input
                        type="text"
                        placeholder="Search patients..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input"
                    />
                </div>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
                    <div style={{ display: 'inline-block', width: '2rem', height: '2rem', border: '3px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                    <p style={{ marginTop: '1rem' }}>Loading patients...</p>
                    <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
                </div>
            ) : (
                <div className="patients-table-container">
                    <table className="patients-table">
                        <thead>
                            <tr>
                                <th>Patient Name</th>
                                <th>Patient ID</th>
                                <th>Age</th>
                                <th>Status</th>
                                <th style={{ textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredPatients.length > 0 ? (
                                filteredPatients.map(patient => (
                                    <tr key={patient.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/patients/${patient.id}`)}>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                                <div className="patient-avatar-small">
                                                    {patient.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <span style={{ fontWeight: 600, display: 'block', color: 'var(--text-main)' }}>{patient.name}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td style={{ fontFamily: 'monospace', color: 'var(--text-secondary)' }}>#{patient.id}</td>
                                        <td>{patient.age || 'N/A'}</td>
                                        <td>
                                            <span style={{
                                                padding: '0.25rem 0.75rem',
                                                borderRadius: '1rem',
                                                background: 'rgba(16, 185, 129, 0.1)',
                                                color: 'var(--success)',
                                                fontSize: '0.85rem',
                                                fontWeight: 600
                                            }}>
                                                Active
                                            </span>
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.5rem' }}>
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDelete(patient.id);
                                                    }}
                                                    className="btn"
                                                    style={{ padding: '0.5rem', background: 'transparent', color: 'var(--text-secondary)' }}
                                                    onMouseOver={(e) => e.currentTarget.style.color = 'var(--error)'}
                                                    onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
                                                    title="Delete Patient"
                                                >
                                                    <FaTrash size={16} />
                                                </button>
                                                <button className="btn" style={{ padding: '0.5rem', background: 'transparent', color: 'var(--primary)' }}>
                                                    <FaArrowRight size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
                                        <FaUsers size={48} style={{ marginBottom: '1rem', opacity: 0.3 }} />
                                        <p>No patients found matching "{searchTerm}"</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default Patients;
