import { db } from '../config/firebase.js';

export const getSchedule = async (req, res) => {
  try {
    const { labId } = req.params;
    const snapshot = await db.ref(`schedules/${labId}`).once('value');
    res.json(snapshot.val() || null);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updateSchedule = async (req, res) => {
  try {
    const { labId } = req.params;
    const scheduleData = req.body;

    await db.ref(`schedules/${labId}`).update({
      ...scheduleData,
      lastUpdated: Date.now(),
      updatedBy: req.user.email
    });

    res.json({ success: true, message: 'Schedule updated' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const addEvent = async (req, res) => {
  try {
    const { labId } = req.params;
    const { day, event } = req.body;

    const scheduleSnapshot = await db.ref(`schedules/${labId}`).once('value');
    const schedule = scheduleSnapshot.val();

    if (!schedule) {
      return res.status(404).json({ error: 'Schedule not found' });
    }

    const dayIndex = schedule.events.findIndex(d => d.day === day);
    if (dayIndex < 0) {
      return res.status(400).json({ error: 'Invalid day' });
    }

    schedule.events[dayIndex].events.push(event);
    schedule.events[dayIndex].events.sort((a, b) => a.startTime.localeCompare(b.startTime));

    await db.ref(`schedules/${labId}`).set({
      ...schedule,
      lastUpdated: Date.now(),
      updatedBy: req.user.email
    });

    res.json({ success: true, message: 'Event added' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};