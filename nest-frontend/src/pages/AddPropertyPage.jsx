// src/pages/AddPropertyPage.jsx
import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const AddPropertyPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '', description: '', address: '', city: '',
    price: '', type: 'rent', userType: 'owner', 
    bedrooms: '', bathrooms: ''
  });
  
  // New State: Array of media objects { file, preview, type, label }
  const [mediaItems, setMediaItems] = useState([]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddMedia = (e) => {
    const files = Array.from(e.target.files);
    
    const newItems = files.map(file => ({
      file: file,
      preview: URL.createObjectURL(file),
      type: file.type.startsWith('video') ? 'video' : 'image',
      label: '' // Default empty label
    }));

    setMediaItems([...mediaItems, ...newItems]);
  };

  const handleLabelChange = (index, value) => {
    const updatedItems = [...mediaItems];
    updatedItems[index].label = value;
    setMediaItems(updatedItems);
  };

  const removeMedia = (index) => {
    const updatedItems = mediaItems.filter((_, i) => i !== index);
    setMediaItems(updatedItems);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (mediaItems.length === 0) return alert("Please add at least one image.");
    
    setLoading(true);

    const data = new FormData();
    
    // Append standard fields
    Object.keys(formData).forEach(key => data.append(key, formData[key]));

    // Append Media Files and Labels
    // IMPORTANT: They must be appended in the same order so index 0 file matches index 0 label
    mediaItems.forEach(item => {
        data.append('mediaFiles', item.file); // Matches backend parser.array('mediaFiles')
        data.append('labels', item.label || 'View'); // If empty, default to 'View'
    });

    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      const config = {
        headers: {
          'Authorization': `Bearer ${userInfo.token}`,
          'Content-Type': 'multipart/form-data'
        }
      };

      await axios.post('http://localhost:5000/api/properties', data, config);
      alert('Property Posted Successfully!');
      navigate('/properties');
    } catch (error) {
      alert(error.response?.data?.message || 'Error posting property');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.pageContainer}>
      <div style={styles.card}>
        
        <div style={styles.header}>
          <h2 style={styles.title}>List a New Property</h2>
          <p style={styles.subtitle}>Upload photos and videos to showcase your home.</p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          
          {/* Section: Basic Info */}
          <div style={styles.section}>
            <label style={styles.label}>Property Title</label>
            <input name="title" placeholder="e.g. Luxury Villa with Pool" onChange={handleChange} required style={styles.input} />
          </div>

          <div style={styles.section}>
            <label style={styles.label}>Description</label>
            <textarea name="description" placeholder="Details..." onChange={handleChange} required rows="4" style={{...styles.input, resize: 'vertical'}} />
          </div>

          <div style={styles.row}>
            <div style={styles.col}>
              <label style={styles.label}>Listing Type</label>
              <select name="type" onChange={handleChange} style={styles.select}>
                <option value="rent">For Rent</option>
                <option value="sale">For Sale</option>
              </select>
            </div>
            <div style={styles.col}>
              <label style={styles.label}>I am an</label>
              <select name="userType" onChange={handleChange} style={styles.select}>
                <option value="owner">Owner</option>
                <option value="agent">Agent</option>
              </select>
            </div>
          </div>

          <div style={styles.row}>
            <div style={styles.col}>
              <label style={styles.label}>Address</label>
              <input name="address" placeholder="Street Address" onChange={handleChange} required style={styles.input}/>
            </div>
            <div style={styles.col}>
              <label style={styles.label}>City</label>
              <input name="city" placeholder="City" onChange={handleChange} required style={styles.input}/>
            </div>
          </div>

          <div style={styles.row}>
            <div style={styles.col}><label style={styles.label}>Price</label><input name="price" type="number" onChange={handleChange} required style={styles.input}/></div>
            <div style={styles.col}><label style={styles.label}>Beds</label><input name="bedrooms" type="number" onChange={handleChange} required style={styles.input}/></div>
            <div style={styles.col}><label style={styles.label}>Baths</label><input name="bathrooms" type="number" onChange={handleChange} required style={styles.input}/></div>
          </div>

          {/* --- NEW MEDIA UPLOAD SECTION --- */}
          <div style={styles.uploadSection}>
            <label style={styles.label}>Gallery (Images & Videos)</label>
            
            <div style={styles.fileInputWrapper}>
              <input type="file" multiple onChange={handleAddMedia} accept="image/*,video/*" style={styles.fileInput} />
              <div style={{pointerEvents: 'none'}}>
                  <i className="fas fa-cloud-upload-alt" style={{fontSize: '2rem', color: '#6C5CE7'}}></i>
                  <p style={styles.filePlaceholder}>Click here to add Images or Videos</p>
              </div>
            </div>

            {/* PREVIEW GRID */}
            {mediaItems.length > 0 && (
                <div style={styles.grid}>
                    {mediaItems.map((item, index) => (
                        <div key={index} style={styles.mediaCard}>
                            {/* Media Preview */}
                            <div style={styles.previewContainer}>
                                {item.type === 'video' ? (
                                    <video src={item.preview} style={styles.mediaPreview} controls />
                                ) : (
                                    <img src={item.preview} alt="preview" style={styles.mediaPreview} />
                                )}
                                <button type="button" onClick={() => removeMedia(index)} style={styles.removeBtn}>×</button>
                            </div>
                            
                            {/* Label Input */}
                            <input 
                                type="text" 
                                placeholder="Label (e.g. Kitchen)" 
                                value={item.label}
                                onChange={(e) => handleLabelChange(index, e.target.value)}
                                style={styles.labelInput}
                            />
                        </div>
                    ))}
                </div>
            )}
          </div>

          <button type="submit" style={loading ? styles.btnDisabled : styles.btn} disabled={loading}>
            {loading ? 'Uploading Files...' : 'Publish Property'}
          </button>

        </form>
      </div>
    </div>
  );
};

const styles = {
  pageContainer: { minHeight: '100vh', backgroundColor: '#f3f4f6', display: 'flex', justifyContent: 'center', padding: '40px 20px' },
  card: { backgroundColor: '#ffffff', width: '100%', maxWidth: '700px', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', padding: '30px', border: '1px solid #e5e7eb' },
  header: { marginBottom: '25px', textAlign: 'center' },
  title: { fontSize: '24px', fontWeight: '700', margin: '0 0 8px 0' },
  subtitle: { fontSize: '14px', color: '#6b7280', margin: '0' },
  form: { display: 'flex', flexDirection: 'column', gap: '20px' },
  section: { display: 'flex', flexDirection: 'column', gap: '6px' },
  row: { display: 'flex', gap: '20px' },
  col: { flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '4px' },
  input: { padding: '12px', borderRadius: '8px', border: '1px solid #d1d5db', outline: 'none', width: '100%' },
  select: { padding: '12px', borderRadius: '8px', border: '1px solid #d1d5db', width: '100%', backgroundColor: '#fff' },
  
  // New Styles for Media
  uploadSection: { display: 'flex', flexDirection: 'column', gap: '15px', borderTop: '1px solid #eee', paddingTop: '20px' },
  fileInputWrapper: { position: 'relative', border: '2px dashed #6C5CE7', borderRadius: '8px', padding: '30px', textAlign: 'center', cursor: 'pointer', backgroundColor: '#f8f9fa' },
  fileInput: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' },
  filePlaceholder: { color: '#666', fontSize: '14px', marginTop: '10px' },
  
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '15px', marginTop: '10px' },
  mediaCard: { border: '1px solid #eee', borderRadius: '8px', padding: '5px', background: '#fff' },
  previewContainer: { position: 'relative', height: '100px', backgroundColor: '#000', borderRadius: '4px', overflow: 'hidden' },
  mediaPreview: { width: '100%', height: '100%', objectFit: 'cover' },
  removeBtn: { position: 'absolute', top: '2px', right: '2px', background: 'red', color: 'white', border: 'none', borderRadius: '50%', width: '20px', height: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px' },
  labelInput: { width: '100%', marginTop: '5px', padding: '5px', fontSize: '12px', border: '1px solid #ddd', borderRadius: '4px' },

  btn: { marginTop: '10px', padding: '14px', backgroundColor: '#6C5CE7', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '16px', fontWeight: '600', cursor: 'pointer' },
  btnDisabled: { marginTop: '10px', padding: '14px', backgroundColor: '#a5a3ff', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'not-allowed' }
};

export default AddPropertyPage;