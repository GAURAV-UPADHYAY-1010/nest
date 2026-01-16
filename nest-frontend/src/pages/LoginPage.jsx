// src/pages/LoginPage.jsx
import { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom'; // <--- Import Link

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', { email, password });
      
      // Save user info
      localStorage.setItem('userInfo', JSON.stringify(res.data));
      
      // Check if Admin, redirect to Dashboard, otherwise Home
      if (res.data.role === 'admin') {
          navigate('/admin');
      } else {
          navigate('/');
      }
      
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={{textAlign:'center', marginBottom:'20px'}}>Welcome Back</h2>
        
        {error && <p style={styles.error}>{error}</p>}
        
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputGroup}>
            <label>Email</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={styles.input}
              required 
            />
          </div>

          <div style={styles.inputGroup}>
            <label>Password</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={styles.input}
              required 
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{width: '100%', marginTop:'10px'}}>Login</button>
        </form>

        {/* --- THIS IS THE MISSING LINK --- */}
        <p style={{marginTop: '20px', textAlign: 'center', fontSize: '0.9rem', color: '#666'}}>
            Don't have an account? <br/>
            <Link to="/register" style={{color: '#6C5CE7', fontWeight: 'bold'}}>Create a New Account</Link>
        </p>

      </div>
    </div>
  );
};

// Styles updated to match your new theme
const styles = {
  container: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', paddingTop: '80px' },
  card: { padding: '2.5rem', background: 'var(--bg-card)', borderRadius: '15px', boxShadow: 'var(--shadow)', width: '100%', maxWidth: '400px' },
  form: { display: 'flex', flexDirection: 'column', gap: '15px' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '5px' },
  input: { padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-body)', color: 'var(--text-main)', outline: 'none' },
  error: { color: '#ff7675', background: 'rgba(255, 118, 117, 0.1)', padding: '10px', borderRadius: '5px', marginBottom: '15px', textAlign: 'center' }
};

export default LoginPage;