// src/stores/mqttStore.js
import { defineStore } from 'pinia';
import mqtt from 'mqtt';

export const useMqttStore = defineStore('mqtt', {
  state: () => ({
    client: null,
    isConnected: false,
    temperature: 0,
    humidity: 0,
    logs: [],
    
    // Supplemental #3: Thresholds (Default values from manual)
    thresholds: {
      tempHigh: 35,
      tempLow: 20,
      humHigh: 70,
      humLow: 30
    },
    
    // Alerts status
    alerts: {
      temp: null, // 'high', 'low', or null
      hum: null
    }
  }),

  actions: {
    connect(host, username, password) {
      const options = {
        username,
        password,
        clean: true,
        connectTimeout: 4000,
        clientId: 'vue_client_' + Math.random().toString(16).substr(2, 8),
      };

      // Note: HiveMQ Cloud requires WSS (Secure WebSockets)
      // Format usually: wss://<cluster>.hivemq.cloud:8884/mqtt
      this.client = mqtt.connect(host, options);

      this.client.on('connect', () => {
        this.isConnected = true;
        this.addLog('Connected to Broker!');
        
        // Subscribe to topics
        this.client.subscribe('sensors/temp');
        this.client.subscribe('sensors/humidity');
      });

      this.client.on('message', (topic, message) => {
        const value = parseFloat(message.toString());
        this.addLog(`Received ${topic}: ${value}`);
        
        if (topic === 'sensors/temp') {
          this.temperature = value;
          this.checkTempAlerts();
        } else if (topic === 'sensors/humidity') {
          this.humidity = value;
          this.checkHumAlerts();
        }
      });

      this.client.on('error', (err) => {
        this.addLog(`Error: ${err.message}`);
        this.isConnected = false;
      });
    },

    addLog(msg) {
      const time = new Date().toLocaleTimeString();
      this.logs.unshift(`[${time}] ${msg}`);
      if (this.logs.length > 50) this.logs.pop();
    },

    // Supplemental #3: Alert Logic
    checkTempAlerts() {
      if (this.temperature > this.thresholds.tempHigh) this.alerts.temp = 'high';
      else if (this.temperature < this.thresholds.tempLow) this.alerts.temp = 'low';
      else this.alerts.temp = null;
    },

    checkHumAlerts() {
      if (this.humidity > this.thresholds.humHigh) this.alerts.hum = 'high';
      else if (this.humidity < this.thresholds.humLow) this.alerts.hum = 'low';
      else this.alerts.hum = null;
    }
  }
});