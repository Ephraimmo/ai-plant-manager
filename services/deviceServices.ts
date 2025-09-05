       import { ref, get, set, update, onValue, off, child } from 'firebase/database';
import { database } from './firebaseConfig';

export interface DeviceSlot {
  soilSensor: number;
  waterFlow: boolean;
  roofMotorControl: boolean;
}

export interface Device {
  name: string;
  slots: Record<string, DeviceSlot>;
}

const DEVICES_REF = 'devices';

export const createDeviceWithSlots = async (deviceName: string, numSlots: number): Promise<void> => {
  const cleanName = deviceName.trim();
  if (!cleanName) throw new Error('Device name is required');
  if (numSlots <= 0) throw new Error('Number of slots must be greater than 0');

  const deviceRef = ref(database, `${DEVICES_REF}/${cleanName}`);
  // Initialize slots slot1..slotN with defaults
  const slots: Record<string, DeviceSlot> = {};
  for (let i = 1; i <= numSlots; i += 1) {
    slots[`slot${i}`] = { soilSensor: 0, waterFlow: false, roofMotorControl: false };
  }
  await set(deviceRef, { name: cleanName, slots });
};

export const updateDeviceSlot = async (
  deviceName: string,
  slotKey: string,
  updates: Partial<DeviceSlot>
): Promise<void> => {
  const slotRef = ref(database, `${DEVICES_REF}/${deviceName}/slots/${slotKey}`);
  await update(slotRef, updates);
};

export const getAllDevices = async (): Promise<Device[]> => {
  const devicesRef = ref(database, DEVICES_REF);
  const snapshot = await get(devicesRef);
  const devices: Device[] = [];
  if (snapshot.exists()) {
    snapshot.forEach((childSnap) => {
      const val = childSnap.val();
      devices.push({ name: childSnap.key as string, slots: val?.slots || {} });
    });
  }
  return devices;
};

export const subscribeToDevices = (callback: (devices: Device[]) => void): (() => void) => {
  const devicesRef = ref(database, DEVICES_REF);
  const unsub = onValue(devicesRef, (snap) => {
    const devices: Device[] = [];
    if (snap.exists()) {
      snap.forEach((childSnap) => {
        const val = childSnap.val();
        devices.push({ name: childSnap.key as string, slots: val?.slots || {} });
      });
    }
    callback(devices);
  });
  return () => off(devicesRef, 'value', unsub);
};

export const getDeviceNames = async (): Promise<string[]> => {
  const devicesRef = ref(database, DEVICES_REF);
  const snapshot = await get(devicesRef);
  const names: string[] = [];
  if (snapshot.exists()) {
    snapshot.forEach((childSnap) => {
      names.push(childSnap.key as string);
    });
  }
  return names;
};

export const getDeviceSlots = async (deviceName: string): Promise<string[]> => {
  const slotsRef = ref(database, `${DEVICES_REF}/${deviceName}/slots`);
  const snap = await get(slotsRef);
  const keys: string[] = [];
  if (snap.exists()) {
    snap.forEach((child) => { keys.push(child.key as string); });
  }
  return keys.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
};

export const subscribeToDeviceSlots = (deviceName: string, cb: (slotKeys: string[]) => void): (() => void) => {
  const slotsRef = ref(database, `${DEVICES_REF}/${deviceName}/slots`);
  const unsub = onValue(slotsRef, (snap) => {
    const keys: string[] = [];
    if (snap.exists()) {
      snap.forEach((child) => { keys.push(child.key as string); });
    }
    cb(keys.sort((a, b) => a.localeCompare(b, undefined, { numeric: true })));
  });
  return () => off(slotsRef, 'value', unsub);
};

export const subscribeToDeviceSlotValues = (
  deviceName: string,
  slotKey: string,
  cb: (slot: DeviceSlot | null) => void
): (() => void) => {
  const slotRef = ref(database, `${DEVICES_REF}/${deviceName}/slots/${slotKey}`);
  const unsub = onValue(slotRef, (snap) => {
    if (snap.exists()) {
      cb(snap.val() as DeviceSlot);
    } else {
      cb(null);
    }
  });
  return () => off(slotRef, 'value', unsub);
};
