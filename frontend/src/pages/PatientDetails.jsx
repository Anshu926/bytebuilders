import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaUser, FaClipboardList, FaProcedures, FaCalendarAlt } from 'react-icons/fa';
import '../index.css';

const PatientDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [patient, setPatient] = useState(null);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    // Comparison State
    const [isComparing, setIsComparing] = useState(false);
    const [selectedScans, setSelectedScans] = useState([]);
    const [comparisonResults, setComparisonResults] = useState(null);
    const [comparing, setComparing] = useState(false);

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                const res = await axios.get(`http://localhost:5000/api/patients/${id}`);
                setPatient(res.data.patient);
                setHistory(res.data.history);
                setLoading(false);
            } catch (error) {
                console.error("Error fetching details:", error);
                setLoading(false);
            }
        };
        fetchDetails();
    }, [id]);

    if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading profile...</div>;
    if (!patient) return <div style={{ padding: '2rem', textAlign: 'center' }}>Patient not found.</div>;

    return (
        <div className="animate-fade-in" style={{ maxWidth: '1000px', margin: '0 auto' }}>
            <button
                onClick={() => navigate('/patients')}
                className="btn"
                style={{ background: 'transparent', color: 'var(--text-secondary)', paddingLeft: 0, marginBottom: '1rem' }}
            >
                <FaArrowLeft /> Back to Directory
            </button>

            {/* Header Card */}
            <div className="glass-panel" style={{ padding: '2.5rem', borderRadius: '1.5rem', display: 'flex', alignItems: 'center', gap: '2rem', marginBottom: '2rem', background: 'white' }}>
                <div style={{ width: '100px', height: '100px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--secondary))', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', boxShadow: 'var(--shadow-md)' }}>
                    {patient.name.charAt(0)}
                </div>
                <div>
                    <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem', color: 'var(--text-main)' }}>{patient.name}</h1>
                    <div style={{ display: 'flex', gap: '1.5rem', color: 'var(--text-secondary)' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><FaUser /> ID: {patient.id}</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><FaProcedures /> Age: {patient.age}</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><FaClipboardList /> Total Scans: {history.length}</span>
                    </div>
                </div>
            </div>


            {/* Comparison Controls */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: '1.5rem', margin: 0, color: 'var(--text-main)' }}>Scan History</h2>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    {!isComparing ? (
                        <button
                            className="btn-secondary"
                            onClick={() => setIsComparing(true)}
                            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                        >
                            <FaClipboardList /> Select to Compare
                        </button>
                    ) : (
                        <>
                            <button
                                className="btn-secondary"
                                onClick={() => {
                                    setIsComparing(false);
                                    setSelectedScans([]);
                                    setComparisonResults(null);
                                }}
                            >
                                Cancel
                            </button>
                            <button
                                className="btn-primary"
                                disabled={selectedScans.length !== 2 || comparing}
                                onClick={async () => {
                                    setComparing(true);
                                    setComparisonResults(null);
                                    try {
                                        const res = await axios.post(`http://localhost:5000/api/patients/compare`, {
                                            scanId1: selectedScans[0],
                                            scanId2: selectedScans[1]
                                        });
                                        setComparisonResults(res.data);
                                    } catch (err) {
                                        console.error("Comparison failed:", err);
                                        alert("Failed to compare scans. Ensure backend is running python script.");
                                    } finally {
                                        setComparing(false);
                                    }
                                }}
                            >
                                {comparing ? 'Processing...' : 'Run Comparison'}
                            </button>
                        </>
                    )}
                </div>
            </div>

            {/* Comparison Results */}
            {comparisonResults && (
                <div className="animate-fade-in" style={{ marginBottom: '3rem' }}>
                    <h3 style={{ fontSize: '1.4rem', marginBottom: '1rem', color: 'var(--text-main)' }}>Comparison Analysis</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>

                        <div className="card" style={{ padding: '1rem', textAlign: 'center' }}>
                            <h4 style={{ marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Difference (Gray)</h4>
                            <img src={`http://localhost:5000${comparisonResults.diff}`} alt="Difference" style={{ width: '100%', borderRadius: '0.5rem' }} />
                        </div>

                        <div className="card" style={{ padding: '1rem', textAlign: 'center' }}>
                            <h4 style={{ marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Lesion Mask</h4>
                            <img src={`http://localhost:5000${comparisonResults.mask}`} alt="Mask" style={{ width: '100%', borderRadius: '0.5rem' }} />
                        </div>

                        <div className="card" style={{ padding: '1rem', textAlign: 'center' }}>
                            <h4 style={{ marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Red Overlay</h4>
                            <img src={`http://localhost:5000${comparisonResults.overlay}`} alt="Overlay" style={{ width: '100%', borderRadius: '0.5rem' }} />
                        </div>

                        <div className="card" style={{ padding: '1rem', textAlign: 'center' }}>
                            <h4 style={{ marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Heatmap</h4>
                            <img src={`http://localhost:5000${comparisonResults.heatmap}`} alt="Heatmap" style={{ width: '100%', borderRadius: '0.5rem' }} />
                        </div>

                    </div>
                </div>
            )}

            {history.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                    No scan history recorded for this patient.
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {history.map((scan) => (
                        <div key={scan.id} className="card" style={{ display: 'flex', gap: '1.5rem', padding: '1.5rem', alignItems: 'center' }}>
                            {isComparing && (
                                <input
                                    type="checkbox"
                                    style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                                    checked={selectedScans.includes(scan.id)}
                                    onChange={(e) => {
                                        if (e.target.checked) {
                                            if (selectedScans.length < 2) {
                                                setSelectedScans([...selectedScans, scan.id]);
                                            } else {
                                                alert("You can only compare 2 scans at a time.");
                                            }
                                        } else {
                                            setSelectedScans(selectedScans.filter(id => id !== scan.id));
                                        }
                                    }}
                                />
                            )}
                            <img
                                src={`http://localhost:5000${scan.scan_image_path}`}
                                alt="Scan"
                                style={{ width: '120px', height: '120px', objectFit: 'cover', borderRadius: '1rem', background: 'var(--bg-body)' }}
                            />
                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                    <h3 style={{ margin: 0, fontSize: '1.2rem', color: scan.prediction === 'Normal' ? 'var(--success)' : 'var(--error)' }}>
                                        {scan.prediction}
                                    </h3>
                                    <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <FaCalendarAlt /> {new Date(scan.scan_date).toLocaleDateString()}
                                    </span>
                                </div>
                                <div style={{ marginBottom: '1rem', fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
                                    Confidence: <strong>{scan.confidence}</strong>
                                </div>
                                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                    Scan ID: #{scan.id}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default PatientDetails;
