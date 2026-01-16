// src/pages/PropertiesPage.jsx
import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom'; 
import axios from 'axios';

const PropertiesPage = () => {
  const [properties, setProperties] = useState([]);
  const [filteredProperties, setFilteredProperties] = useState([]); 
  const [loading, setLoading] = useState(true);
  
  // Search States
  const [searchTerm, setSearchTerm] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [filterType, setFilterType] = useState('all'); // <--- NEW: Rent/Sale Filter

  const location = useLocation(); 

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/properties');
        setProperties(res.data);
        setFilteredProperties(res.data);
        
        if (location.state && location.state.city) {
            setSearchTerm(location.state.city); 
        }

        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };
    fetchProperties();
  }, [location]);

  // --- FILTERING LOGIC ---
  useEffect(() => {
    let result = properties;

    // 1. Filter by City or Title
    if (searchTerm) {
      result = result.filter(prop => 
        prop.city.toLowerCase().includes(searchTerm.toLowerCase()) || 
        prop.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // 2. Filter by Price
    if (maxPrice) {
      result = result.filter(prop => prop.price <= parseInt(maxPrice));
    }

    // 3. Filter by Type (Rent/Sale) <--- NEW LOGIC
    if (filterType !== 'all') {
      result = result.filter(prop => prop.type === filterType);
    }

    setFilteredProperties(result);
  }, [searchTerm, maxPrice, filterType, properties]);

  if (loading) return <p style={{textAlign:'center', marginTop: '50px'}}>Loading properties...</p>;

  return (
    <div style={styles.container}>
      <div style={{textAlign:'center', marginBottom: '40px'}}>
        <h2 style={{fontSize: '2rem', marginBottom: '10px'}}>Find Your Dream Home</h2>
        <p style={{color: '#666'}}>Browse our latest listings</p>
      </div>

      {/* --- SEARCH BAR --- */}
      <div style={styles.searchBar}>
        <input 
          type="text" 
          placeholder="Search by City or Title..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={styles.input}
        />
        
        {/* NEW: TYPE SELECTOR */}
        <select 
            value={filterType} 
            onChange={(e) => setFilterType(e.target.value)}
            style={styles.select}
        >
            <option value="all">All Types</option>
            <option value="rent">For Rent</option>
            <option value="sale">For Sale</option>
        </select>

        <input 
          type="number" 
          placeholder="Max Price (₹)" 
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          style={styles.input}
        />
      </div>
      
      <div style={styles.grid}>
        {filteredProperties.length > 0 ? (
          filteredProperties.map((property) => (
            <div key={property._id} style={styles.card}>
              
              <div style={{height: '200px', overflow: 'hidden', borderRadius: '8px 8px 0 0', position:'relative'}}>
                  
                  {property.isSold && (
                      <div style={styles.soldOverlay}><span>SOLD</span></div>
                  )}

                  {property.media && property.media.length > 0 ? (
                      property.media[0].type === 'video' ? (
                          <video src={property.media[0].url} style={{width:'100%', height:'100%', objectFit:'cover', opacity: property.isSold ? 0.6 : 1}} />
                      ) : (
                          <img src={property.media[0].url} alt={property.title} style={{width:'100%', height:'100%', objectFit:'cover', opacity: property.isSold ? 0.6 : 1}} />
                      )
                  ) : (
                      <img src="https://via.placeholder.com/300" alt="Placeholder" style={{width:'100%', height:'100%', objectFit:'cover'}} />
                  )}
                  
                  {!property.isSold && (
                      <span style={{
                          position:'absolute', top:'10px', right:'10px', 
                          background: property.type==='rent'?'#6C5CE7':'#00b894', 
                          color:'#fff', padding:'5px 10px', borderRadius:'15px', 
                          fontSize:'0.8rem', textTransform:'uppercase', fontWeight:'bold'
                      }}>
                          {property.type}
                      </span>
                  )}
              </div>
              
              <div style={{padding: '15px'}}>
                  <h3 style={{marginBottom: '10px', fontSize:'1.2rem', textDecoration: property.isSold ? 'line-through' : 'none', color: property.isSold ? '#999' : '#333'}}>
                      {property.title}
                  </h3>
                  
                  <p style={{color: property.isSold ? '#999' : '#00B894', fontWeight: 'bold', fontSize: '1.1rem'}}>
                      ₹{property.price.toLocaleString()}
                  </p>
                  
                  <p style={{color: '#666', margin: '5px 0', fontSize:'0.9rem'}}>
                      <i className="fas fa-map-marker-alt"></i> {property.city}
                  </p>
                  
                  <div style={{display: 'flex', gap: '15px', color: '#888', fontSize: '0.9rem', margin: '10px 0'}}>
                      <span><i className="fas fa-bed"></i> {property.bedrooms} Beds</span>
                      <span><i className="fas fa-bath"></i> {property.bathrooms} Baths</span>
                  </div>

                  <Link to={`/properties/${property._id}`}>
                    <button className="btn btn-primary" style={{
                        width: '100%', borderRadius: '8px', 
                        background: property.isSold ? '#b2bec3' : 'var(--primary-color)',
                        cursor: property.isSold ? 'default' : 'pointer'
                    }}>
                        View Details
                    </button>
                  </Link>
              </div>
            </div>
          ))
        ) : (
          <p style={{textAlign: 'center', gridColumn: '1/-1'}}>No properties found matching your search.</p>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: { padding: '40px 20px', maxWidth: '1200px', margin: '0 auto', paddingTop: '100px' },
  searchBar: { display: 'flex', gap: '10px', justifyContent: 'center', marginBottom: '40px', flexWrap: 'wrap' },
  input: { padding: '12px', width: '250px', borderRadius: '50px', border: '1px solid #ddd', outline: 'none', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' },
  select: { padding: '12px', width: '150px', borderRadius: '50px', border: '1px solid #ddd', outline: 'none', boxShadow: '0 2px 10px rgba(0,0,0,0.05)', cursor:'pointer', backgroundColor:'white' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '30px' },
  card: { border: 'none', borderRadius: '12px', boxShadow: '0 10px 20px rgba(0,0,0,0.05)', background: 'var(--bg-card)', transition: 'transform 0.3s' },
  soldOverlay: {
    position: 'absolute',
    top: '50%', left: '50%', transform: 'translate(-50%, -50%) rotate(-10deg)',
    background: '#d63031', color: 'white', padding: '10px 30px',
    fontSize: '1.2rem', fontWeight: 'bold', borderRadius: '5px',
    border: '2px solid white', zIndex: 20
  }
};

export default PropertiesPage;