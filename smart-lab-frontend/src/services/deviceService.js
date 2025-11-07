import { ref, set, onValue, update } from 'firebase/database';
import { realtimeDb } from '../config/firebase';

class DeviceService {
  listenToDevices(labId, callback) {
    const devicesRef = ref(realtimeDb, `labs/${labId}/devices`);
    return onValue(devicesRef, (snapshot) => {
      const devices = snapshot.val() || {};
      console.log('📡 Devices updated:', devices);
      callback(devices);
    }, (error) => {
      console.error('❌ Device listener error:', error);
    });
  }

  async controlDevice(labId, deviceId, status) {
    console.log(`🎛️ Controlling ${deviceId} → ${status}`);
    
    const updates = {};
    updates[`labs/${labId}/devices/${deviceId}/status`] = status;
    updates[`labs/${labId}/devices/${deviceId}/lastUpdated`] = Date.now();
    updates[`labs/${labId}/devices/${deviceId}/controlMode`] = 'manual';
    
    try {
      await update(ref(realtimeDb), updates);
      console.log(`✅ ${deviceId} updated to ${status}`);
    } catch (error) {
      console.error(`❌ Control failed:`, error);
      throw error;
    }
  }

  async controlAllDevices(labId, status) {
    const devices = ['L1', 'L2', 'L3', 'L4', 'F1', 'F2', 'F3', 'F4'];
    const updates = {};
    
    devices.forEach(deviceId => {
      updates[`labs/${labId}/devices/${deviceId}/status`] = status;
      updates[`labs/${labId}/devices/${deviceId}/lastUpdated`] = Date.now();
      updates[`labs/${labId}/devices/${deviceId}/controlMode`] = 'manual';
    });
    
    try {
      await update(ref(realtimeDb), updates);
      console.log(`✅ All devices turned ${status}`);
    } catch (error) {
      console.error('❌ Control all failed:', error);
      throw error;
    }
  }
}

export default new DeviceService();