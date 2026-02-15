import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaCloudUploadAlt, FaSpinner, FaCheckCircle, FaExclamationTriangle, FaUserPlus, FaMicroscope, FaArrowRight, FaStethoscope } from 'react-icons/fa';
import toast, { Toaster } from 'react-hot-toast';
import '../index.css';

const AddPatient = () => {
    const [patients, setPatients] = useState([]);
    const navigate = useNavigate();
    const location = useLocation();

    // Determine Mode from URL
    const isScanMode = new URLSearchParams(location.search).get('tab') === 'scan';

    // Register Patient State
    const [regName, setRegName] = useState('');
    const [regAge, setRegAge] = useState('');
    const [regLoading, setRegLoading] = useState(false);

    // Scan State
    const [selectedPatient, setSelectedPatient] = useState('');
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [scanLoading, setScanLoading] = useState(false);
    const [result, setResult] = useState(null);

    // RAG Suggestion State
    const [suggestion, setSuggestion] = useState('');
    const [suggestionLoading, setSuggestionLoading] = useState(false);

    useEffect(() => {
        fetchPatients();
    }, []);

    const fetchPatients = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/patients');
            setPatients(res.data);
        } catch (error) {
            console.error("Error fetching patients:", error);
            toast.error("Failed to load patients list.");
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setRegLoading(true);
        try {
            await axios.post('http://localhost:5000/api/patients', {
                name: regName,
                age: regAge
            });
            toast.success("Patient registered successfully!");
            setRegName('');
            setRegAge('');
            fetchPatients();
            // Optional: Redirect to scan mode after registration
            // navigate('/add-patient?tab=scan'); 
        } catch (error) {
            console.error(error);
            toast.error("Error registering patient. Please try again.");
        } finally {
            setRegLoading(false);
        }
    };

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        setFile(selectedFile);
        if (selectedFile) {
            setPreview(URL.createObjectURL(selectedFile));
            setResult(null);
            setSuggestion('');
        }
    };

    const handleScan = async (e) => {
        e.preventDefault();
        if (!file || !selectedPatient) {
            toast.error("Please select a patient and upload an image.");
            return;
        }

        setScanLoading(true);
        setSuggestion('');
        const formData = new FormData();
        formData.append('image', file);

        try {
            const res = await axios.post(`http://localhost:5000/api/patients/${selectedPatient}/scans`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            const patientName = patients.find(p => p.id === parseInt(selectedPatient))?.name || "Unknown";
            const scanData = {
                ...res.data.scan,
                name: patientName,
                age: patients.find(p => p.id === parseInt(selectedPatient))?.age
            };
            setResult(scanData);
            toast.success("Scan analyzed successfully!");

            // Trigger Suggestion Generation
            fetchSuggestion(selectedPatient, scanData);

        } catch (error) {
            console.error(error);
            toast.error("Error analyzing scan. Please try again.");
        } finally {
            setScanLoading(false);
        }
    };

    const fetchSuggestion = async (patientId, currentScan) => {
        setSuggestionLoading(true);
        try {
            const res = await axios.post(`http://localhost:5000/api/patients/${patientId}/suggestion`, {
                currentScan: {
                    prediction: currentScan.prediction,
                    confidence: currentScan.confidence
                }
            });
            setSuggestion(res.data.suggestion);
        } catch (error) {
            console.error("Error fetching suggestion:", error);
            setSuggestion("Could not generate suggestion at this time.");
        } finally {
            setSuggestionLoading(false);
        }
    };

    return (
        <div className="animate-fade-in" style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <Toaster position="top-right" reverseOrder={false} />

            <header style={{ marginBottom: '3rem', textAlign: 'center', maxWidth: '700px', margin: '0 auto 3rem' }}>
                <h1 className="text-gradient" style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>
                    {isScanMode ? 'Smart Scan Analysis' : 'Patient Registration'}
                </h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', lineHeight: '1.6' }}>
                    {isScanMode
                        ? 'Upload MRI scans for instant AI-powered tumor detection and clinical insights.'
                        : 'Create new patient records to manage their medical history and scan reports.'}
                </p>
            </header>

            <div style={{ minHeight: '500px' }}>
                {!isScanMode ? (
                    // REGISTER FORM
                    <div className="glass-panel" style={{ maxWidth: '500px', margin: '0 auto', padding: '3rem' }}>
                        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                            <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.1), rgba(6, 182, 212, 0.1))', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', color: 'var(--primary)' }}>
                                <FaUserPlus size={32} />
                            </div>
                            <h2 style={{ fontSize: '1.75rem', marginBottom: '0.75rem' }}>New Patient Profile</h2>
                            <p style={{ color: 'var(--text-secondary)' }}>Enter the patient's personal details below.</p>
                        </div>

                        <form onSubmit={handleRegister}>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.75rem', color: 'var(--text-main)', fontWeight: '600', fontSize: '0.95rem' }}>Full Name</label>
                                <input
                                    type="text"
                                    value={regName}
                                    onChange={(e) => setRegName(e.target.value)}
                                    required
                                    placeholder="e.g. John Doe"
                                    className="input-field"
                                    style={{ padding: '1rem' }}
                                />
                            </div>
                            <div style={{ marginBottom: '2.5rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.75rem', color: 'var(--text-main)', fontWeight: '600', fontSize: '0.95rem' }}>Age</label>
                                <input
                                    type="number"
                                    value={regAge}
                                    onChange={(e) => setRegAge(e.target.value)}
                                    required
                                    placeholder="e.g. 45"
                                    className="input-field"
                                    style={{ padding: '1rem' }}
                                />
                            </div>
                            <button type="submit" className="btn btn-primary" disabled={regLoading} style={{ width: '100%', padding: '1rem', fontSize: '1rem' }}>
                                {regLoading ? <><FaSpinner className="spin" /> Processing...</> : <>Create Patient Record <FaArrowRight /></>}
                            </button>
                        </form>
                    </div>
                ) : (
                    // SCAN FORM
                    <div className="dashboard-grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '3rem', alignItems: 'start' }}>
                        <div className="glass-panel" style={{ padding: '2.5rem' }}>
                            <div style={{ marginBottom: '2rem' }}>
                                <h2 style={{ fontSize: '1.5rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <span style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '0.9rem' }}>1</span>
                                    Upload Scan
                                </h2>
                                <p style={{ color: 'var(--text-secondary)', paddingLeft: 'calc(32px + 0.75rem)' }}>Select a registered patient and upload their MRI scan.</p>
                            </div>

                            <form onSubmit={handleScan} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.75rem', color: 'var(--text-main)', fontWeight: '600', fontSize: '0.95rem' }}>Select Patient</label>
                                    <div style={{ position: 'relative' }}>
                                        <select
                                            value={selectedPatient}
                                            onChange={(e) => setSelectedPatient(e.target.value)}
                                            required
                                            className="input-field"
                                            style={{ appearance: 'none', cursor: 'pointer', padding: '1rem' }}
                                        >
                                            <option value="">-- Select Patient --</option>
                                            {patients.map(p => (
                                                <option key={p.id} value={p.id}>{p.name} (ID: {p.id})</option>
                                            ))}
                                        </select>
                                        <div style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--text-secondary)' }}>▼</div>
                                    </div>
                                </div>

                                <div style={{
                                    border: '2px dashed var(--primary-light)',
                                    borderRadius: '1rem',
                                    padding: '3rem 2rem',
                                    textAlign: 'center',
                                    cursor: 'pointer',
                                    background: preview ? 'transparent' : 'rgba(37, 99, 235, 0.02)',
                                    transition: 'all 0.3s',
                                    marginTop: '0.5rem',
                                    position: 'relative'
                                }}
                                    onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--primary)'}
                                    onMouseOut={(e) => e.currentTarget.style.borderColor = 'var(--primary-light)'}
                                >
                                    <input
                                        type="file"
                                        id="fileInput"
                                        onChange={handleFileChange}
                                        accept="image/*"
                                        style={{ display: 'none' }}
                                    />
                                    <label htmlFor="fileInput" style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', width: '100%', height: '100%' }}>
                                        {preview ? (
                                            <div style={{ position: 'relative', width: '100%' }}>
                                                <img src={preview} alt="Preview" style={{ maxWidth: '100%', maxHeight: '400px', borderRadius: '0.75rem', boxShadow: 'var(--shadow-md)' }} />
                                                <div className="btn" style={{ marginTop: '1.5rem', background: 'white', border: '1px solid var(--border)', fontSize: '0.9rem', display: 'inline-block', boxShadow: 'var(--shadow-sm)' }}>
                                                    <FaCloudUploadAlt style={{ marginRight: '0.5rem' }} /> Choose different image
                                                </div>
                                            </div>
                                        ) : (
                                            <div style={{ padding: '1rem 0' }}>
                                                <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'var(--bg-body)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', color: 'var(--primary)' }}>
                                                    <FaCloudUploadAlt size={40} />
                                                </div>
                                                <h3 style={{ fontSize: '1.2rem', marginBottom: '0.75rem', color: 'var(--primary)' }}>Click to upload MRI scan</h3>
                                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Supports SVG, PNG, JPG or GIF</p>
                                            </div>
                                        )}
                                    </label>
                                </div>

                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={scanLoading}
                                    style={{ width: '100%', fontSize: '1.1rem', padding: '1rem' }}
                                >
                                    {scanLoading ? <><FaSpinner className="spin" /> Analyzing Scan...</> : <><FaMicroscope /> Run Analysis</>}
                                </button>
                            </form>
                        </div>

                        {/* Results Column */}
                        <div className="glass-panel" style={{
                            padding: '2.5rem',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center',
                            alignItems: 'center',
                            textAlign: 'center',
                            minHeight: '600px',
                            background: result ? 'white' : 'var(--bg-body)',
                            borderStyle: result ? 'solid' : 'dashed',
                        }}>
                            {!result ? (
                                <div style={{ color: 'var(--text-secondary)', maxWidth: '300px' }}>
                                    <div style={{ width: '100px', height: '100px', margin: '0 auto 2rem', border: '3px dashed var(--border)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'white' }}>
                                        <FaMicroscope size={40} style={{ opacity: 0.4 }} />
                                    </div>
                                    <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--text-main)' }}>Ready to Analyze</h3>
                                    <p style={{ fontSize: '1rem', lineHeight: '1.6' }}>
                                        1. Select a patient<br />
                                        2. Upload an MRI image<br />
                                        3. Click "Run Analysis"
                                    </p>
                                </div>
                            ) : (
                                <div style={{ width: '100%', animation: 'fadeIn 0.5s ease-out' }}>
                                    <div style={{ marginBottom: '2.5rem' }}>
                                        <div style={{
                                            width: '100px',
                                            height: '100px',
                                            margin: '0 auto 1.5rem',
                                            borderRadius: '50%',
                                            background: result.prediction === 'Normal' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            boxShadow: 'var(--shadow-lg)'
                                        }}>
                                            {result.prediction === 'Normal' ? (
                                                <FaCheckCircle size={50} color="var(--success)" />
                                            ) : (
                                                <FaExclamationTriangle size={50} color="var(--error)" />
                                            )}
                                        </div>
                                        <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '0.75rem', fontWeight: '600' }}>Analysis Result</div>
                                        <h2 style={{ fontSize: '2.5rem', color: result.prediction === 'Normal' ? 'var(--success)' : 'var(--error)', marginBottom: '1rem', lineHeight: 1.2 }}>{result.prediction}</h2>

                                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1.5rem', borderRadius: '2rem', background: 'var(--bg-body)', border: '1px solid var(--border)' }}>
                                            <span style={{ color: 'var(--text-secondary)' }}>Confidence:</span>
                                            <strong style={{ color: 'var(--primary)', fontSize: '1.1rem' }}>{result.confidence}</strong>
                                        </div>
                                    </div>

                                    {/* AI Suggestion Box (RAG) */}
                                    <div style={{ background: 'linear-gradient(to right bottom, #f8fafc, #f1f5f9)', padding: '2rem', borderRadius: '1rem', textAlign: 'left', marginBottom: '2.5rem', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border)' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem', borderBottom: '1px solid rgba(0,0,0,0.05)', paddingBottom: '1rem' }}>
                                            <div style={{ padding: '0.5rem', background: 'white', borderRadius: '0.5rem', boxShadow: 'var(--shadow-sm)' }}>
                                                <FaStethoscope color="var(--secondary)" size={18} />
                                            </div>
                                            <h4 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--text-main)' }}>AI Clinical Consultant</h4>
                                        </div>

                                        {suggestionLoading ? (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-secondary)', fontSize: '0.95rem', padding: '1rem 0' }}>
                                                <FaSpinner className="spin" size={20} /> Generating clinical insights with Ollama...
                                            </div>
                                        ) : suggestion ? (
                                            <div style={{ fontSize: '0.95rem', lineHeight: '1.7', whiteSpace: 'pre-wrap', color: 'var(--text-main)' }}>
                                                {suggestion}
                                            </div>
                                        ) : (
                                            <div style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', fontStyle: 'italic', textAlign: 'center', padding: '1rem 0' }}>
                                                Clinical suggestions will appear here after analysis.
                                            </div>
                                        )}
                                    </div>


                                    <button
                                        onClick={() => navigate('/')}
                                        className="btn"
                                        style={{
                                            background: 'white',
                                            border: '1px solid var(--border)',
                                            color: 'var(--text-main)',
                                            width: '100%',
                                            padding: '1rem',
                                            fontSize: '1rem'
                                        }}
                                        onMouseOver={(e) => { e.currentTarget.style.background = 'var(--bg-body)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
                                        onMouseOut={(e) => { e.currentTarget.style.background = 'white'; e.currentTarget.style.transform = 'translateY(0)' }}
                                    >
                                        Return to Dashboard
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AddPatient;
