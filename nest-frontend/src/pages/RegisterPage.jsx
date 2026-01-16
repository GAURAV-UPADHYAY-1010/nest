// src/pages/RegisterPage.jsx
import { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', phone: '', role: 'buyer'
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/auth/register', formData);
      localStorage.setItem('userInfo', JSON.stringify(res.data));
      alert('Registration Successful!');
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={{textAlign:'center', marginBottom:'20px'}}>Create Account</h2>
        {error && <p style={styles.error}>{error}</p>}
        
        <form onSubmit={handleSubmit} style={styles.form}>
          <input name="name" placeholder="Full Name" onChange={handleChange} style={styles.input} required />
          <input name="email" type="email" placeholder="Email Address" onChange={handleChange} style={styles.input} required />
          <input name="phone" placeholder="Phone Number" onChange={handleChange} style={styles.input} required />
          <input name="password" type="password" placeholder="Password" onChange={handleChange} style={styles.input} required />
          
          <div style={styles.roleGroup}>
            <label>I am a:</label>
            <select name="role" onChange={handleChange} style={styles.select}>
                <option value="buyer">Buyer / Tenant</option>
                <option value="owner">Owner (Seller)</option>
                <option value="agent">Agent</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary" style={{width:'100%'}}>Register</button>
        </form>
        <p style={{marginTop:'15px', textAlign:'center'}}>
            Already have an account? <Link to="/login" style={{color:'#6C5CE7'}}>Login</Link>
        </p>
      </div>
    </div>
  );
};

const styles = {
  container: { display: 'flex', justifyContent: 'center', padding: '100px 20px', minHeight: '80vh' },
  card: { padding: '2rem', background: 'var(--bg-card)', borderRadius: '15px', boxShadow: 'var(--shadow)', width: '100%', maxWidth: '400px' },
  form: { display: 'flex', flexDirection: 'column', gap: '15px' },
  input: { padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-body)', color: 'var(--text-main)', outline: 'none' },
  select: { padding: '10px', borderRadius: '5px', border: '1px solid var(--border-color)', marginLeft: '10px' },
  roleGroup: { display: 'flex', alignItems: 'center', fontSize: '0.9rem' },
  error: { color: '#ff7675', marginBottom: '10px', textAlign: 'center' }
};

export default RegisterPage;