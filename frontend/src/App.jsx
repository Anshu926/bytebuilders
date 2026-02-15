import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AddPatient from './pages/AddPatient';
import Sidebar from './components/Sidebar';
import { useAuth } from './context/AuthContext';
import './index.css';
import Patients from './pages/Patients';
import PatientDetails from './pages/PatientDetails';
import AiChat from './pages/AiChat';
import ChatWidget from './components/ChatWidget';
import Reports from './pages/Reports';

const ProtectedLayout = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;

  if (!user) {
    return <Navigate to="/login" />;
  }

  return (
    <div className="layout">
      <Sidebar />
      <main className="main-content">
        {children}
      </main>
      <ChatWidget />
    </div>
  );
};

const App = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={
        <ProtectedLayout>
          <Dashboard />
        </ProtectedLayout>
      } />
      <Route path="/add-patient" element={
        <ProtectedLayout>
          <AddPatient />
        </ProtectedLayout>
      } />
      <Route path="/reports" element={
        <ProtectedLayout>
          <Reports />
        </ProtectedLayout>
      } />
      <Route path="/patients" element={
        <ProtectedLayout>
          <Patients />
        </ProtectedLayout>
      } />
      <Route path="/patients/:id" element={
        <ProtectedLayout>
          <PatientDetails />
        </ProtectedLayout>
      } />
      <Route path="/chat" element={
        <ProtectedLayout>
          <AiChat />
        </ProtectedLayout>
      } />
    </Routes>
  );
};

export default App;
