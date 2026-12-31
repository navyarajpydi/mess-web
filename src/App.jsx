import { useCallback, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import AuthPage from './components/AuthPage';
import HostelOnboarding from './components/HostelOnboarding';
import ResidentDashboard from './components/ResidentDashboard';
import StaffDashboard from './components/StaffDashboard';
import Toast from './components/Toast';

function MessMateShell() {
  const { user, hostel, loading } = useAuth();
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 3200);
  }, []);

  if (loading) {
    return <div className="loading-screen">Loading MessMate...</div>;
  }

  if (!user) {
    return (
      <>
        <AuthPage onToast={showToast} />
        <Toast toast={toast} />
      </>
    );
  }

  return (
    <div className="app-shell">
      <Navbar />
      <main className="main-content">
        {!hostel ? (
          <HostelOnboarding onToast={showToast} />
        ) : user.role === 'staff' ? (
          <StaffDashboard onToast={showToast} />
        ) : (
          <ResidentDashboard onToast={showToast} />
        )}
      </main>
      <Toast toast={toast} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MessMateShell />
    </AuthProvider>
  );
}
