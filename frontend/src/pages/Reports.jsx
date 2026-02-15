import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useSearchParams } from 'react-router-dom';
import { FaFileMedicalAlt, FaSearch } from 'react-icons/fa';
import toast from 'react-hot-toast';
import '../index.css';

const Reports = () => {
    const [scans, setScans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchScans();
    }, []);

    const fetchScans = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/patients/scans');
            setScans(res.data);
        } catch (error) {
            console.error("Error fetching reports:", error);
        } finally {
            setLoading(false);
        }
    };

    const filteredScans = scans.filter(scan =>
        scan.patient_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        scan.prediction.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="animate-fade-in" style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <h1 style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '2rem' }}>
                <FaFileMedicalAlt className="text-gradient" /> Patient Reports
            </h1>

            <div className="card">
                <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'flex-end' }}>
                    <div className="search-container" style={{ maxWidth: '400px' }}>
                        <FaSearch className="search-icon" />
                        <input
                            type="text"
                            placeholder="Search reports..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="search-input"
                        />
                    </div>
                </div>

                <div className="patients-table-container" style={{ border: 'none', boxShadow: 'none' }}>
                    <table className="patients-table">
                        <thead>
                            <tr>
                                <th>Patient Name</th>
                                <th>Age</th>
                                <th>Date</th>
                                <th>Prediction</th>
                                <th>Confidence</th>
                                <th>Scan</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="6" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                        <div style={{ display: 'inline-block', width: '2rem', height: '2rem', border: '3px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite', marginBottom: '1rem' }}></div>
                                        <div>Loading reports...</div>
                                        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
                                    </td>
                                </tr>
                            ) : filteredScans.length === 0 ? (
                                <tr>
                                    <td colSpan="6" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                        No reports found matching your search.
                                    </td>
                                </tr>
                            ) : (
                                filteredScans.map(scan => (
                                    <tr key={scan.id}>
                                        <td style={{ fontWeight: 500 }}>{scan.patient_name}</td>
                                        <td style={{ color: 'var(--text-secondary)' }}>{scan.patient_age}</td>
                                        <td style={{ color: 'var(--text-secondary)' }}>{new Date(scan.scan_date).toLocaleDateString()}</td>
                                        <td>
                                            <span style={{
                                                padding: '0.25rem 0.75rem',
                                                borderRadius: '1rem',
                                                background: scan.prediction === 'Normal' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                                color: scan.prediction === 'Normal' ? 'var(--success)' : 'var(--error)',
                                                fontWeight: 600,
                                                fontSize: '0.85rem'
                                            }}>
                                                {scan.prediction}
                                            </span>
                                        </td>
                                        <td style={{ fontWeight: 500 }}>{scan.confidence}</td>
                                        <td>
                                            <a href={`http://localhost:5000${scan.scan_image_path}`} target="_blank" rel="noopener noreferrer" style={{ display: 'block', width: '48px', height: '48px' }}>
                                                <img
                                                    src={`http://localhost:5000${scan.scan_image_path}`}
                                                    alt="Scan"
                                                    style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '0.5rem', border: '1px solid var(--border)' }}
                                                />
                                            </a>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Reports;
