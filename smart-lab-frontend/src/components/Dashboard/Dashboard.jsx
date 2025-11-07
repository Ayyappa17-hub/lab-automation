import { useState, useEffect } from 'react';
import { Lightbulb, Fan, Settings, Power, Lock, Unlock } from 'lucide-react';
import { ref, onValue, update, get } from 'firebase/database';
import { realtimeDb } from '../../config/firebase';
import { useSchedule } from '../../hooks/useSchedule';
import Loading from '../Shared/Loading';
import ToggleSwitch from '../Shared/ToggleSwitch';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const labId = 'IOTLAB';
  const [devices, setDevices] = useState({});
  const [loading, setLoading] = useState(true);
  const { schedule } = useSchedule(labId);
  const [systemMode, setSystemMode] = useState('auto'); // Local UI state
  const [labSystemMode, setLabSystemMode] = useState('auto'); // Firebase state
  const [currentEvent, setCurrentEvent] = useState(null);
  const [nextEvent, setNextEvent] = useState(null);

  // Listen to lab system mode from Firebase
  useEffect(() => {
    const modeRef = ref(realtimeDb, `labs/${labId}/systemMode`);
    const unsubscribe = onValue(modeRef, (snapshot) => {
      const mode = snapshot.val() || 'auto';
      setLabSystemMode(mode);
      setSystemMode(mode);
      console.log('🔧 Lab system mode:', mode);
    });
    return () => unsubscribe();
  }, [labId]);

  // Test Firebase connection
  useEffect(() => {
    const testConnection = async () => {
      try {
        console.log('🔥 Testing Firebase connection...');
        const testRef = ref(realtimeDb, 'labs');
        const snapshot = await get(testRef);
        console.log('✅ Firebase connected! Data:', snapshot.exists());
      } catch (error) {
        console.error('❌ Firebase connection failed:', error);
        toast.error('Firebase connection failed. Check console.');
      }
    };
    testConnection();
  }, []);

  // Listen to devices in real-time
  useEffect(() => {
    console.log('📡 Setting up Firebase listener for devices...');
    const devicesRef = ref(realtimeDb, `labs/${labId}/devices`);
    
    const unsubscribe = onValue(devicesRef, (snapshot) => {
      const data = snapshot.val();
      console.log('🔥 Firebase devices update:', data);
      
      if (data) {
        setDevices(data);
      } else {
        console.log('⚠️ No devices found, creating defaults...');
        const defaultDevices = {
          L1: { id: 'L1', name: 'Light 1', type: 'light', status: 'off' },
          L2: { id: 'L2', name: 'Light 2', type: 'light', status: 'off' },
          L3: { id: 'L3', name: 'Light 3', type: 'light', status: 'off' },
          L4: { id: 'L4', name: 'Light 4', type: 'light', status: 'off' },
          F1: { id: 'F1', name: 'Fan 1', type: 'fan', status: 'off' },
          F2: { id: 'F2', name: 'Fan 2', type: 'fan', status: 'off' },
          F3: { id: 'F3', name: 'Fan 3', type: 'fan', status: 'off' },
          F4: { id: 'F4', name: 'Fan 4', type: 'fan', status: 'off' }
        };
        setDevices(defaultDevices);
        update(ref(realtimeDb, `labs/${labId}/devices`), defaultDevices)
          .then(() => console.log('✅ Default devices created'))
          .catch(err => console.error('❌ Failed to create devices:', err));
      }
      setLoading(false);
    }, (error) => {
      console.error('❌ Firebase listener error:', error);
      toast.error(`Firebase error: ${error.message}`);
      setLoading(false);
    });

    return () => {
      console.log('🔌 Cleaning up Firebase listener');
      unsubscribe();
    };
  }, [labId]);

  // Check current and next event
  useEffect(() => {
    if (!schedule?.events) return;

    const now = new Date();
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const currentDay = days[now.getDay()];
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

    const todaySchedule = schedule.events.find(d => d.day === currentDay);
    if (!todaySchedule?.events) {
      setCurrentEvent(null);
      setNextEvent(null);
      return;
    }

    let foundCurrent = null;
    let foundNext = null;

    todaySchedule.events.forEach(event => {
      if (currentTime >= event.startTime && currentTime < event.endTime) {
        foundCurrent = event;
      } else if (currentTime < event.startTime && !foundNext) {
        foundNext = event;
      }
    });

    setCurrentEvent(foundCurrent);
    setNextEvent(foundNext);
  }, [schedule]);

  const handleDeviceToggle = async (deviceId, deviceName, currentStatus) => {
    console.group('🎯 Device Toggle');
    console.log('Device ID:', deviceId);
    console.log('Device Name:', deviceName);
    console.log('Current Status:', currentStatus);
    console.log('System Mode:', systemMode);

    if (systemMode === 'auto') {
      console.log('❌ Blocked: System in AUTO mode');
      console.groupEnd();
      toast.error('Switch to MANUAL mode first');
      return;
    }

    const newStatus = currentStatus === 'on' ? 'off' : 'on';
    console.log('New Status:', newStatus);

    try {
      const devicePath = `labs/${labId}/devices/${deviceId}`;
      console.log('Firebase Path:', devicePath);

      const updates = {
        [`${devicePath}/status`]: newStatus,
        [`${devicePath}/lastUpdated`]: Date.now(),
        [`${devicePath}/manuallyControlled`]: true // Mark as manually controlled
      };

      console.log('Update Object:', updates);

      const dbRef = ref(realtimeDb);
      console.log('Sending to Firebase...');
      
      await update(dbRef, updates);
      
      console.log('✅ Firebase update SUCCESS!');
      toast.success(`${deviceName} turned ${newStatus}`);
    } catch (error) {
      console.error('❌ Firebase update FAILED:', error);
      toast.error(`Failed: ${error.message}`);
    }
    console.groupEnd();
  };

  const handleAllDevices = async (status) => {
    if (systemMode === 'auto') {
      toast.error('Switch to MANUAL mode first');
      return;
    }

    console.log('🔄 Turning all devices:', status);

    try {
      const updates = {};
      Object.keys(devices).forEach(deviceId => {
        updates[`labs/${labId}/devices/${deviceId}/status`] = status;
        updates[`labs/${labId}/devices/${deviceId}/lastUpdated`] = Date.now();
        updates[`labs/${labId}/devices/${deviceId}/manuallyControlled`] = true;
      });

      console.log('All devices update:', updates);
      await update(ref(realtimeDb), updates);
      console.log('✅ All devices updated');
      toast.success(`All devices turned ${status}`);
    } catch (error) {
      console.error('❌ Error:', error);
      toast.error('Failed to control devices');
    }
  };

 const toggleSystemMode = async () => {
    const newMode = systemMode === 'auto' ? 'manual' : 'auto';
    
    try {
      // Update system mode in Firebase
      await update(ref(realtimeDb, `labs/${labId}`), {
        systemMode: newMode,
        systemModeChangedAt: Date.now()
      });

      setSystemMode(newMode);
      
      if (newMode === 'auto') {
        toast.success('AUTO mode - Schedule controls devices');
      } else {
        toast.success('MANUAL mode - You control devices (Schedule still runs in background)');
      }
    } catch (error) {
      console.error('Error toggling mode:', error);
      toast.error('Failed to change mode');
    }
  };

  if (loading) return <Loading message="Loading dashboard..." />;

  const allLights = ['L1', 'L2', 'L3', 'L4'].map(id => {
    const device = devices[id] || { status: 'off', type: 'light', name: `Light ${id.slice(1)}` };
    return { ...device, id };
  });
  
  const allFans = ['F1', 'F2', 'F3', 'F4'].map(id => {
    const device = devices[id] || { status: 'off', type: 'fan', name: `Fan ${id.slice(1)}` };
    return { ...device, id };
  });

  const lightsOn = allLights.filter(d => d.status === 'on').length;
  const fansOn = allFans.filter(d => d.status === 'on').length;
  const manuallyControlled = [...allLights, ...allFans].filter(d => d.manuallyControlled === true).length;

  return (
    <div>
      {/* System Status */}
      <div className="card">
        <h2 className="card-title">System Status</h2>
        <div className="stats-grid">
          <div className="stat-card primary">
            <div className="stat-label">Current Mode</div>
            <div className="stat-value" style={{ fontSize: '1.125rem' }}>
              {systemMode === 'auto' ? 'AUTO' : 'MANUAL'}
            </div>
            <div className="stat-subtext">{systemMode === 'auto' ? 'Schedule Controls' : 'Manual Control Active'}</div>
          </div>
          
          <div className="stat-card success">
            <div className="stat-label">Active Event</div>
            <div className="stat-value" style={{ fontSize: '1rem' }}>
              {currentEvent ? currentEvent.name : 'No Active Class'}
            </div>
            <div className="stat-subtext">
              {currentEvent ? `${currentEvent.startTime} to ${currentEvent.endTime}` : 'Lab is idle'}
            </div>
          </div>
          
          <div className="stat-card info">
            <div className="stat-label">Next Event</div>
            <div className="stat-value" style={{ fontSize: '1rem' }}>
              {nextEvent ? nextEvent.name : 'No More Classes'}
            </div>
            <div className="stat-subtext">
              {nextEvent ? `${nextEvent.startTime} to ${nextEvent.endTime}` : 'Check schedule'}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Controls */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            <Power size={24} />
            Quick Controls
          </h2>
          <div className="btn-group">
            <button onClick={toggleSystemMode} className={`btn ${systemMode === 'auto' ? 'btn-primary' : 'btn-secondary'}`}>
              {systemMode === 'auto' ? <Lock size={16} /> : <Unlock size={16} />}
              {systemMode === 'auto' ? 'AUTO Mode' : 'MANUAL Mode'}
            </button>
            <button onClick={() => handleAllDevices('on')} className="btn btn-success" disabled={systemMode === 'auto'}>
              All On
            </button>
            <button onClick={() => handleAllDevices('off')} className="btn btn-danger" disabled={systemMode === 'auto'}>
              All Off
            </button>
          </div>
        </div>

       {systemMode === 'auto' && (
          <div className="alert alert-info mb-4">
            <Lock size={20} style={{ display: 'inline', marginRight: '8px' }} />
            <strong>AUTO Mode:</strong> Manual controls disabled. Schedule automation is active.
          </div>
        )}

        {systemMode === 'manual' && (
          <div className="alert alert-warning mb-4">
            <Unlock size={20} style={{ display: 'inline', marginRight: '8px' }} />
            <strong>MANUAL Mode:</strong> You can control devices. Schedule automation runs in background and will override at event start/end times.
          </div>
        )}

        {/* Lights */}
        <div className="grid grid-cols-4">
          {allLights.map(light => (
            <div key={light.id} className={`device-card ${light.status === 'on' ? 'light-on' : 'light-off'}`}>
              <div className="device-header">
                <div className="device-info">
                  <Lightbulb size={24} className={light.status === 'on' ? 'device-icon-on' : 'device-icon-off'} />
                  <div>
                    <div className="device-name">{light.name}</div>
                    <div className="device-status">{light.status}</div>
                  </div>
                </div>
                <ToggleSwitch
                  checked={light.status === 'on'}
                  onChange={() => handleDeviceToggle(light.id, light.name, light.status)}
                  disabled={systemMode === 'auto'}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Fans */}
        <div className="grid grid-cols-4 mt-4">
          {allFans.map(fan => (
            <div key={fan.id} className={`device-card ${fan.status === 'on' ? 'fan-on' : 'fan-off'}`}>
              <div className="device-header">
                <div className="device-info">
                  <Fan size={24} className={fan.status === 'on' ? 'device-icon-on' : 'device-icon-off'} style={{ color: fan.status === 'on' ? '#3b82f6' : '#9ca3af' }} />
                  <div>
                    <div className="device-name">{fan.name}</div>
                    <div className="device-status">{fan.status}</div>
                  </div>
                </div>
                <ToggleSwitch
                  checked={fan.status === 'on'}
                  onChange={() => handleDeviceToggle(fan.id, fan.name, fan.status)}
                  disabled={systemMode === 'auto'}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Stats */}
        <div className="stats-grid mt-6" style={{ paddingTop: '1.5rem', borderTop: '1px solid var(--gray-200)' }}>
          <div className="stat-card warning">
            <Lightbulb size={32} style={{ color: '#eab308', margin: '0 auto 0.5rem' }} />
            <div className="stat-value">{lightsOn}/4</div>
            <div className="stat-label">Lights Active</div>
          </div>
          <div className="stat-card primary">
            <Fan size={32} style={{ color: '#3b82f6', margin: '0 auto 0.5rem' }} />
            <div className="stat-value">{fansOn}/4</div>
            <div className="stat-label">Fans Active</div>
          </div>
          <div className="stat-card warning">
            <Settings size={32} style={{ color: '#f97316', margin: '0 auto 0.5rem' }} />
            <div className="stat-value">{manuallyControlled}</div>
            <div className="stat-label">Manual Overrides</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;