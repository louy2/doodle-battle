import React, { createContext, useContext, useState, useEffect } from 'react';
import type { SaveData } from '../storage/schemas';
import { loadData, saveData } from '../storage/manager';

interface GameDataContextType {
  data: SaveData;
  updateData: (newData: SaveData) => void;
  reload: () => void;
}

const GameDataContext = createContext<GameDataContextType | undefined>(undefined);

export function GameDataProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<SaveData>(loadData());

  useEffect(() => {
    // Initial load handled by useState initializer
  }, []);

  const updateData = (newData: SaveData) => {
    setData(newData);
    saveData(newData);
  };

  const reload = () => {
    setData(loadData());
  };

  return (
    <GameDataContext.Provider value={{ data, updateData, reload }}>
      {children}
    </GameDataContext.Provider>
  );
}

export function useGameData() {
  const context = useContext(GameDataContext);
  if (context === undefined) {
    throw new Error('useGameData must be used within a GameDataProvider');
  }
  return context;
}
