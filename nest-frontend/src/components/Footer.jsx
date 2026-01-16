// src/components/Footer.jsx
const Footer = () => {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <h2>Nest</h2>
          <p>Making your journey to the perfect home simple and transparent.</p>
        </div>
        
        <div className="footer-links">
          <h4>Marketplace</h4>
          <ul>
            <li>Buy a Home</li>
            <li>Rent a Home</li>
            <li>Find an Agent</li>
          </ul>
        </div>

        <div className="footer-links">
            <h4>Company</h4>
            <ul>
                <li>About Us</li>
                <li>Careers</li>
                <li>Contact</li>
            </ul>
        </div>

        <div className="footer-social">
            <h4>Connect</h4>
            <div style={{display:'flex', gap:'15px', fontSize:'1.2rem'}}>
                <i className="fab fa-instagram"></i>
                <i className="fab fa-twitter"></i>
                <i className="fab fa-linkedin"></i>
            </div>
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; 2026 Nest Inc. All rights reserved.</p>
      </div>
    </footer>
  );
};
export default Footer;