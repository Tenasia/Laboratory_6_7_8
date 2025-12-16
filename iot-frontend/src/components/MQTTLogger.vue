<template>
  <div class="mqtt-container">
    <h1>Lab 8: MQTT Real-Time Monitor</h1>

    <div v-if="!mqttStore.isConnected" class="panel connection-box">
      <h3>Broker Connection</h3>
      <input v-model="host" placeholder="wss://cluster.hivemq.cloud:8884/mqtt" />
      <input v-model="username" placeholder="Username" />
      <input v-model="password" type="password" placeholder="Password" />
      <button @click="connectToBroker">Connect</button>
    </div>

    <div v-else class="dashboard">
      
      <div v-if="mqttStore.alerts.temp" class="alert-banner error">
        WARNING: Temperature is Abnormal ({{ mqttStore.alerts.temp.toUpperCase() }})!
      </div>
      <div v-if="mqttStore.alerts.hum" class="alert-banner warning">
        WARNING: Humidity is Abnormal ({{ mqttStore.alerts.hum.toUpperCase() }})!
      </div>

      <div class="chart-container">
        <div id="mainChart" style="width: 100%; height: 400px;"></div>
      </div>

      <div class="panel settings">
        <h3>Alert Thresholds</h3>
        <div class="input-group">
          <label>Max Temp:</label>
          <input type="number" v-model.number="mqttStore.thresholds.tempHigh" />
          <label>Min Temp:</label>
          <input type="number" v-model.number="mqttStore.thresholds.tempLow" />
        </div>
        <div class="input-group">
          <label>Max Hum:</label>
          <input type="number" v-model.number="mqttStore.thresholds.humHigh" />
          <label>Min Hum:</label>
          <input type="number" v-model.number="mqttStore.thresholds.humLow" />
        </div>
      </div>

      <div class="panel logs">
        <h3>Live Logs</h3>
        <ul>
          <li v-for="(log, i) in mqttStore.logs" :key="i">{{ log }}</li>
        </ul>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import { useMqttStore } from '../stores/mqttStore';
import * as echarts from 'echarts';

const mqttStore = useMqttStore();

// Default inputs (Replace these with your actual HiveMQ details to save time)
const host = ref('wss://<YOUR-CLUSTER>.hivemq.cloud:8884/mqtt');
const username = ref('YOUR_USER');
const password = ref('YOUR_PASS');

let chartInstance = null;

const connectToBroker = () => {
  mqttStore.connect(host.value, username.value, password.value);
};

// --- ECHARTS SETUP ---
const initChart = () => {
  const chartDom = document.getElementById('mainChart');
  chartInstance = echarts.init(chartDom);
  const option = {
    title: { text: 'Live Sensor Data' },
    tooltip: { trigger: 'axis' },
    legend: { data: ['Temperature', 'Humidity'] },
    xAxis: { type: 'category', data: [] },
    yAxis: { type: 'value' },
    series: [
      { name: 'Temperature', type: 'line', data: [], color: '#ff4d4d' },
      { name: 'Humidity', type: 'line', data: [], color: '#3498db' }
    ]
  };
  chartInstance.setOption(option);
};

// Watch store data to update chart
watch(
  () => [mqttStore.temperature, mqttStore.humidity],
  ([newTemp, newHum]) => {
    if (!chartInstance) return;

    const now = new Date().toLocaleTimeString();
    
    // Update chart using ECharts syntax
    const option = chartInstance.getOption();
    
    // Add new data
    option.xAxis[0].data.push(now);
    option.series[0].data.push(newTemp);
    option.series[1].data.push(newHum);

    // Keep only last 20 points
    if (option.xAxis[0].data.length > 20) {
      option.xAxis[0].data.shift();
      option.series[0].data.shift();
      option.series[1].data.shift();
    }
    
    chartInstance.setOption(option);
  }
);

onMounted(() => {
  // We initialize the chart only after we are connected and the DOM exists
  // But since the chart is inside v-else, we need to wait for connection
});

// Watch connection status to init chart when connected
watch(() => mqttStore.isConnected, (connected) => {
  if (connected) {
    setTimeout(initChart, 100); // Small delay to let v-if render
  }
});
</script>

<style scoped>
.mqtt-container { max-width: 800px; margin: 0 auto; padding: 20px; font-family: sans-serif; }
.panel { background: #f4f4f4; padding: 15px; margin-bottom: 20px; border-radius: 8px; }
.connection-box input { display: block; width: 100%; margin: 10px 0; padding: 8px; }
.alert-banner { padding: 15px; color: white; margin-bottom: 10px; font-weight: bold; border-radius: 5px; text-align: center; }
.alert-banner.error { background-color: #e74c3c; } /* Red */
.alert-banner.warning { background-color: #f39c12; } /* Orange */
.chart-container { height: 400px; margin-bottom: 20px; border: 1px solid #ddd; }
.input-group { display: flex; gap: 10px; align-items: center; margin-bottom: 5px; }
.logs { max-height: 200px; overflow-y: auto; background: #222; color: #0f0; }
.logs ul { list-style: none; padding: 0; }
.logs li { font-family: monospace; font-size: 0.9em; border-bottom: 1px solid #333; }
button { background: #42b883; color: white; border: none; padding: 10px 20px; cursor: pointer; }
</style>