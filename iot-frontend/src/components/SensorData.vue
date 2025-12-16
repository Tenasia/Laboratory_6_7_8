<template>
  <div class="sensor-container">
    <h1>Sensor Management (Pinia CRUD)</h1>

    <div class="add-form">
      <h3>Add New Reading</h3>
      <input v-model="newTemp" type="number" placeholder="Temperature" />
      <input v-model="newHum" type="number" placeholder="Humidity" />
      <button @click="addNew" :disabled="!newTemp || !newHum">Add Data</button>
    </div>

    <ul class="sensor-list">
      <li v-for="data in sensorStore.sensorData" :key="data.id" class="sensor-item">
        
        <div v-if="editingId !== data.id" class="display-mode">
          <div class="info">
            <strong>Temp:</strong> {{ data.temperature }}°C | 
            <strong>Hum:</strong> {{ data.humidity }}%
          </div>
          <div class="actions">
            <button @click="startEditing(data)" class="edit-btn">Edit</button>
            <button @click="sensorStore.deleteSensorData(data.id)" class="delete-btn">X</button>
          </div>
        </div>

        <div v-else class="edit-mode">
          <input v-model="editTemp" type="number" placeholder="Temp" />
          <input v-model="editHum" type="number" placeholder="Hum" />
          <button @click="saveEdit(data.id)" class="save-btn">Save</button>
          <button @click="cancelEdit" class="cancel-btn">Cancel</button>
        </div>

      </li>
    </ul>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useSensorStore } from '../stores/sensorStore';

const sensorStore = useSensorStore();

// Form Inputs
const newTemp = ref('');
const newHum = ref('');
const editTemp = ref('');
const editHum = ref('');
const editingId = ref(null); // Tracks which row is being edited

onMounted(() => {
  sensorStore.fetchSensorData();
});

// --- FUNCTIONS ---

// Add Data
const addNew = async () => {
  await sensorStore.addSensorData({
    temperature: parseFloat(newTemp.value),
    humidity: parseFloat(newHum.value),
    timestamp: new Date()
  });
  newTemp.value = '';
  newHum.value = '';
};

// Start Editing
const startEditing = (data) => {
  editingId.value = data.id;
  editTemp.value = data.temperature;
  editHum.value = data.humidity;
};

// Save Edits
const saveEdit = async (id) => {
  await sensorStore.updateSensorData(id, {
    temperature: parseFloat(editTemp.value),
    humidity: parseFloat(editHum.value)
  });
  editingId.value = null; // Exit edit mode
};

// Cancel Edit
const cancelEdit = () => {
  editingId.value = null;
};
</script>

<style scoped>
.sensor-container {
  max-width: 600px;
  margin: 0 auto;
  font-family: 'Segoe UI', sans-serif;
  color: white;
}
.add-form {
  background: #333;
  padding: 15px;
  border-radius: 8px;
  margin-bottom: 20px;
  display: flex;
  gap: 10px;
  align-items: center;
}
.add-form input, .edit-mode input {
  padding: 8px;
  border-radius: 4px;
  border: none;
  width: 80px;
}
.sensor-list { list-style: none; padding: 0; }
.sensor-item {
  background: #2c2c2c;
  margin-bottom: 10px;
  padding: 15px;
  border-radius: 8px;
  border-left: 5px solid #42b883;
}
.display-mode, .edit-mode {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
button { cursor: pointer; border: none; padding: 5px 10px; border-radius: 4px; margin-left: 5px; color: white; }
.add-form button { background: #42b883; }
.edit-btn { background: #3498db; }
.delete-btn { background: #e74c3c; }
.save-btn { background: #27ae60; }
.cancel-btn { background: #7f8c8d; }
</style>