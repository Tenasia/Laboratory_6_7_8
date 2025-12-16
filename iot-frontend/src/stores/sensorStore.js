// src/stores/sensorStore.js
import { defineStore } from 'pinia';
import { db } from '../firebaseConfig'; 
import { collection, getDocs, addDoc, deleteDoc, updateDoc, doc } from 'firebase/firestore';

// Supplemental #3: In-memory cache variable [cite: 602]
const inMemoryCache = [];

export const useSensorStore = defineStore('sensor', {
  state: () => ({
    sensorData: [] 
  }),

  actions: {
    // READ: Fetch Data (Implements Supp #2 & #3)
    async fetchSensorData() {
      // Step A: Check In-Memory Cache first (Supp #3) [cite: 624]
      if (inMemoryCache.length > 0) {
        console.log("Using in-memory cache");
        this.sensorData = [...inMemoryCache];
        return;
      }

      // Step B: Check Local Storage (Supp #2) [cite: 665]
      const cachedData = localStorage.getItem('sensorData');
      if (cachedData) {
        console.log("Using Local Storage cache");
        this.sensorData = JSON.parse(cachedData);
        // Sync in-memory cache
        inMemoryCache.length = 0; 
        inMemoryCache.push(...this.sensorData);
      }

      // Step C: Fetch from Firebase (The "Truth")
      try {
        console.log("Fetching from Firebase...");
        const querySnapshot = await getDocs(collection(db, 'sensorData'));
        const freshData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));

        // Update State
        this.sensorData = freshData;
        
        // Update Caches
        this.updateLocalStorage(); 
      } catch (error) {
        console.error('Error fetching sensor data:', error);
      }
    },

    // CREATE: Add New Data (Supp #1) [cite: 658]
    async addSensorData(newData) {
      try {
        // 1. Add to Firebase
        const docRef = await addDoc(collection(db, 'sensorData'), newData);
        
        // 2. Update State locally (UI updates instantly)
        const item = { id: docRef.id, ...newData };
        this.sensorData.push(item);
        
        // 3. Update Caches
        this.updateLocalStorage();
      } catch (error) {
        console.error('Error adding data:', error);
      }
    },

    // UPDATE: Edit Existing Data (Supp #1) [cite: 76]
    async updateSensorData(id, updatedFields) {
      try {
        // 1. Update Firebase
        const docRef = doc(db, 'sensorData', id);
        await updateDoc(docRef, updatedFields);

        // 2. Update State locally
        const index = this.sensorData.findIndex(item => item.id === id);
        if (index !== -1) {
          this.sensorData[index] = { ...this.sensorData[index], ...updatedFields };
        }

        // 3. Update Caches
        this.updateLocalStorage();
      } catch (error) {
        console.error('Error updating data:', error);
      }
    },

    // DELETE: Remove Data (Supp #1) [cite: 90]
    async deleteSensorData(id) {
      try {
        await deleteDoc(doc(db, 'sensorData', id));
        this.sensorData = this.sensorData.filter(item => item.id !== id);
        this.updateLocalStorage();
      } catch (error) {
        console.error('Error deleting data:', error);
      }
    },

    // Helper: Save to LocalStorage and Memory Cache
    updateLocalStorage() {
      localStorage.setItem('sensorData', JSON.stringify(this.sensorData));
      // Sync in-memory cache
      inMemoryCache.length = 0;
      inMemoryCache.push(...this.sensorData);
    }
  }
});