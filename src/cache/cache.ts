import { createMMKV } from 'react-native-mmkv';
import { SDUIPayload } from '../types/sdui';

export const storage = createMMKV();

/**
 * Persists the Server Driven UI payload locally.
 */
export const cachePayload = (payload: SDUIPayload): void => {
  try {
    storage.set('sdui_payload', JSON.stringify(payload));
  } catch (err) {
    console.error('[MMKV Cache] Error writing payload to local storage:', err);
  }
};

/**
 * Fetches the cached payload for instant startup rendering.
 */
export const getCachedPayload = (): SDUIPayload | null => {
  try {
    const raw = storage.getString('sdui_payload');
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    console.error('[MMKV Cache] Error parsing payload from local storage:', err);
    return null;
  }
};

/**
 * Caches active developer settings or toggles
 */
export const cacheDeveloperSettings = (settings: Record<string, any>): void => {
  storage.set('dev_settings', JSON.stringify(settings));
};

export const getDeveloperSettings = (): Record<string, any> => {
  const raw = storage.getString('dev_settings');
  return raw ? JSON.parse(raw) : {};
};
