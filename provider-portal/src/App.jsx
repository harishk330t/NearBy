import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ProviderAuthProvider, useProviderAuth } from './context/ProviderAuthContext';
import ProviderNavbar from './components/ProviderNavbar';
import ProviderDashboard from './pages/ProviderDashboard';
import ProviderLogin from './pages/ProviderLogin';
import ProviderSignup from './pages/ProviderSignup';
import { Loader2 } from 'lucide-react';

const ProtectedProviderRoute = ({ children }) => {
  const { user, loading } = useProviderAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
        <p className="text-xs text-slate-500 font-medium">Verifying provider access...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

function App() {
  return (
    <ProviderAuthProvider>
      <Router>
        <div className="flex flex-col min-h-screen bg-slate-50">
          <ProviderNavbar />
          <main className="flex-1">
            <Routes>
              <Route path="/login" element={<ProviderLogin />} />
              <Route path="/signup" element={<ProviderSignup />} />
              <Route
                path="/"
                element={
                  <ProtectedProviderRoute>
                    <ProviderDashboard />
                  </ProtectedProviderRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </Router>
    </ProviderAuthProvider>
  );
}

export default App;
