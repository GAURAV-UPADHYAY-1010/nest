// src/components/Navbar.jsx
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('userInfo'));
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setIsDarkMode(true);
      document.body.classList.add('dark-theme');
    }
  }, []);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    if (!isDarkMode) {
      document.body.classList.add('dark-theme');
      localStorage.setItem('theme', 'dark');
    } else {
      document.body.classList.remove('dark-theme');
      localStorage.setItem('theme', 'light');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('userInfo');
    navigate('/login');
    setIsMenuOpen(false);
  };

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <>
    {/* Dark Overlay for Mobile */}
    <div className={`overlay ${isMenuOpen ? 'active' : ''}`} onClick={closeMenu}></div>

    <header className="header">
      <div className="container header-container">
        
        {/* LOGO */}
        <Link to="/" className="logo" onClick={closeMenu}>
            <img src="/images/icon.png" alt="Nest" style={{width:'35px', borderRadius:'8px'}} />
            <span>Nest</span>
        </Link>

        {/* --- NAVIGATION MENU (Desktop & Mobile Slide-out) --- */}
        <ul className={`nav-list ${isMenuOpen ? 'active' : ''}`}>
          <li><Link to="/" className="nav-link" onClick={closeMenu}>Home</Link></li>
          <li><Link to="/properties" className="nav-link" onClick={closeMenu}>Properties</Link></li>
          
          {/* Post Property Link (For logged in users) */}
          {user && <li><Link to="/add-property" className="nav-link" onClick={closeMenu}>Post Property</Link></li>}
          
          {/* Admin Link (Only for Admins) */}
          {user && user.role === 'admin' && (
             <li><Link to="/admin" className="nav-link" style={{color: '#ff7675'}} onClick={closeMenu}>Admin Dashboard</Link></li>
          )}

          {/* --- MOBILE ONLY BUTTONS --- */}
          <li className="mobile-auth">
             {user ? (
                 <button onClick={handleLogout} className="btn btn-primary" style={{width:'100%', background:'#ff7675'}}>Logout</button>
             ) : (
                 <Link to="/login" className="btn btn-primary" style={{display:'block', color:'#fff'}} onClick={closeMenu}>Login / Join</Link>
             )}
          </li>
        </ul>

        {/* --- HEADER ACTIONS (Right side icons) --- */}
        <div className="header-actions">
            <div className="theme-toggle" onClick={toggleTheme}>
                <i className={`fas ${isDarkMode ? 'fa-sun' : 'fa-moon'}`}></i>
            </div>

            {/* Desktop Auth Buttons (Hidden on Mobile) */}
            <div className="desktop-auth">
                {user ? (
                    <div style={{display:'flex', gap:'10px', alignItems:'center'}}>
                        <span style={{fontWeight:600}}>Hi, {user.name.split(' ')[0]}</span>
                        <button onClick={handleLogout} className="btn btn-primary" style={{background:'#ff7675', padding:'8px 15px'}}>Logout</button>
                    </div>
                ) : (
                    <Link to="/login" className="btn btn-primary">Login / Join</Link>
                )}
            </div>

            {/* Hamburger Icon (Hidden on Desktop) */}
            <div className="mobile-toggle" onClick={() => setIsMenuOpen(!isMenuOpen)}>
                <i className={`fas ${isMenuOpen ? 'fa-times' : 'fa-bars'}`}></i>
            </div>
        </div>
      </div>
    </header>
    </>
  );
};

export default Navbar;