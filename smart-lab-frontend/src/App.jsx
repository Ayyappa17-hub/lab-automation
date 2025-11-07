import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import Login from './components/Auth/Login';
import Signup from './components/Auth/Signup';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import Sidebar from './components/Shared/Sidebar';
import Dashboard from './components/Dashboard/Dashboard';
import Schedule from './components/Schedule/Schedule';

function MainApp() {
  const [currentView, setCurrentView] = useState('dashboard');

  return (
    <div className="app-container">
      <Sidebar currentView={currentView} setCurrentView={setCurrentView} />
      <div className="main-content">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Smart Lab Automation System</h1>
          <p className="text-gray">Monitor and control lab appliances in real-time</p>
        </div>
        {currentView === 'dashboard' && <Dashboard />}
        {currentView === 'schedule' && <Schedule />}
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/" element={<ProtectedRoute><MainApp /></ProtectedRoute>} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" />
    </AuthProvider>
  );
}

export default App;