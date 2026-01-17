import { SaveDataSchema, type SaveData } from './schemas';
import { PRESET_MONSTERS, PRESET_SKILLS, PRESET_STATUS_TEMPLATES } from './presets';

const STORAGE_KEY = 'battle-sim-data';
const CURRENT_VERSION = 1;

export function loadData(): SaveData {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return getDefaults();
  }

  try {
    const json = JSON.parse(raw);
    const result = SaveDataSchema.safeParse(json);

    if (result.success) {
      // Future: check result.data.version and migrate
      return result.data;
    } else {
      console.error('Data validation failed:', result.error);
      return getDefaults();
    }
  } catch (e) {
    console.error('Failed to parse save data:', e);
    return getDefaults();
  }
}

export function saveData(data: SaveData) {
  try {
    const json = JSON.stringify(data);
    localStorage.setItem(STORAGE_KEY, json);
  } catch (e) {
    console.error('Failed to save data:', e);
  }
}

function getDefaults(): SaveData {
  return {
    version: CURRENT_VERSION,
    monsters: JSON.parse(JSON.stringify(PRESET_MONSTERS)),
    skills: JSON.parse(JSON.stringify(PRESET_SKILLS)),
    statusTemplates: JSON.parse(JSON.stringify(PRESET_STATUS_TEMPLATES))
  };
}
