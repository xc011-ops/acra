const express = require('express');
const axios = require('axios');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const cors = require('cors');
const path = require('path');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'client/build')));

let visits = [];
const VISITS_FILE = 'visits.json';

// Load visits from file
if (fs.existsSync(VISITS_FILE)) {
  visits = JSON.parse(fs.readFileSync(VISITS_FILE));
}

// Route to create a tracking link
app.post('/api/create-link', (req, res) => {
  const id = uuidv4();
  res.json({ link: `${req.protocol}://${req.get('host')}/track/${id}` });
});

// Route to track a visit
app.get('/track/:id', async (req, res) => {
  const id = req.params.id;
  try {
    const response = await axios.get('http://ipapi.co/json/');
    const location = {
      ip: response.data.ip,
      city: response.data.city,
      region: response.data.region,
      country: response.data.country_name,
      latitude: response.data.latitude,
      longitude: response.data.longitude,
      timestamp: new Date().toISOString()
    };
    visits.push({ id, ...location });
    fs.writeFileSync(VISITS_FILE, JSON.stringify(visits, null, 2));
    res.send('<h1>Visit Tracked</h1><p>Your visit has been recorded.</p>');
  } catch (error) {
    console.error('Error fetching location:', error);
    res.status(500).send('Error tracking visit');
  }
});

// Route to get visits
app.get('/api/visits', (req, res) => {
  res.json(visits);
});

// Catch all handler: send back React's index.html file
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname + '/client/build/index.html'));
});

app.listen(3000, () => {
  console.log('Server running on port 3000');
});