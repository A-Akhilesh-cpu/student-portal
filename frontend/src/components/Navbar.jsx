import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiHome, FiLogIn, FiUserPlus, FiLogOut, FiUser, FiGrid, FiBarChart2, FiShield, FiTrendingUp } from 'react-icons/fi';

const Navbar = () => {
  const { userInfo, logout } = useAuth();

  return (
    <nav style={styles.nav}>
      <Link to="/" style={styles.brand}>
        <FiHome style={{ marginRight: '8px', verticalAlign: 'middle' }} />
        Student Portal
      </Link>

      <div style={styles.right}>
        {userInfo ? (
          <>
            <span style={styles.username}>
              <FiUser style={{ marginRight: '4px', verticalAlign: 'middle' }} />
              {userInfo.name} ({userInfo.role})
            </span>
            {userInfo.role === 'student' && (
              <Link to="/student/dashboard" style={styles.link}>
                <FiGrid style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                Dashboard
              </Link>
            )}
            {userInfo.role === 'faculty' && (
              <>
                <Link to="/faculty/dashboard" style={styles.link}>
                  <FiGrid style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                  Dashboard
                </Link>
                <Link to="/analytics" style={styles.link}>
                  <FiTrendingUp style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                  Analytics
                </Link>
              </>
            )}
            {userInfo.role === 'admin' && (
              <Link to="/admin/dashboard" style={styles.link}>
                <FiShield style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                Admin Panel
              </Link>
            )}
            <Link to="/evaluations" style={styles.link}>
              <FiBarChart2 style={{ marginRight: '4px', verticalAlign: 'middle' }} />
              Evaluations
            </Link>
            <button onClick={logout} style={styles.logoutBtn}>
              <FiLogOut style={{ marginRight: '4px', verticalAlign: 'middle' }} />
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" style={styles.link}>
              <FiLogIn style={{ marginRight: '4px', verticalAlign: 'middle' }} />
              Login
            </Link>
            <Link to="/register" style={styles.link}>
              <FiUserPlus style={{ marginRight: '4px', verticalAlign: 'middle' }} />
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

const styles = {
  nav: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '14px 32px',
    backgroundColor: '#1e3a5f',
    color: 'white',
    boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
    position: 'sticky',
    top: 0,
    zIndex: 100,
  },
  brand: {
    color: 'white',
    textDecoration: 'none',
    fontSize: '20px',
    fontWeight: 'bold',
    letterSpacing: '0.5px',
  },
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
  },
  link: {
    color: '#90cdf4',
    textDecoration: 'none',
    fontWeight: '500',
    fontSize: '15px',
  },
  username: {
    color: '#e2e8f0',
    fontSize: '14px',
  },
  logoutBtn: {
    backgroundColor: '#e53e3e',
    color: 'white',
    border: 'none',
    padding: '7px 16px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '14px',
  },
};

export default Navbar;