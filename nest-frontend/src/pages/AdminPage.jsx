// src/pages/AdminPage.jsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const AdminPage = () => {
  const [activeTab, setActiveTab] = useState('properties');
  const [data, setData] = useState([]); // Default to empty array
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  
  const userInfo = JSON.parse(localStorage.getItem('userInfo'));

  useEffect(() => {
    if (!userInfo || userInfo.role !== 'admin') {
      navigate('/');
    } else {
      fetchData();
    }
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
    try {
      let res;
      if (activeTab === 'properties') res = await axios.get('http://localhost:5000/api/properties');
      if (activeTab === 'users') res = await axios.get('http://localhost:5000/api/auth/users', config);
      if (activeTab === 'reviews') res = await axios.get('http://localhost:5000/api/properties/admin/reviews', config);
      
      // Safety check: Ensure we always set an array
      if (Array.isArray(res.data)) {
        setData(res.data);
      } else {
        setData([]); 
      }
    } catch (err) {
      console.error(err);
      setData([]); // Prevent crash on error
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if(!window.confirm("Are you sure? This cannot be undone.")) return;
    
    const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
    try {
        if (activeTab === 'properties') await axios.delete(`http://localhost:5000/api/properties/${id}`, config);
        if (activeTab === 'users') await axios.delete(`http://localhost:5000/api/auth/users/${id}`, config);
        if (activeTab === 'reviews') await axios.delete(`http://localhost:5000/api/properties/admin/reviews/${id}`, config);
        
        alert('Deleted Successfully');
        fetchData(); 
    } catch (error) {
        alert('Error deleting item');
    }
  };

  return (
    <div style={styles.container}>
      <h1 style={{marginBottom: '20px'}}>Admin Dashboard</h1>
      
      <div style={styles.tabs}>
        <button onClick={() => setActiveTab('properties')} style={activeTab==='properties'?styles.active:styles.btn}>Properties</button>
        <button onClick={() => setActiveTab('users')} style={activeTab==='users'?styles.active:styles.btn}>Users</button>
        <button onClick={() => setActiveTab('reviews')} style={activeTab==='reviews'?styles.active:styles.btn}>Reviews</button>
      </div>

      <div style={styles.tableContainer}>
        {loading ? <p style={{padding:'20px'}}>Loading data...</p> : (
            <table style={styles.table}>
                <thead>
                    <tr style={{background:'#f8f9fa', textAlign:'left'}}>
                        <th style={styles.th}>Image / Avatar</th>
                        <th style={styles.th}>Info</th>
                        <th style={styles.th}>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {data.map(item => (
                        <tr key={item._id} style={{borderBottom: '1px solid #eee'}}>
                            {/* COLUMN 1: IMAGE / AVATAR */}
                            <td style={styles.td}>
                                {activeTab === 'properties' && (
                                    <img 
                                        src={item.image || "https://via.placeholder.com/50"} 
                                        alt="prop" 
                                        style={{width:'60px', height:'40px', objectFit:'cover', borderRadius:'4px'}}
                                    />
                                )}
                                {activeTab === 'users' && (
                                    <div style={styles.avatar}>{item.name?.charAt(0).toUpperCase()}</div>
                                )}
                                {activeTab === 'reviews' && <span>⭐ {item.rating}</span>}
                            </td>

                            {/* COLUMN 2: INFO */}
                            <td style={styles.td}>
                                {activeTab === 'properties' && (
                                    <div>
                                        <strong>{item.title}</strong><br/>
                                        <span style={{fontSize:'0.85rem', color:'#666'}}>{item.city} - ₹{item.price}</span>
                                    </div>
                                )}
                                {activeTab === 'users' && (
                                    <div>
                                        <strong>{item.name}</strong><br/>
                                        <span style={{fontSize:'0.85rem', color:'#666'}}>{item.email} <br/> <b>Role:</b> {item.role}</span>
                                    </div>
                                )}
                                {activeTab === 'reviews' && (
                                    <div>
                                        <em>"{item.comment}"</em><br/>
                                        <span style={{fontSize:'0.85rem', color:'#666'}}>
                                            By: {item.user ? item.user.name : 'Unknown'}
                                        </span>
                                    </div>
                                )}
                            </td>

                            {/* COLUMN 3: ACTIONS */}
                            <td style={styles.td}>
                                <div style={{display:'flex', gap:'10px'}}>
                                    {/* NEW: View Button (Only for Properties) */}
                                    {activeTab === 'properties' && (
                                        <Link to={`/properties/${item._id}`}>
                                            <button style={styles.viewBtn} title="View Details">
                                                <i className="fas fa-eye"></i> View
                                            </button>
                                        </Link>
                                    )}

                                    <button 
                                        onClick={() => handleDelete(item._id)}
                                        style={styles.deleteBtn}
                                        title="Delete"
                                    >
                                        <i className="fas fa-trash"></i>
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        )}
        {!loading && data.length === 0 && <p style={{padding:'20px', textAlign:'center'}}>No records found.</p>}
      </div>
    </div>
  );
};

const styles = {
    container: { padding: '100px 20px', maxWidth: '1000px', margin: '0 auto' },
    tabs: { marginBottom: '20px', display: 'flex', gap: '10px' },
    btn: { padding: '10px 20px', cursor: 'pointer', background: '#eee', border: 'none', borderRadius: '5px' },
    active: { padding: '10px 20px', cursor: 'pointer', backgroundColor: '#333', color: '#fff', border: 'none', borderRadius: '5px' },
    tableContainer: { overflowX: 'auto', background: 'white', borderRadius: '10px', boxShadow: '0 5px 15px rgba(0,0,0,0.1)' },
    table: { width: '100%', borderCollapse: 'collapse', minWidth: '500px' },
    th: { padding: '15px', fontSize: '0.9rem', color: '#555' },
    td: { padding: '15px', verticalAlign: 'middle' },
    viewBtn: { backgroundColor: '#00b894', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '5px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px'},
    deleteBtn: { backgroundColor: '#ff7675', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '5px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px'},
    avatar: { width: '40px', height: '40px', background: '#6C5CE7', color: '#fff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }
};

export default AdminPage;