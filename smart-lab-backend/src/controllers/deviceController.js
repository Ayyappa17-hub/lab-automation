import { db } from '../config/firebase.js';

export const getDevices = async (req, res) => {
  try {
    const { labId } = req.params;
    const snapshot = await db.ref(`labs/${labId}/devices`).once('value');
    res.json(snapshot.val() || {});
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const controlDevice = async (req, res) => {
  try {
    const { labId, deviceId } = req.params;
    const { status } = req.body;

    if (!['on', 'off'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const updates = {
      status,
      lastUpdated: Date.now(),
      controlMode: 'manual',
      controlledBy: req.user.email
    };

    await db.ref(`labs/${labId}/devices/${deviceId}`).update(updates);
    res.json({ success: true, deviceId, status });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const controlAllDevices = async (req, res) => {
  try {
    const { labId } = req.params;
    const { status } = req.body;

    if (!['on', 'off'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const devicesSnapshot = await db.ref(`labs/${labId}/devices`).once('value');
    const devices = devicesSnapshot.val();

    const updates = {};
    Object.keys(devices).forEach(deviceId => {
      updates[`labs/${labId}/devices/${deviceId}/status`] = status;
      updates[`labs/${labId}/devices/${deviceId}/lastUpdated`] = Date.now();
      updates[`labs/${labId}/devices/${deviceId}/controlMode`] = 'manual';
      updates[`labs/${labId}/devices/${deviceId}/controlledBy`] = req.user.email;
    });

    await db.ref().update(updates);
    res.json({ success: true, status, count: Object.keys(devices).length });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};