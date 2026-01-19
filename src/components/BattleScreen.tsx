import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { v4 as uuidv4 } from 'uuid';
import { useGameData } from '../context/GameDataContext';
import type { Monster, BattleState, BattleAction } from '../engine/types';
import { resolveRound } from '../engine/battle';
import BattleUnit from './battle/BattleUnit';
import BattleControls from './battle/BattleControls';
import BattleLog from './battle/BattleLog';

// Helper to deep clone
function clone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

export default function BattleScreen() {
  const { t } = useTranslation();
  const { data } = useGameData();

  const [phase, setPhase] = useState<'setup' | 'battle'>('setup');

  // Setup State
  const [p1Id, setP1Id] = useState('');
  const [p2Id, setP2Id] = useState('');

  // Battle State
  const [battleState, setBattleState] = useState<BattleState | null>(null);
  const [pendingP1Action, setPendingP1Action] = useState<BattleAction | null>(null);
  const [currentInputPlayer, setCurrentInputPlayer] = useState<'player1' | 'player2'>('player1');

  // Animation/Feedback State
  const [damageValues, setDamageValues] = useState<{p1: number, p2: number}>({p1: 0, p2: 0});

  const startBattle = () => {
    const p1Template = data.monsters.find(m => m.id === p1Id);
    const p2Template = data.monsters.find(m => m.id === p2Id);

    if (!p1Template || !p2Template) return;

    // Create Instances
    const p1: Monster = { ...clone(p1Template), id: uuidv4() };
    const p2: Monster = { ...clone(p2Template), id: uuidv4() };

    setBattleState({
      monsters: { player1: p1, player2: p2 },
      currentTurn: 1,
      phase: 'input',
      log: [`Battle Start! ${p1.name} vs ${p2.name}`]
    });
    setPendingP1Action(null);
    setCurrentInputPlayer('player1');
    setDamageValues({ p1: 0, p2: 0 });
    setPhase('battle');
  };

  const handleSkillSelect = (skillId: string) => {
    if (!battleState) return;

    const action: BattleAction = {
      playerId: currentInputPlayer,
      type: 'attack',
      skillId
    };

    if (currentInputPlayer === 'player1') {
      setPendingP1Action(action);
      setCurrentInputPlayer('player2');
    } else {
      // P2 Selected. Resolve Round.
      if (!pendingP1Action) {
        // Fallback safety: if P1 action is missing, reset to P1
        console.error("Missing P1 Action");
        setCurrentInputPlayer('player1');
        return;
      }

      const oldState = battleState;
      const newState = resolveRound(battleState, pendingP1Action, action);

      // Calculate damage for animations
      const p1Dmg = Math.max(0, oldState.monsters.player1.stats.hp - newState.monsters.player1.stats.hp);
      const p2Dmg = Math.max(0, oldState.monsters.player2.stats.hp - newState.monsters.player2.stats.hp);

      setDamageValues({ p1: p1Dmg, p2: p2Dmg });
      setBattleState(newState);

      if (newState.phase === 'input') {
        setCurrentInputPlayer('player1');
        setPendingP1Action(null);
      }
    }
  };

  // --- Render Setup Phase ---
  if (phase === 'setup') {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="bg-white p-8 rounded-xl shadow-2xl max-w-md w-full border border-gray-100">
          <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">{t('battle.setup_title', 'Battle Setup')}</h2>

          <div className="space-y-4">
            <div>
              <label className="block font-semibold mb-2 text-gray-700">{t('battle.select_p1', 'Player 1 Monster')}</label>
              <select
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50"
                value={p1Id}
                onChange={e => setP1Id(e.target.value)}
              >
                <option value="">-- Select Monster --</option>
                {data.monsters.map(m => <option key={m.id} value={m.id}>{m.name} ({m.type})</option>)}
              </select>
            </div>

            <div>
              <label className="block font-semibold mb-2 text-gray-700">{t('battle.select_p2', 'Player 2 Monster')}</label>
              <select
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none bg-gray-50"
                value={p2Id}
                onChange={e => setP2Id(e.target.value)}
              >
                <option value="">-- Select Monster --</option>
                {data.monsters.map(m => <option key={m.id} value={m.id}>{m.name} ({m.type})</option>)}
              </select>
            </div>

            <button
              disabled={!p1Id || !p2Id}
              onClick={startBattle}
              className="w-full bg-gradient-to-r from-blue-600 to-red-600 text-white font-bold py-3 rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-4"
            >
              {t('battle.start', 'FIGHT!')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!battleState) return null;

  const { player1, player2 } = battleState.monsters;
  const isGameOver = battleState.phase.startsWith('victory');
  const winner = battleState.phase === 'victory_p1' ? player1.name : (battleState.phase === 'victory_p2' ? player2.name : '');

  // --- Render Battle Phase ---
  return (
    <div className="max-w-5xl mx-auto p-4 flex flex-col gap-6">

      {/* Header / VS Bar */}
      <div className="flex justify-between items-center bg-gray-800 text-white px-4 py-2 rounded-lg shadow">
        <span className="font-bold text-blue-400">P1: {player1.name}</span>
        <span className="font-mono text-gray-400 text-sm">TURN {battleState.currentTurn}</span>
        <span className="font-bold text-red-400">P2: {player2.name}</span>
      </div>

      {/* Main Arena */}
      <div className="relative bg-gray-100 rounded-xl shadow-inner border border-gray-300 min-h-[300px] flex items-center justify-around p-8 overflow-hidden">
         {/* Background Decoration */}
         <div className="absolute inset-0 opacity-5 pointer-events-none bg-[radial-gradient(circle,_#000_1px,_transparent_1px)] bg-[length:20px_20px]"></div>

         <BattleUnit
           monster={player1}
           isPlayer1={true}
           isActive={currentInputPlayer === 'player1' && !isGameOver}
           damageTaken={damageValues.p1}
         />

         <div className="text-4xl font-black text-gray-300 italic select-none">VS</div>

         <BattleUnit
           monster={player2}
           isPlayer1={false}
           isActive={currentInputPlayer === 'player2' && !isGameOver}
           damageTaken={damageValues.p2}
         />
      </div>

      {/* Log Area */}
      <BattleLog logs={battleState.log} />

      {/* Controls */}
      <div className="mt-auto">
        {isGameOver ? (
          <div className="bg-white p-8 rounded-xl shadow-xl text-center border-2 border-yellow-400 animate-fade-in-up">
            <h2 className="text-4xl font-black text-yellow-600 mb-2">VICTORY!</h2>
            <p className="text-xl text-gray-700 mb-6">{winner} wins the battle!</p>
            <button
              onClick={() => setPhase('setup')}
              className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-8 rounded shadow transition-colors"
            >
              {t('battle.return', 'Return to Menu')}
            </button>
          </div>
        ) : (
          <BattleControls
            activeMonster={currentInputPlayer === 'player1' ? player1 : player2}
            playerName={currentInputPlayer === 'player1' ? 'Player 1' : 'Player 2'}
            onSkillSelect={handleSkillSelect}
            disabled={false}
          />
        )}
      </div>
    </div>
  );
}
