import { db } from '../config/firebase.js';

class ScheduleAutomationService {
  constructor() {
    this.isRunning = false;
    this.checkInterval = null;
    this.lastCheckedMinute = null;
    this.currentActiveEvent = {}; // Track active event per lab
  }

  start() {
    if (this.isRunning) {
      console.log('⚠️ Schedule automation already running');
      return;
    }

    this.isRunning = true;
    console.log('✅ Schedule automation started');
    
    // Run immediately on start to sync current state
    console.log('🔍 Performing initial sync...');
    this.checkAndExecuteSchedules();
    
    // Check every minute
    this.checkInterval = setInterval(() => {
      this.checkAndExecuteSchedules();
    }, 60000);
  }

  stop() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
    this.isRunning = false;
    console.log('⏹️ Schedule automation stopped');
  }

  async checkAndExecuteSchedules() {
    try {
      const now = new Date();
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const currentDay = days[now.getDay()];
      const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

      const checkKey = `${currentDay}-${currentTime}`;
      if (this.lastCheckedMinute === checkKey) {
        return;
      }
      this.lastCheckedMinute = checkKey;

      console.log(`\n🔍 [${currentTime}] Checking schedules for ${currentDay}`);

      const labsSnapshot = await db.ref('labs').once('value');
      const labs = labsSnapshot.val();

      if (!labs) {
        console.log('⚠️ No labs found');
        return;
      }

      for (const [labId] of Object.entries(labs)) {
        await this.processLabSchedule(labId, currentDay, currentTime);
      }
    } catch (error) {
      console.error('❌ Schedule check error:', error);
    }
  }

  async processLabSchedule(labId, currentDay, currentTime) {
    try {
      const scheduleSnapshot = await db.ref(`schedules/${labId}`).once('value');
      const schedule = scheduleSnapshot.val();

      if (!schedule?.events) {
        console.log(`⚠️ No schedule found for ${labId}`);
        // NO ACTION - Don't touch devices during idle time
        this.currentActiveEvent[labId] = null;
        return;
      }

      const todaySchedule = schedule.events.find(d => d.day === currentDay);
      if (!todaySchedule?.events || todaySchedule.events.length === 0) {
        console.log(`📅 No events scheduled for ${currentDay} in ${labId}`);
        // NO ACTION - Don't touch devices during idle time
        this.currentActiveEvent[labId] = null;
        return;
      }

      let foundActiveEvent = null;
      let eventStarting = null;
      let eventEnding = null;

      // Check all events
      for (const event of todaySchedule.events) {
        const isStartTime = currentTime === event.startTime;
        const isEndTime = currentTime === event.endTime;
        const isWithinEvent = currentTime >= event.startTime && currentTime < event.endTime;

        if (isStartTime) {
          eventStarting = event;
        }
        if (isEndTime) {
          eventEnding = event;
        }
        if (isWithinEvent) {
          foundActiveEvent = event;
        }
      }

      // Handle event ending
      if (eventEnding) {
        console.log(`🔴 Event ending: ${eventEnding.name}`);
        await this.turnOffDevices(labId, eventEnding.name);
        this.currentActiveEvent[labId] = null;
      }

      // Handle event starting (might be immediate after previous ends)
      if (eventStarting) {
        console.log(`🟢 Event starting: ${eventStarting.name}`);
        await this.turnOnDevices(labId, eventStarting.devices, eventStarting.name);
        this.currentActiveEvent[labId] = eventStarting.name;
        return; // Event just started, don't check other conditions
      }

      // If we're in an active event
      if (foundActiveEvent) {
        // Check if this is a NEW active event (first time detecting it)
        if (this.currentActiveEvent[labId] !== foundActiveEvent.name) {
          console.log(`🟢 Active event detected: ${foundActiveEvent.name}`);
          console.log(`   Turning ON all devices...`);
          await this.turnOnDevices(labId, foundActiveEvent.devices, foundActiveEvent.name);
          this.currentActiveEvent[labId] = foundActiveEvent.name;
        } else {
          // Already tracking this event, just log
          console.log(`✓ Ongoing event: ${foundActiveEvent.name} - Manual controls respected`);
        }
        return;
      }

      // No active event - idle time
      if (this.currentActiveEvent[labId] !== null) {
        console.log(`📭 Idle time - Manual controls allowed`);
        this.currentActiveEvent[labId] = null;
      } else {
        console.log(`✓ Idle time - No action needed`);
      }
      
      // CRITICAL: DO NOT turn off devices during idle time
      // Users should be able to manually control devices when no event is active

    } catch (error) {
      console.error(`❌ Error processing ${labId}:`, error);
    }
  }

  async turnOnDevices(labId, devices, eventName) {
    try {
      const updates = {};
      const timestamp = Date.now();
      
      console.log(`💡 Turning ON devices for: ${eventName}`);
      console.log(`   Devices: ${devices.join(', ')}`);
      
      // Turn ON all event devices
      devices.forEach(deviceId => {
        updates[`labs/${labId}/devices/${deviceId}/status`] = 'on';
        updates[`labs/${labId}/devices/${deviceId}/lastUpdated`] = timestamp;
        updates[`labs/${labId}/devices/${deviceId}/lastEvent`] = eventName;
      });

      // Update lab state
      updates[`labs/${labId}/systemMode`] = 'auto';
      updates[`labs/${labId}/currentEvent`] = {
        name: eventName,
        startedAt: timestamp
      };
      
      await db.ref().update(updates);
      console.log(`✅ All devices turned ON for event`);
    } catch (error) {
      console.error('❌ Error turning on devices:', error);
    }
  }

  async turnOffDevices(labId, eventName) {
    try {
      const updates = {};
      const timestamp = Date.now();
      
      console.log(`🔌 Turning OFF all devices after: ${eventName}`);
      
      // Get all devices
      const devicesSnapshot = await db.ref(`labs/${labId}/devices`).once('value');
      const allDevices = devicesSnapshot.val();

      if (allDevices) {
        // Turn OFF ALL devices
        Object.keys(allDevices).forEach(deviceId => {
          updates[`labs/${labId}/devices/${deviceId}/status`] = 'off';
          updates[`labs/${labId}/devices/${deviceId}/lastUpdated`] = timestamp;
          updates[`labs/${labId}/devices/${deviceId}/lastEvent`] = `Ended: ${eventName}`;
        });
      }

      // Update lab state
      updates[`labs/${labId}/systemMode`] = 'auto';
      updates[`labs/${labId}/currentEvent`] = null;
      
      await db.ref().update(updates);
      console.log(`✅ All devices turned OFF after event`);
    } catch (error) {
      console.error('❌ Error turning off devices:', error);
    }
  }
}

export default new ScheduleAutomationService();