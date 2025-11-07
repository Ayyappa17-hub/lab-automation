import { useState, useEffect } from 'react';
import scheduleService from '../services/scheduleService';
import toast from 'react-hot-toast';

export const useSchedule = (labId) => {
  const [schedule, setSchedule] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchSchedule = async () => {
    if (!labId) return;
    try {
      const data = await scheduleService.getSchedule(labId);
      setSchedule(data);
    } catch (error) {
      toast.error('Failed to load schedule');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchedule();
  }, [labId]);

  const addEvent = async (day, event) => {
    try {
      await scheduleService.addEvent(labId, day, event);
      await fetchSchedule();
      toast.success('Event added!');
    } catch (error) {
      toast.error('Failed to add event');
    }
  };

  const updateSchedule = async (updates) => {
    try {
      await scheduleService.updateSchedule(labId, updates);
      await fetchSchedule();
      toast.success('Schedule updated!');
    } catch (error) {
      toast.error('Failed to update');
    }
  };

  return { schedule, loading, addEvent, updateSchedule, refresh: fetchSchedule };
};