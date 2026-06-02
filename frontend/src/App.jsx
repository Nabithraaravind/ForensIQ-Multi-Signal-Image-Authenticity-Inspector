import { useRef, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { useAuth } from './hooks/useAuth';
import ErrorBoundary from './components/ErrorBoundary';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import PublicHeader from './components/PublicHeader';
import Footer from './components/Footer';
import ShortcutsModal from './components/ShortcutsModal';
import ProtectedRoute from './components/ProtectedRoute';
import HomeRedirect from './components/HomeRedirect';
import LiveBackground from './components/LiveBackground';
import { useShortcuts } from './hooks/useShortcuts';
import Dashboard from './pages/Dashboard';
import Analyze from './pages/Analyze';
import QuickCheck from './pages/QuickCheck';
import Demo from './pages/Demo';
import Batch from './pages/Batch';
import Compare from './pages/Compare';
import History from './pages/History';
import Assistant from './pages/Assistant';
import Login from './pages/Login';
import Signup from './pages/Signup';
import DipHub from './pages/dip/DipHub';
import DipFundamentals from './pages/dip/DipFundamentals';
import DipEnhancement from './pages/dip/DipEnhancement';
import DipSegmentation from './pages/dip/DipSegmentation';
import DipMorphology from './pages/dip/DipMorphology';
import DipCompression from './pages/dip/DipCompression';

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
    <>
      <LiveBackground />
      <div className="flex min-h-screen relative z-[1]">
        {isAuthenticated && <Sidebar />}
        <div className="flex-1 flex flex-col pb-20 md:pb-0">
          <div className="p-4 md:p-6 max-w-6xl mx-auto w-full flex-1">
            {isAuthenticated ? <TopBar /> : <PublicHeader />}
            <ErrorBoundary>
              <div ref={uploadRef}>
                <Routes>
                  <Route path="/" element={<HomeRedirect />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/signup" element={<Signup />} />
                  <Route path="/demo" element={<Demo />} />
                  <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                  <Route path="/analyze" element={<ProtectedRoute><Analyze onResult={setLastResult} /></ProtectedRoute>} />
                  <Route path="/quick" element={<ProtectedRoute><QuickCheck /></ProtectedRoute>} />
                  <Route path="/batch" element={<ProtectedRoute><Batch /></ProtectedRoute>} />
                  <Route path="/compare" element={<ProtectedRoute><Compare /></ProtectedRoute>} />
                  <Route path="/history" element={<ProtectedRoute><History /></ProtectedRoute>} />
                  <Route path="/assistant" element={<ProtectedRoute><Assistant /></ProtectedRoute>} />
                  <Route path="/dip" element={<ProtectedRoute><DipHub /></ProtectedRoute>} />
                  <Route path="/dip/fundamentals" element={<ProtectedRoute><DipFundamentals /></ProtectedRoute>} />
                  <Route path="/dip/enhancement" element={<ProtectedRoute><DipEnhancement /></ProtectedRoute>} />
                  <Route path="/dip/segmentation" element={<ProtectedRoute><DipSegmentation /></ProtectedRoute>} />
                  <Route path="/dip/morphology" element={<ProtectedRoute><DipMorphology /></ProtectedRoute>} />
                  <Route path="/dip/compression" element={<ProtectedRoute><DipCompression /></ProtectedRoute>} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </div>
            </ErrorBoundary>
            {isAuthenticated && <Footer lastResult={lastResult} />}
          </div>
        </div>
        <ShortcutsModal open={showHelp} onClose={() => setShowHelp(false)} />
      </div>
    </>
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
