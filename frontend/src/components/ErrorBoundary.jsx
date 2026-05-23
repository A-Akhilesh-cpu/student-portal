import { Component } from 'react';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = '/login';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={styles.wrapper}>
          <div style={styles.card}>
            <p style={styles.icon}>⚠️</p>
            <h2 style={styles.title}>Something went wrong</h2>
            <p style={styles.message}>
              An unexpected error occurred. Please try reloading the page.
            </p>
            {this.state.error && (
              <details style={styles.details}>
                <summary style={styles.summary}>Error details</summary>
                <pre style={styles.pre}>{this.state.error.toString()}</pre>
              </details>
            )}
            <div style={styles.actions}>
              <button onClick={this.handleReload} style={styles.btn}>
                🔄 Reload Page
              </button>
              <button onClick={this.handleGoHome} style={styles.btnSecondary}>
                🏠 Go to Login
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

const styles = {
  wrapper: {
    minHeight: '80vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    backgroundColor: '#f0f4f8',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '48px 40px',
    boxShadow: '0 4px 24px rgba(0,0,0,0.1)',
    textAlign: 'center',
    maxWidth: '480px',
    width: '100%',
  },
  icon: { fontSize: '48px', marginBottom: '16px' },
  title: { fontSize: '24px', fontWeight: '700', color: '#1e3a5f', marginBottom: '10px' },
  message: { color: '#718096', fontSize: '15px', lineHeight: '1.6', marginBottom: '20px' },
  details: {
    textAlign: 'left',
    marginBottom: '24px',
    backgroundColor: '#fff5f5',
    borderRadius: '8px',
    padding: '12px',
    border: '1px solid #fed7d7',
  },
  summary: { cursor: 'pointer', color: '#e53e3e', fontWeight: '600', fontSize: '13px' },
  pre: {
    marginTop: '8px',
    fontSize: '12px',
    color: '#9b2c2c',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
  },
  actions: { display: 'flex', gap: '12px', justifyContent: 'center' },
  btn: {
    backgroundColor: '#1e3a5f',
    color: 'white',
    padding: '10px 22px',
    borderRadius: '8px',
    border: 'none',
    fontSize: '15px',
    fontWeight: '600',
  },
  btnSecondary: {
    backgroundColor: '#edf2f7',
    color: '#4a5568',
    padding: '10px 22px',
    borderRadius: '8px',
    border: 'none',
    fontSize: '15px',
    fontWeight: '600',
  },
};

export default ErrorBoundary;
