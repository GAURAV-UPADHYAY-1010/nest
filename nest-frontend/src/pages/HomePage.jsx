// src/pages/HomePage.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const HomePage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  const handleSearch = () => {
    if (searchTerm.trim()) {
      // Send the search term to the properties page
      navigate('/properties', { state: { city: searchTerm } });
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') handleSearch();
  };

  return (
    <main>
        {/* HERO SECTION */}
        <section className="hero">
            <div className="container hero-container">
                <div className="hero-text">
                    <h1>Find your best <span className="text-highlight">Nest</span></h1>
                    <p style={{fontSize:'1.2rem', marginBottom:'30px', color:'var(--text-secondary)'}}>
                        We will handle the rest. Browse thousands of properties.
                    </p>
                    
                    <div className="search-box">
                        <input 
                            type="text" 
                            placeholder="Search by City (e.g. Hyderabad)" 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            onKeyPress={handleKeyPress}
                        />
                        <button className="btn-search" onClick={handleSearch}>Search</button>
                    </div>
                </div>
                
                <div className="hero-image">
                   <img src="/images/icon.png" alt="Nest Logo" style={{maxWidth: '300px', borderRadius:'20px'}} />
                </div>
            </div>
        </section>
        {/* ... Keep the Stats and Features sections as they were ... */}
         <section className="stats">
            <div className="container stats-grid">
                <div className="stat-item"><h2>10K+</h2><p>Properties</p></div>
                <div className="stat-item"><h2>5K+</h2><p>Customers</p></div>
                <div className="stat-item"><h2>500+</h2><p>Agents</p></div>
                <div className="stat-item"><h2>50+</h2><p>Cities</p></div>
            </div>
        </section>

        <section className="features">
            <div className="container">
                <h2 style={{textAlign:'center', marginBottom:'50px'}}>Why Choose Nest?</h2>
                <div className="features-grid">
                    <div className="feature-card">
                        <div className="feature-icon"><i className="fas fa-home"></i></div>
                        <h3>Wide Selection</h3>
                        <p>Browse thousands of properties across multiple cities.</p>
                    </div>
                    <div className="feature-card">
                        <div className="feature-icon"><i className="fas fa-shield-alt"></i></div>
                        <h3>Secure Process</h3>
                        <p>Verified listings and secure payment systems.</p>
                    </div>
                    <div className="feature-card">
                        <div className="feature-icon"><i className="fas fa-user-tie"></i></div>
                        <h3>Expert Agents</h3>
                        <p>Connect with experienced real estate professionals.</p>
                    </div>
                </div>
            </div>
        </section>
    </main>
  );
};

export default HomePage;