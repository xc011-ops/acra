import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

function App() {
  const [link, setLink] = useState('');
  const [visits, setVisits] = useState([]);

  const createLink = async () => {
    try {
      const response = await axios.post('/api/create-link');
      setLink(response.data.link);
    } catch (error) {
      console.error('Error creating link:', error);
    }
  };

  const fetchVisits = async () => {
    try {
      const response = await axios.get('/api/visits');
      setVisits(response.data);
    } catch (error) {
      console.error('Error fetching visits:', error);
    }
  };

  useEffect(() => {
    fetchVisits();
  }, []);

  const center = visits.length > 0 ? [visits[0].latitude, visits[0].longitude] : [51.505, -0.09];

  return (
    <div className="App">
      <h1>Tracking Link Creator</h1>
      <button onClick={createLink}>Create Tracking Link</button>
      {link && <p>Tracking Link: <a href={link} target="_blank" rel="noopener noreferrer">{link}</a></p>}
      <button onClick={fetchVisits}>Refresh Visits</button>
      <h2>Visits</h2>
      <ul>
        {visits.map((visit, index) => (
          <li key={index}>{visit.timestamp} - {visit.city}, {visit.country} - IP: {visit.ip}</li>
        ))}
      </ul>
      <MapContainer center={center} zoom={13} style={{ height: '400px', width: '100%' }}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenMap</a> contributors'
        />
        {visits.map((visit, index) => (
          visit.latitude && visit.longitude && (
            <Marker key={index} position={[visit.latitude, visit.longitude]}>
              <Popup>
                {visit.city}, {visit.country}<br />
                IP: {visit.ip}<br />
                Time: {visit.timestamp}
              </Popup>
            </Marker>
          )
        ))}
      </MapContainer>
    </div>
  );
}

export default App;
