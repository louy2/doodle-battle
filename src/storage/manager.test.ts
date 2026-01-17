import { describe, it, expect, beforeEach, vi } from 'vitest';
import { loadData, saveData } from './manager';

describe('Storage Manager', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('should load defaults when local storage is empty', () => {
    const data = loadData();
    expect(data.version).toBe(1);
    expect(data.monsters.length).toBeGreaterThan(0);
    expect(data.monsters[0].name).toBe('Char-Lizard');
  });

  it('should save and load data correctly', () => {
    const data = loadData();
    data.monsters[0].name = 'Modified Name';

    saveData(data);

    const loaded = loadData();
    expect(loaded.monsters[0].name).toBe('Modified Name');
  });

  it('should recover from corrupted data', () => {
    localStorage.setItem('battle-sim-data', '{ "invalid": "json" ');
    // wait, invalid json throws error in JSON.parse

    // We expect loadData to catch it and return defaults
    const data = loadData();
    expect(data.monsters[0].name).toBe('Char-Lizard');
  });

  it('should recover from schema mismatch', () => {
    localStorage.setItem('battle-sim-data', JSON.stringify({ version: 1, monsters: 'not-an-array' }));

    const data = loadData();
    expect(data.monsters.length).toBeGreaterThan(0); // Returned defaults
  });
});
