import React, { useState, useEffect, useCallback } from 'react';
import api from './api'; // Import your custom centralized API instance

function App() {
  // Authentication State
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);

  // Application Data States
  const [events, setEvents] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [editingId, setEditingId] = useState(null);

  const handleLogout = useCallback(() => {
    setToken('');
    localStorage.removeItem('token');
    setEvents([]);
  }, []);

  // Centralized Data Fetcher
  const fetchEvents = useCallback(async () => {
    try {
      const res = await api.get('events/'); // Clean endpoint routes!
      setEvents(res.data);
    } catch (err) {
      console.error("Error fetching events", err);
      if (err.response?.status === 401) handleLogout();
    }
  }, [handleLogout]);

  useEffect(() => {
    if (token) {
      fetchEvents();
    }
  }, [token, fetchEvents]);

  const handleAuth = async (e) => {
    e.preventDefault();
    try {
      if (isRegistering) {
        await api.post('register/', { username, email, password });
        alert("Registration complete! Please log in.");
        setIsRegistering(false);
      } else {
        const res = await api.post('login/', { username, password });
        setToken(res.data.access);
        localStorage.setItem('token', res.data.access);
      }
      setPassword('');
    } catch (err) {
      alert(err.response?.data ? JSON.stringify(err.response.data) : "Auth action failed");
    }
  };

  const handleSaveEvent = async (e) => {
    e.preventDefault();
    const payload = { title, description, scheduled_time: scheduledTime };
    try {
      if (editingId) {
        await api.put(`events/${editingId}/`, payload);
        setEditingId(null);
      } else {
        await api.post('events/', payload);
        alert("Event saved! Notification logged in your backend terminal console.");
      }
      setTitle('');
      setDescription('');
      setScheduledTime('');
      fetchEvents();
    } catch (err) {
      alert("Failed to save event data");
    }
  };

  const handleEditClick = (eventItem) => {
    setEditingId(eventItem.id);
    setTitle(eventItem.title);
    setDescription(eventItem.description);
    setScheduledTime(eventItem.scheduled_time.substring(0, 16));
  };

  const handleDeleteEvent = async (id) => {
    if (!window.confirm("Delete this scheduled event?")) return;
    try {
      await api.delete(`events/${id}/`);
      fetchEvents();
    } catch (err) {
      alert("Failed to drop event record");
    }
  };

  if (!token) {
    return (
      <div style={{ maxWidth: '400px', margin: '50px auto', fontFamily: 'sans-serif', padding: '20px', border: '1px solid #ddd', borderRadius: '8px' }}>
        <h2>{isRegistering ? 'Create Account' : 'Secure Sign In'}</h2>
        <form onSubmit={handleAuth}>
          <div style={{ marginBottom: '12px' }}>
            <label>Username: </label>
            <input type="text" required style={{ width: '100%', padding: '6px' }} value={username} onChange={e => setUsername(e.target.value)} />
          </div>
          {isRegistering && (
            <div style={{ marginBottom: '12px' }}>
              <label>Email Address: </label>
              <input type="email" required style={{ width: '100%', padding: '6px' }} value={email} onChange={e => setEmail(e.target.value)} />
            </div>
          )}
          <div style={{ marginBottom: '12px' }}>
            <label>Password: </label>
            <input type="password" required style={{ width: '100%', padding: '6px' }} value={password} onChange={e => setPassword(e.target.value)} />
          </div>
          <button type="submit" style={{ width: '100%', padding: '10px', background: '#007bff', color: '#fff', border: 'none', cursor: 'pointer' }}>
            {isRegistering ? 'Register' : 'Login'}
          </button>
        </form>
        <p style={{ marginTop: '15px', textAlign: 'center' }}>
          <button onClick={() => setIsRegistering(!isRegistering)} style={{ background: 'none', border: 'none', color: '#007bff', cursor: 'pointer', textDecoration: 'underline' }}>
            {isRegistering ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
          </button>
        </p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '800px', margin: '30px auto', fontFamily: 'sans-serif', padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #eee', paddingBottom: '10px' }}>
        <h1>Scheduler Dashboard</h1>
        <button onClick={handleLogout} style={{ padding: '6px 12px', background: '#dc3545', color: '#fff', border: 'none', cursor: 'pointer' }}>Logout</button>
      </div>

      <div style={{ background: '#f8f9fa', padding: '20px', borderRadius: '6px', marginTop: '20px' }}>
        <h3>{editingId ? 'Modify Scheduled Event' : 'Create New Event'}</h3>
        <form onSubmit={handleSaveEvent}>
          <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
            <input type="text" placeholder="Event Title" required style={{ flex: 2, padding: '8px' }} value={title} onChange={e => setTitle(e.target.value)} />
            <input type="datetime-local" required style={{ flex: 1, padding: '8px' }} value={scheduledTime} onChange={e => setScheduledTime(e.target.value)} />
          </div>
          <textarea placeholder="Event Description / Notes (Optional)" style={{ width: '100%', boxSizing: 'border-box', padding: '8px', marginBottom: '10px', height: '60px' }} value={description} onChange={e => setDescription(e.target.value)} />
          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="submit" style={{ padding: '10px 20px', background: '#28a745', color: '#fff', border: 'none', cursor: 'pointer' }}>
              {editingId ? 'Update Event' : 'Schedule Event'}
            </button>
            {editingId && <button type="button" onClick={() => { setEditingId(null); setTitle(''); setDescription(''); setScheduledTime(''); }} style={{ padding: '10px 20px', background: '#6c757d', color: '#fff', border: 'none', cursor: 'pointer' }}>Cancel</button>}
          </div>
        </form>
      </div>

      <h3 style={{ marginTop: '30px' }}>Your Upcoming Timeline</h3>
      {events.length === 0 ? <p>No events scheduled yet.</p> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          {events.map(item => (
            <div key={item.id} style={{ border: '1px solid #e0e0e0', borderRadius: '6px', padding: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h4 style={{ margin: '0 0 5px 0', color: '#333' }}>{item.title}</h4>
                <p style={{ margin: '0 0 5px 0', fontSize: '14px', color: '#666' }}>{item.description || 'No description added.'}</p>
                <small style={{ color: '#007bff', fontWeight: 'bold' }}>📅 {new Date(item.scheduled_time).toLocaleString()}</small>
              </div>
              <div style={{ display: 'flex', gap: '5px' }}>
                <button onClick={() => handleEditClick(item)} style={{ padding: '5px 10px', background: '#ffc107', border: 'none', cursor: 'pointer' }}>Edit</button>
                <button onClick={() => handleDeleteEvent(item.id)} style={{ padding: '5px 10px', background: '#dc3545', color: '#fff', border: 'none', cursor: 'pointer' }}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;