import { BrowserRouter as Router } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import Navbar from './components/Navbar';
import ErrorBoundary from './components/ErrorBoundary';
import AppRoutes from './routes/AppRoutes';

function App() {
  return (
    <ErrorBoundary>
    <Router>
      <AuthProvider>
        <SocketProvider>
          <div style={{ minHeight: '100vh', backgroundColor: '#f0f4f8', fontFamily: 'Segoe UI, sans-serif' }}>
            <Navbar />
            <AppRoutes />
          </div>
          <ToastContainer position="top-right" autoClose={3000} />
        </SocketProvider>
      </AuthProvider>
    </Router>
    </ErrorBoundary>
  );
}

export default App;