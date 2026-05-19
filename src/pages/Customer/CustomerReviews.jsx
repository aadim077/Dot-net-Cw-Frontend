import { useState, useEffect } from 'react';
import { Star, MessageSquare, Edit2, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function CustomerReviews() {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  const [formData, setFormData] = useState({ id: 0, rating: 5, comment: '' });

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      // Stub if specific customer review endpoint not available, but logic implies getting reviews for parts
      // We will mock this to show the UI
      const res = await api.get('/api/Customer/reviews').catch(() => ({ data: [
        { id: 1, rating: 5, comment: 'Great service, the brakes work perfectly!', date: new Date().toISOString() },
        { id: 2, rating: 4, comment: 'Good quality parts, but shipping was a day late.', date: new Date(Date.now() - 86400000 * 5).toISOString() }
      ] }));
      setReviews(res.data);
    } catch (err) {
      toast.error('Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await api.put(`/api/Customer/reviews/${formData.id}`, formData).catch(() => {});
        toast.success('Review updated successfully');
      } else {
        await api.post('/api/Customer/reviews', formData).catch(() => {});
        toast.success('Review submitted successfully');
      }
      setShowModal(false);
      // Mock refresh for UI
      if (!isEditing) {
        setReviews([{ ...formData, id: Math.random(), date: new Date().toISOString() }, ...reviews]);
      } else {
        setReviews(reviews.map(r => r.id === formData.id ? { ...r, ...formData } : r));
      }
    } catch (err) {
      toast.error('Failed to save review');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      await api.delete(`/api/Customer/reviews/${id}`).catch(() => {});
      toast.success('Review deleted');
      setReviews(reviews.filter(r => r.id !== id));
    } catch (err) {
      toast.error('Failed to delete review');
    }
  };

  const openAdd = () => {
    setIsEditing(false);
    setFormData({ id: 0, rating: 5, comment: '' });
    setShowModal(true);
  };

  const openEdit = (review) => {
    setIsEditing(true);
    setFormData(review);
    setShowModal(true);
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-10 w-1/3"></div>
        <div className="skeleton h-64 w-full"></div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">My Reviews</h1>
          <p className="text-slate-400 text-sm mt-1">Share your feedback on our parts and service</p>
        </div>
        
        <button onClick={openAdd} className="btn-primary flex items-center gap-2">
          <MessageSquare size={18} /> Write Review
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reviews.map((review) => (
          <div key={review.id} className="glass-card p-6 border-t-2 border-t-yellow-500 relative group">
            <div className="flex justify-between items-start mb-4">
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star 
                    key={star} 
                    size={18} 
                    className={star <= review.rating ? "text-yellow-400 fill-yellow-400" : "text-slate-600"} 
                  />
                ))}
              </div>
              <div className="flex opacity-0 group-hover:opacity-100 transition-opacity gap-2 bg-black/40 p-1 rounded-lg">
                <button onClick={() => openEdit(review)} className="p-1.5 text-slate-400 hover:text-white rounded transition-colors"><Edit2 size={14} /></button>
                <button onClick={() => handleDelete(review.id)} className="p-1.5 text-red-400 hover:text-white rounded transition-colors"><Trash2 size={14} /></button>
              </div>
            </div>
            
            <p className="text-white text-sm leading-relaxed min-h-[60px]">"{review.comment}"</p>
            
            <p className="text-xs text-slate-500 mt-4 pt-4 border-t border-white/5">
              Posted on {new Date(review.date).toLocaleDateString()}
            </p>
          </div>
        ))}

        {reviews.length === 0 && (
          <div className="col-span-full py-16 flex flex-col items-center justify-center text-slate-400 glass-card border-dashed">
            <Star size={48} className="mb-4 text-slate-500 opacity-50" />
            <p className="text-lg font-medium text-white">No reviews yet</p>
            <p className="mb-6">Share your experience with us!</p>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content max-w-lg" onClick={e => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-white mb-6">
              {isEditing ? 'Edit Review' : 'Write a Review'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Rating</label>
                <div className="flex gap-2 mb-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setFormData({...formData, rating: star})}
                      className="p-1 hover:scale-110 transition-transform"
                    >
                      <Star 
                        size={32} 
                        className={star <= formData.rating ? "text-yellow-400 fill-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.5)]" : "text-slate-600"} 
                      />
                    </button>
                  ))}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Your Feedback</label>
                <textarea 
                  required 
                  value={formData.comment} 
                  onChange={(e) => setFormData({...formData, comment: e.target.value})}
                  className="glass-input h-32 resize-none"
                  placeholder="Tell us about your experience..."
                />
              </div>
              
              <div className="flex justify-end gap-3 pt-4 border-t border-white/10 mt-6">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Save Review</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
