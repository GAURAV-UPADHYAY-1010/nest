import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const PropertyDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [property, setProperty] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [selectedMedia, setSelectedMedia] = useState(null);

  // Review Form States
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  
  const userInfo = JSON.parse(localStorage.getItem('userInfo'));

  useEffect(() => {
    const fetchData = async () => {
      try {
        const propRes = await axios.get(`http://localhost:5000/api/properties/${id}`);
        setProperty(propRes.data);
        const revRes = await axios.get(`http://localhost:5000/api/properties/${id}/reviews`);
        setReviews(revRes.data);
      } catch (err) { console.error(err); }
    };
    fetchData();
  }, [id]);

  // --- ACTIONS ---
  const handleToggleSold = async () => {
    try {
        const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
        const res = await axios.put(`http://localhost:5000/api/properties/${id}/sold`, {}, config);
        setProperty({ ...property, isSold: res.data.isSold }); // Update UI immediately
        alert(res.data.message);
    } catch (err) { alert("Error updating status"); }
  };

  const handleDeleteProperty = async () => {
    if(!window.confirm("Are you sure? This will delete your listing permanently.")) return;
    try {
        const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
        await axios.delete(`http://localhost:5000/api/properties/${id}`, config);
        alert("Property Deleted");
        navigate('/properties'); // Go back to list
    } catch (err) { alert("Error deleting property"); }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!userInfo) return alert("Please login to review");
    try {
        const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
        await axios.post(`http://localhost:5000/api/properties/${id}/reviews`, { rating, comment }, config);
        alert('Review Added!');
        window.location.reload(); 
    } catch (err) { alert(err.response?.data?.message || "Error adding review"); }
  };

  const deleteReview = async (reviewId) => {
    if(!window.confirm("Delete this review?")) return;
    try {
        const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
        await axios.delete(`http://localhost:5000/api/properties/${id}/reviews/${reviewId}`, config);
        alert("Review Deleted");
        setReviews(reviews.filter(r => r._id !== reviewId)); 
    } catch (err) { alert("Failed to delete. You can only delete your own reviews."); }
  };

  if (!property) return <p style={{paddingTop:'100px', textAlign:'center'}}>Loading...</p>;

  const isOwner = userInfo && property.owner && userInfo._id === property.owner._id;

  return (
    <div style={styles.container}>
      
      {/* FULL SCREEN MODAL */}
      {selectedMedia && (
        <div style={styles.modalOverlay} onClick={() => setSelectedMedia(null)}>
          <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <button style={styles.closeBtn} onClick={() => setSelectedMedia(null)}><i className="fas fa-times"></i></button>
            {selectedMedia.type === 'video' ? (
                <video src={selectedMedia.url} controls autoPlay style={styles.fullMedia} />
            ) : (
                <img src={selectedMedia.url} alt="Full view" style={styles.fullMedia} />
            )}
            <p style={styles.modalLabel}>{selectedMedia.label}</p>
          </div>
        </div>
      )}

      {/* HEADER ACTIONS */}
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'20px'}}>
          <button onClick={() => navigate(-1)} style={styles.backBtn}>
            <i className="fas fa-arrow-left"></i> Back
          </button>
          
          {/* OWNER CONTROL PANEL */}
          {isOwner && (
              <div style={{display:'flex', gap:'10px'}}>
                  <button onClick={handleToggleSold} style={property.isSold ? styles.btnAvailable : styles.btnSold}>
                      {property.isSold ? 'Mark as Available' : 'Mark as Sold'}
                  </button>
                  <button onClick={handleDeleteProperty} style={styles.btnDelete}>
                      <i className="fas fa-trash"></i> Delete Post
                  </button>
              </div>
          )}
      </div>

      <div style={styles.card}>
        {/* SOLD BADGE OVERLAY */}
        {property.isSold && (
            <div style={styles.soldBanner}>SOLD OUT</div>
        )}

        {/* GALLERY */}
        <div style={{...styles.galleryGrid, opacity: property.isSold ? 0.6 : 1}}>
            {property.media && property.media.map((item, index) => (
                <div key={index} style={index === 0 ? styles.mainMedia : styles.smallMedia} onClick={() => setSelectedMedia(item)}>
                    {item.type === 'video' ? <video src={item.url} style={styles.mediaContent} /> : <img src={item.url} alt={item.label} style={styles.mediaContent} />}
                    {item.type === 'video' && <div style={styles.playIcon}><i className="fas fa-play"></i></div>}
                    <div style={styles.labelBadge}>{item.label}</div>
                </div>
            ))}
        </div>

        <div style={{marginTop:'20px'}}>
            <h1>{property.title}</h1>
            <h3 style={{color:'#00b894'}}>₹{property.price.toLocaleString()}</h3>
            <p><i className="fas fa-map-marker-alt"></i> {property.address}, {property.city}</p>
        </div>
        
        <div style={styles.infoGrid}>
            <span>🛏 {property.bedrooms} Beds</span>
            <span>🚿 {property.bathrooms} Baths</span>
            <span>🏠 {property.type.toUpperCase()}</span>
        </div>

        <p style={{marginTop:'20px', lineHeight:'1.6'}}>{property.description}</p>
        
        {/* OWNER INFO */}
        <div style={styles.ownerSection}>
            <h3 style={{marginBottom: '15px', display:'flex', alignItems:'center', gap:'10px'}}>
                Contact Info
                <span style={{fontSize: '0.8rem', padding: '5px 12px', borderRadius: '20px', backgroundColor: property.userType === 'agent' ? '#6C5CE7' : '#00b894', color: 'white', textTransform: 'uppercase'}}>
                    {property.userType || 'Owner'}
                </span>
            </h3>
            {property.owner ? (
                <div style={{display:'flex', flexDirection:'column', gap:'10px'}}>
                    <p><strong>Name:</strong> {property.owner.name}</p>
                    <p><strong>Phone:</strong> {property.owner.phone}</p>
                </div>
            ) : <p>Contact details not available.</p>}
        </div>
      </div>

      {/* REVIEWS SECTION */}
      <div style={styles.card}>
        <h3>Reviews ({reviews.length})</h3>
        {reviews.map(review => (
            <div key={review._id} style={styles.reviewItem}>
                <div>
                    <strong>{review.user?.name || "User"}</strong> 
                    <span style={{color:'#f1c40f', marginLeft:'10px'}}>{"★".repeat(review.rating)}</span>
                    <p style={{marginTop:'5px'}}>{review.comment}</p>
                </div>
                
                {/* DELETE BUTTON: Shows for Admin OR Review Author */}
                {userInfo && (userInfo.role === 'admin' || userInfo._id === review.user?._id) && (
                    <button onClick={() => deleteReview(review._id)} style={styles.deleteSmallBtn} title="Delete Review">
                        <i className="fas fa-trash"></i>
                    </button>
                )}
            </div>
        ))}

        {userInfo ? (
            <form onSubmit={submitReview} style={{marginTop:'30px', borderTop:'1px solid #eee', paddingTop:'20px'}}>
                <h4>Write a Review</h4>
                <div style={{marginBottom:'10px'}}>
                    <select value={rating} onChange={(e)=>setRating(e.target.value)} style={styles.select}>
                        <option value="5">5 Stars</option> <option value="4">4 Stars</option> <option value="3">3 Stars</option> <option value="2">2 Stars</option> <option value="1">1 Star</option>
                    </select>
                </div>
                <textarea placeholder="Share your experience..." value={comment} onChange={(e)=>setComment(e.target.value)} style={styles.textarea} required />
                <button type="submit" className="btn btn-primary">Submit Review</button>
            </form>
        ) : <p style={{marginTop:'20px'}}>Please <a href="/login">Login</a> to review.</p>}
      </div>
    </div>
  );
};

const styles = {
  container: { padding: '100px 20px', maxWidth: '1000px', margin: '0 auto' },
  backBtn: { padding: '10px 15px', border: 'none', background: '#ddd', borderRadius: '5px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' },
  card: { background: 'var(--bg-card)', padding: '30px', borderRadius: '15px', boxShadow: 'var(--shadow)', marginBottom: '30px', position:'relative' },
  
  // Gallery
  galleryGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '15px', marginBottom: '20px' },
  mainMedia: { gridColumn: '1 / -1', height: '400px', position: 'relative', borderRadius: '10px', overflow: 'hidden', cursor: 'pointer' },
  smallMedia: { height: '100px', position: 'relative', borderRadius: '10px', overflow: 'hidden', cursor: 'pointer' },
  mediaContent: { width: '100%', height: '100%', objectFit: 'cover' },
  labelBadge: { position: 'absolute', bottom: '10px', left: '10px', background: 'rgba(0,0,0,0.7)', color: 'white', padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem' },
  playIcon: { position: 'absolute', top:'50%', left:'50%', transform:'translate(-50%, -50%)', color:'white', fontSize:'2rem' },
  
  // Modal
  modalOverlay: { position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.9)', zIndex: 9999, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '20px' },
  modalContent: { position: 'relative', maxWidth: '90%', maxHeight: '90%', display: 'flex', flexDirection: 'column', alignItems: 'center' },
  fullMedia: { maxWidth: '100%', maxHeight: '85vh', borderRadius: '5px' },
  closeBtn: { position: 'absolute', top: '-40px', right: '-10px', background: 'transparent', border: 'none', color: 'white', fontSize: '2rem', cursor: 'pointer' },
  modalLabel: { color: 'white', marginTop: '10px', fontSize: '1.2rem', fontWeight: '500' },

  // Buttons
  btnSold: { padding: '10px 20px', background: '#e17055', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight:'bold' },
  btnAvailable: { padding: '10px 20px', background: '#00b894', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight:'bold' },
  btnDelete: { padding: '10px 20px', background: '#d63031', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight:'bold' },
  
  soldBanner: { position: 'absolute', top: '20px', right: '-10px', background: '#d63031', color: 'white', padding: '10px 40px', transform: 'rotate(45deg)', fontWeight: 'bold', fontSize: '1.2rem', boxShadow: '0 5px 15px rgba(0,0,0,0.2)', zIndex: 10 },
  
  infoGrid: { display: 'flex', gap: '20px', marginTop: '15px', fontSize: '1.1rem', color: '#555' },
  ownerSection: { marginTop:'30px', padding:'25px', background:'#f8f9fa', borderRadius:'12px', border: '1px solid #e9ecef' },
  reviewItem: { borderBottom: '1px solid #eee', padding: '15px 0', display:'flex', justifyContent:'space-between', alignItems:'start' },
  deleteSmallBtn: { background: 'transparent', border: 'none', color: '#ff7675', cursor: 'pointer', fontSize: '1.2rem' },
  select: { padding:'8px', borderRadius: '5px', border: '1px solid #ddd' },
  textarea: { width:'100%', padding:'10px', minHeight:'80px', marginBottom:'10px', borderRadius: '5px', border: '1px solid #ddd' }
};

export default PropertyDetailsPage;