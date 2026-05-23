import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { FiMail, FiLock, FiLogIn } from 'react-icons/fi';

// Yup validation schema
const loginSchema = Yup.object().shape({
  email: Yup.string()
    .email('Please enter a valid email')
    .required('Email is required'),
  password: Yup.string()
    .required('Password is required'),
});

const Login = () => {
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      await login(values.email, values.password);
      toast.success('Login successful!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        <h2 style={styles.title}>
          <FiLogIn style={{ marginRight: '10px', verticalAlign: 'middle' }} />
          Welcome Back
        </h2>
        <p style={styles.subtitle}>Login to your account</p>

        <Formik
          initialValues={{ email: '', password: '' }}
          validationSchema={loginSchema}
          onSubmit={handleSubmit}
        >
          {({ errors, touched }) => (
            <Form style={styles.form}>
              <div style={styles.field}>
                <label style={styles.label}>
                  <FiMail style={{ marginRight: '6px', verticalAlign: 'middle' }} />
                  Email
                </label>
                <Field
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  style={{
                    ...styles.input,
                    ...(errors.email && touched.email ? styles.inputError : {}),
                  }}
                />
                <ErrorMessage name="email" component="p" style={styles.errorText} />
              </div>

              <div style={styles.field}>
                <label style={styles.label}>
                  <FiLock style={{ marginRight: '6px', verticalAlign: 'middle' }} />
                  Password
                </label>
                <Field
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  style={{
                    ...styles.input,
                    ...(errors.password && touched.password ? styles.inputError : {}),
                  }}
                />
                <ErrorMessage name="password" component="p" style={styles.errorText} />
              </div>

              <button type="submit" disabled={loading} style={styles.btn}>
                {loading ? 'Logging in...' : 'Login'}
              </button>
            </Form>
          )}
        </Formik>

        <p style={styles.footer}>
          Don't have an account?{' '}
          <Link to="/register" style={styles.linkText}>Register here</Link>
        </p>
      </div>
    </div>
  );
};

const styles = {
  wrapper: {
    minHeight: '90vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f0f4f8',
  },
  card: {
    backgroundColor: 'white',
    padding: '40px',
    borderRadius: '12px',
    boxShadow: '0 4px 24px rgba(0,0,0,0.1)',
    width: '100%',
    maxWidth: '420px',
  },
  title: {
    fontSize: '26px',
    fontWeight: '700',
    color: '#1e3a5f',
    marginBottom: '6px',
  },
  subtitle: { color: '#718096', marginBottom: '28px', fontSize: '15px' },
  form: { display: 'flex', flexDirection: 'column', gap: '18px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '14px', fontWeight: '600', color: '#4a5568' },
  input: {
    padding: '10px 14px',
    borderRadius: '8px',
    border: '1.5px solid #cbd5e0',
    fontSize: '15px',
    outline: 'none',
    transition: 'border 0.2s',
  },
  inputError: {
    borderColor: '#e53e3e',
  },
  errorText: {
    color: '#e53e3e',
    fontSize: '12px',
    margin: '2px 0 0 0',
  },
  btn: {
    backgroundColor: '#1e3a5f',
    color: 'white',
    padding: '12px',
    borderRadius: '8px',
    border: 'none',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    marginTop: '6px',
  },
  footer: { textAlign: 'center', marginTop: '20px', color: '#718096', fontSize: '14px' },
  linkText: { color: '#3182ce', fontWeight: '600', textDecoration: 'none' },
};

export default Login;