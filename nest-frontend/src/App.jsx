// src/App.jsx
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import PropertiesPage from './pages/PropertiesPage';
import PropertyDetailsPage from './pages/PropertyDetailsPage'; // <--- Import this
import AdminPage from './pages/AdminPage'; // Import this
import AddPropertyPage from './pages/AddPropertyPage'; // Import
import Footer from './components/Footer'; // Import this

function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/properties" element={<PropertiesPage />} />
        {/* Add this new route for dynamic IDs */}
        <Route path="/properties/:id" element={<PropertyDetailsPage />} /> 
        
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/add-property" element={<AddPropertyPage />} />

      </Routes>
      <Footer /> {/* Add this line */}
    </Router>
  );
}

export default App;