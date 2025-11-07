import { ref, get, set, update } from 'firebase/database';
import { realtimeDb } from '../config/firebase';

class ScheduleService {
  async getSchedule(labId) {
    const scheduleRef = ref(realtimeDb, `schedules/${labId}`);
    const snapshot = await get(scheduleRef);
    return snapshot.exists() ? snapshot.val() : null;
  }

  async updateSchedule(labId, updates) {
    const scheduleRef = ref(realtimeDb, `schedules/${labId}`);
    await update(scheduleRef, updates);
  }

  async addEvent(labId, day, event) {
    console.log('📅 Adding event to', day, ':', event);
    
    try {
      let schedule = await this.getSchedule(labId);
      
      if (!schedule) {
        console.log('⚠️ No schedule found, creating new one');
        
        schedule = {
          status: 'active',
          uploadedAt: Date.now(),
          events: [
            { day: 'Sunday', events: [] },
            { day: 'Monday', events: [] },
            { day: 'Tuesday', events: [] },
            { day: 'Wednesday', events: [] },
            { day: 'Thursday', events: [] },
            { day: 'Friday', events: [] },
            { day: 'Saturday', events: [] }
          ]
        };
      } else {
        schedule = this.ensureAllDays(schedule);
      }
      
      const dayIndex = schedule.events.findIndex(d => d.day === day);
      
      if (dayIndex < 0) {
        console.error('❌ Day not found:', day);
        throw new Error(`Failed to add day ${day}`);
      }
      
      if (!schedule.events[dayIndex].events) {
        schedule.events[dayIndex].events = [];
      }
      
      schedule.events[dayIndex].events.push(event);
      schedule.events[dayIndex].events.sort((a, b) => a.startTime.localeCompare(b.startTime));
      
      schedule.lastUpdated = Date.now();
      
      console.log('📤 Saving schedule to Firebase');
      
      await set(ref(realtimeDb, `schedules/${labId}`), schedule);
      console.log('✅ Event added successfully to', day);
      
    } catch (error) {
      console.error('❌ Error adding event:', error);
      throw error;
    }
  }

  ensureAllDays(schedule) {
    const allDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    
    if (!schedule.events) {
      schedule.events = [];
    }
    
    allDays.forEach(day => {
      const exists = schedule.events.find(d => d.day === day);
      if (!exists) {
        console.log(`➕ Adding missing day: ${day}`);
        schedule.events.push({ day, events: [] });
      } else if (!exists.events) {
        console.log(`🔧 Fixing events array for: ${day}`);
        exists.events = [];
      }
    });
    
    schedule.events.sort((a, b) => {
      return allDays.indexOf(a.day) - allDays.indexOf(b.day);
    });
    
    return schedule;
  }

  // Removed replaceSchedule function (was used for image upload)
}

export default new ScheduleService();