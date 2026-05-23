import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NotFound = () => {
  const { userInfo } = useAuth();

  const dashboardLink = userInfo
    ? userInfo.role === 'faculty'
      ? '/faculty/dashboard'
      : '/student/dashboard'
    : '/login';

  const dashboardLabel = userInfo ? 'Go to Dashboard' : 'Go to Login';

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        <p style={styles.code}>404</p>
        <h2 style={styles.title}>Page Not Found</h2>
        <p style={styles.message}>
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link to={dashboardLink} style={styles.btn}>
          ← {dashboardLabel}
        </Link>
      </div>
    </div>
  );
};

const styles = {
  wrapper: {
    minHeight: '80vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
  },
  card: {
    textAlign: 'center',
    maxWidth: '440px',
    width: '100%',
  },
  code: {
    fontSize: '96px',
    fontWeight: '800',
    color: '#1e3a5f',
    lineHeight: '1',
    marginBottom: '8px',
    opacity: 0.15,
  },
  title: {
    fontSize: '26px',
    fontWeight: '700',
    color: '#1e3a5f',
    marginBottom: '10px',
  },
  message: {
    color: '#718096',
    fontSize: '15px',
    lineHeight: '1.6',
    marginBottom: '28px',
  },
  btn: {
    display: 'inline-block',
    backgroundColor: '#1e3a5f',
    color: 'white',
    padding: '12px 28px',
    borderRadius: '8px',
    fontSize: '15px',
    fontWeight: '600',
    textDecoration: 'none',
  },
};

export default NotFound;
