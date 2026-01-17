import { useState } from 'react';
import { GameDataProvider } from './context/GameDataContext';
import { useTranslation } from 'react-i18next';
import Dashboard from './components/Dashboard';
import BattleScreen from './components/BattleScreen';

function AppContent() {
  const { t, i18n } = useTranslation();
  const [view, setView] = useState<'dashboard' | 'battle'>('dashboard');

  const toggleLang = () => {
    i18n.changeLanguage(i18n.language === 'en' ? 'zh' : 'en');
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <header className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">{t('app_title')}</h1>
        <div>
          <button onClick={toggleLang} className="px-4 py-2 bg-blue-500 text-white rounded mr-2">
            {i18n.language === 'en' ? '中文' : 'English'}
          </button>
          <button onClick={() => setView(view === 'dashboard' ? 'battle' : 'dashboard')} className="px-4 py-2 bg-green-500 text-white rounded">
            {view === 'dashboard' ? t('menu.battle') : t('menu.dashboard')}
          </button>
        </div>
      </header>

      <main>
        {view === 'dashboard' && <Dashboard />}
        {view === 'battle' && <BattleScreen />}
      </main>
    </div>
  );
}

function App() {
  return (
    <GameDataProvider>
      <AppContent />
    </GameDataProvider>
  );
}

export default App;
