import { useState } from 'react';
import { Calendar, Plus, Trash2, AlertTriangle } from 'lucide-react';
import { useSchedule } from '../../hooks/useSchedule';
import Loading from '../Shared/Loading';
import toast from 'react-hot-toast';

const Schedule = () => {
  const labId = 'IOTLAB';
  const { schedule, loading, addEvent, updateSchedule } = useSchedule(labId);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showOverrideModal, setShowOverrideModal] = useState(false);
  const [newEvent, setNewEvent] = useState({
    day: 'Monday',
    name: '',
    instructor: '',
    startTime: '',
    endTime: ''
  });
  const [overrideData, setOverrideData] = useState({
    startTime: '',
    duration: 60
  });

  const handleAddEvent = async () => {
    if (!newEvent.name || !newEvent.startTime || !newEvent.endTime) {
      toast.error('Please fill all required fields');
      return;
    }

    if (newEvent.startTime >= newEvent.endTime) {
      toast.error('End time must be after start time');
      return;
    }

    const event = {
      name: newEvent.name,
      instructor: newEvent.instructor,
      startTime: newEvent.startTime,
      endTime: newEvent.endTime,
      devices: ['L1', 'L2', 'L3', 'L4', 'F1', 'F2', 'F3', 'F4']
    };

    console.log('Adding event:', newEvent.day, event);
    await addEvent(newEvent.day, event);
    setShowAddModal(false);
    setNewEvent({ day: 'Monday', name: '', instructor: '', startTime: '', endTime: '' });
  };

  const handleOverride = async () => {
    if (!overrideData.startTime) {
      toast.error('Please set start time');
      return;
    }

    const [hours, minutes] = overrideData.startTime.split(':');
    const endDate = new Date();
    endDate.setHours(parseInt(hours), parseInt(minutes) + overrideData.duration, 0);
    const endTime = `${endDate.getHours().toString().padStart(2, '0')}:${endDate.getMinutes().toString().padStart(2, '0')}`;

    const now = new Date();
    const currentDay = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][now.getDay()];

    await addEvent(currentDay, {
      name: 'OVERRIDE - Emergency',
      instructor: 'Manual Override',
      startTime: overrideData.startTime,
      endTime,
      devices: ['L1', 'L2', 'L3', 'L4', 'F1', 'F2', 'F3', 'F4']
    });

    setShowOverrideModal(false);
    setOverrideData({ startTime: '', duration: 60 });
  };

  const handleDeleteEvent = async (day, eventIndex) => {
    if (!confirm(`Delete this event from ${day}?`)) return;
    
    try {
      console.log('Deleting event:', day, eventIndex);
      
      // Find the day in schedule
      const dayScheduleIndex = schedule.events.findIndex(d => d.day === day);
      
      if (dayScheduleIndex === -1) {
        toast.error('Day not found in schedule');
        return;
      }

      // Clone the schedule
      const updatedEvents = JSON.parse(JSON.stringify(schedule.events));
      
      // Remove the event
      updatedEvents[dayScheduleIndex].events.splice(eventIndex, 1);
      
      console.log('Updated events:', updatedEvents);
      
      // Update schedule
      await updateSchedule({ events: updatedEvents });
      toast.success('Event deleted successfully');
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Failed to delete event');
    }
  };

  if (loading) return <Loading message="Loading schedule..." />;

  // ALL 7 DAYS - Order matters for consistency
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  return (
    <div>
<div className="card">
  <div className="card-header">
    <div>
      <h2 className="card-title">
        <Calendar size={24} />
        Weekly Schedule
      </h2>
      <p className="card-subtitle">Manage automated schedules - Add events manually</p>
    </div>
    <div className="btn-group">
      <button onClick={() => setShowOverrideModal(true)} className="btn btn-secondary">
        <AlertTriangle size={16} />
        Override Now
      </button>
      <button onClick={() => setShowAddModal(true)} className="btn btn-primary">
        <Plus size={16} />
        Add Event
      </button>
    </div>
  </div>

        {/* Display info if schedule is empty */}
        {!schedule?.events && (
          <div className="alert alert-info mb-4">
            No schedule data found. Add events to get started.
          </div>
        )}

        {/* ALL 7 DAYS GRID */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
          {days.map((day) => {
            const daySchedule = schedule?.events?.find(d => d.day === day);
            const events = daySchedule?.events || [];

            return (
              <div key={day} className="schedule-day-card">
                <h3 className="schedule-day-header">
                  {day}
                  {(day === 'Saturday' || day === 'Sunday') && (
                    <span style={{ 
                      marginLeft: '8px', 
                      fontSize: '0.75rem', 
                      backgroundColor: '#f59e0b', 
                      color: 'white',
                      padding: '2px 6px',
                      borderRadius: '4px'
                    }}>
                      Weekend
                    </span>
                  )}
                </h3>
                
                {events.length === 0 ? (
                  <div className="no-events">
                    No events scheduled
                    <div style={{ fontSize: '0.75rem', marginTop: '4px', opacity: 0.7 }}>
                      Click "Add Event" to schedule a class
                    </div>
                  </div>
                ) : (
                  events.map((event, eventIdx) => (
                    <div key={eventIdx} className="schedule-event regular">
                      <div className="event-header">
                        <span className="event-name">{event.name}</span>
                        <span className="event-badge badge-regular">Regular</span>
                      </div>
                      <div className="event-time">
                        🕐 {event.startTime} - {event.endTime}
                      </div>
                      {event.instructor && (
                        <div className="text-xs text-gray mt-1">
                          👨‍🏫 {event.instructor}
                        </div>
                      )}
                      <div className="event-devices">
                        {event.devices?.map(d => <span key={d} className="device-tag">{d}</span>)}
                      </div>
                      <button 
                        onClick={() => handleDeleteEvent(day, eventIdx)} 
                        className="text-danger text-sm mt-2"
                        style={{ 
                          background: 'none', 
                          border: 'none', 
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        <Trash2 size={16} />
                        Delete
                      </button>
                    </div>
                  ))
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Add Event Modal */}
      {showAddModal && (
        <div style={{ 
          position: 'fixed', 
          top: 0, 
          left: 0, 
          right: 0, 
          bottom: 0, 
          backgroundColor: 'rgba(0,0,0,0.6)', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          zIndex: 1000 
        }}>
          <div className="card" style={{ maxWidth: '500px', width: '90%', maxHeight: '90vh', overflow: 'auto' }}>
            <h3 className="font-bold text-lg mb-4">📅 Add New Event</h3>
            
            <div className="input-group">
              <label className="input-label">Day *</label>
              <select 
                className="input-field" 
                value={newEvent.day} 
                onChange={(e) => {
                  console.log('Selected day:', e.target.value);
                  setNewEvent({...newEvent, day: e.target.value});
                }}
              >
                {days.map(day => (
                  <option key={day} value={day}>
                    {day} {(day === 'Saturday' || day === 'Sunday') ? '🌟 Weekend' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="input-group">
              <label className="input-label">Class Name *</label>
              <input 
                type="text" 
                className="input-field" 
                placeholder="e.g., 7BCS6A - CSE431" 
                value={newEvent.name} 
                onChange={(e) => setNewEvent({...newEvent, name: e.target.value})} 
              />
            </div>

            <div className="input-group">
              <label className="input-label">Instructor</label>
              <input 
                type="text" 
                className="input-field" 
                placeholder="e.g., Dr. V. Venkatesh" 
                value={newEvent.instructor} 
                onChange={(e) => setNewEvent({...newEvent, instructor: e.target.value})} 
              />
            </div>

            <div className="input-group">
              <label className="input-label">Start Time *</label>
              <input 
                type="time" 
                className="input-field" 
                value={newEvent.startTime} 
                onChange={(e) => setNewEvent({...newEvent, startTime: e.target.value})} 
              />
            </div>

            <div className="input-group">
              <label className="input-label">End Time *</label>
              <input 
                type="time" 
                className="input-field" 
                value={newEvent.endTime} 
                onChange={(e) => setNewEvent({...newEvent, endTime: e.target.value})} 
              />
            </div>

            <div className="alert alert-info" style={{ fontSize: '0.875rem', marginTop: '1rem' }}>
              <strong>Note:</strong> All devices (4 lights + 4 fans) will be controlled by this event.
            </div>

            <div className="btn-group mt-4">
              <button onClick={() => setShowAddModal(false)} className="btn btn-secondary">Cancel</button>
              <button onClick={handleAddEvent} className="btn btn-primary">Add Event</button>
            </div>
          </div>
        </div>
      )}

      {/* Override Modal */}
      {showOverrideModal && (
        <div style={{ 
          position: 'fixed', 
          top: 0, 
          left: 0, 
          right: 0, 
          bottom: 0, 
          backgroundColor: 'rgba(0,0,0,0.6)', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          zIndex: 1000 
        }}>
          <div className="card" style={{ maxWidth: '500px', width: '90%' }}>
            <h3 className="font-bold text-lg mb-4">
              <AlertTriangle size={24} style={{ display: 'inline', marginRight: '8px', color: '#f97316' }} />
              Override Schedule
            </h3>
            
            <div className="alert alert-warning mb-4">
              <strong>Emergency Override:</strong> Adds temporary session to today's schedule
            </div>

            <div className="input-group">
              <label className="input-label">Start Time *</label>
              <input 
                type="time" 
                className="input-field" 
                value={overrideData.startTime} 
                onChange={(e) => setOverrideData({...overrideData, startTime: e.target.value})} 
              />
            </div>

            <div className="input-group">
              <label className="input-label">Duration (minutes)</label>
              <input 
                type="number" 
                className="input-field" 
                value={overrideData.duration} 
                onChange={(e) => setOverrideData({...overrideData, duration: parseInt(e.target.value)})} 
                min="15" 
                step="15" 
              />
            </div>

            <div className="btn-group mt-4">
              <button onClick={() => setShowOverrideModal(false)} className="btn btn-secondary">Cancel</button>
              <button onClick={handleOverride} className="btn btn-primary">Set Override</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Schedule;