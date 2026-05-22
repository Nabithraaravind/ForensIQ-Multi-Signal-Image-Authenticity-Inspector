import { useRef, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { useAuth } from './hooks/useAuth';
import ErrorBoundary from './components/ErrorBoundary';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import Footer from './components/Footer';
import ShortcutsModal from './components/ShortcutsModal';
import ProtectedRoute from './components/ProtectedRoute';
import { useShortcuts } from './hooks/useShortcuts';
import Analyze from './pages/Analyze';
import Batch from './pages/Batch';
import Compare from './pages/Compare';
import History from './pages/History';
import Assistant from './pages/Assistant';
import Login from './pages/Login';
import Signup from './pages/Signup';

function AppShell() {
  const [lastResult, setLastResult] = useState(null);
  const [showHelp, setShowHelp] = useState(false);
  const uploadRef = useRef(null);
  const { isAuthenticated } = useAuth();

  useShortcuts({
    onUpload: () => uploadRef.current?.querySelector('input')?.click(),
    onShowHelp: () => setShowHelp(true),
  });

  return (
    <div className="flex min-h-screen relative z-[1]">
      {isAuthenticated && <Sidebar />}
      <div className="flex-1 flex flex-col pb-20 md:pb-0">
        <div className="p-4 md:p-6 max-w-6xl mx-auto w-full flex-1">
          {isAuthenticated && <TopBar />}
          <ErrorBoundary>
            <div ref={uploadRef}>
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route
                  path="/"
                  element={
                    <ProtectedRoute>
                      <Analyze onResult={setLastResult} />
                    </ProtectedRoute>
                  }
                />
                <Route path="/batch" element={<ProtectedRoute><Batch /></ProtectedRoute>} />
                <Route path="/compare" element={<ProtectedRoute><Compare /></ProtectedRoute>} />
                <Route path="/history" element={<ProtectedRoute><History /></ProtectedRoute>} />
                <Route path="/assistant" element={<ProtectedRoute><Assistant /></ProtectedRoute>} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>
          </ErrorBoundary>
          {isAuthenticated && <Footer lastResult={lastResult} />}
        </div>
      </div>
      <ShortcutsModal open={showHelp} onClose={() => setShowHelp(false)} />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ErrorBoundary>
          <AppShell />
        </ErrorBoundary>
      </AuthProvider>
    </BrowserRouter>
  );
}
