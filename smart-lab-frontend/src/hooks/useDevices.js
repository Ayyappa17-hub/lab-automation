import { useState, useEffect } from 'react';
import deviceService from '../services/deviceService';
import toast from 'react-hot-toast';

export const useDevices = (labId) => {
  const [devices, setDevices] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!labId) return;
    
    const unsubscribe = deviceService.listenToDevices(labId, (devicesData) => {
      console.log('📡 Devices received:', devicesData);
      setDevices(devicesData);
      setLoading(false);
    });

    return () => unsubscribe && unsubscribe();
  }, [labId]);

  const controlDevice = async (deviceId, status) => {
    try {
      // Get device info BEFORE calling the service
      const device = devices[deviceId];
      const deviceName = device?.name || deviceId;
      
      console.log(`Controlling ${deviceName} (${deviceId}) → ${status}`);
      
      await deviceService.controlDevice(labId, deviceId, status);
      toast.success(`${deviceName} turned ${status}`);
    } catch (error) {
      console.error('Control error:', error);
      toast.error(`Failed to control device: ${error.message}`);
    }
  };

  const controlAllDevices = async (status) => {
    try {
      await deviceService.controlAllDevices(labId, status);
      toast.success(`All devices turned ${status}`);
    } catch (error) {
      console.error('Control all error:', error);
      toast.error(`Failed to control devices: ${error.message}`);
    }
  };

  const getStats = () => {
    const deviceArray = Object.entries(devices).map(([id, data]) => ({ id, ...data }));
    return {
      lightsOn: deviceArray.filter(d => d.type === 'light' && d.status === 'on').length,
      fansOn: deviceArray.filter(d => d.type === 'fan' && d.status === 'on').length,
      manualOverrides: deviceArray.filter(d => d.controlMode === 'manual').length
    };
  };

  return { devices, loading, controlDevice, controlAllDevices, getStats };
};