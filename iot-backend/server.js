const express = require('express');
const bodyParser = require('body-parser');
const admin = require('firebase-admin');

// Import your service account key
const serviceAccount = require('./serviceAccountKey.json');

// Initialize Firebase Admin SDK
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();
const app = express();

app.use(bodyParser.json());

// Endpoint to receive data from ESP32
app.post('/data', async (req, res) => {
  const data = req.body;
  console.log("Received data:", data); // Log to console to verify reception

  try {
    // Add data to Firestore 'sensorData' collection
    await db.collection('sensorData').add({
        ...data,
        timestamp: admin.firestore.FieldValue.serverTimestamp() // Useful to sort by time later
    });
    res.status(200).send('Data saved successfully');
  } catch (error) {
    console.error("Error saving data:", error);
    res.status(500).send(error.toString());
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});