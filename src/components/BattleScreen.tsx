import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { v4 as uuidv4 } from 'uuid';
import { useGameData } from '../context/GameDataContext';
import type { Monster, BattleState, BattleAction } from '../engine/types';
import { resolveRound } from '../engine/battle';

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

  const logContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Scroll log to bottom
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [battleState?.log]);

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
      if (!pendingP1Action) return; // Should not happen

      const newState = resolveRound(battleState, pendingP1Action, action);
      setBattleState(newState);

      if (newState.phase === 'input') {
        setCurrentInputPlayer('player1');
        setPendingP1Action(null);
      }
    }
  };

  if (phase === 'setup') {
    return (
      <div className="bg-white p-6 rounded shadow max-w-lg mx-auto">
        <h2 className="text-xl font-bold mb-4">{t('battle.setup_title')}</h2>

        <div className="mb-4">
          <label className="block font-bold mb-1">{t('battle.select_p1')}</label>
          <select className="border p-2 w-full" value={p1Id} onChange={e => setP1Id(e.target.value)}>
            <option value="">-- Select --</option>
            {data.monsters.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </div>

        <div className="mb-4">
          <label className="block font-bold mb-1">{t('battle.select_p2')}</label>
          <select className="border p-2 w-full" value={p2Id} onChange={e => setP2Id(e.target.value)}>
            <option value="">-- Select --</option>
            {data.monsters.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </div>

        <button
          disabled={!p1Id || !p2Id}
          onClick={startBattle}
          className="w-full bg-red-500 text-white p-2 rounded disabled:opacity-50"
        >
          {t('battle.start')}
        </button>
      </div>
    );
  }

  if (!battleState) return null;

  const { player1, player2 } = battleState.monsters;
  const isGameOver = battleState.phase.startsWith('victory');
  const winner = battleState.phase === 'victory_p1' ? player1.name : (battleState.phase === 'victory_p2' ? player2.name : '');

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      {/* Arena */}
      <div className="grid grid-cols-2 gap-4 h-64 relative bg-gray-200 rounded p-4 border border-gray-400">
        {/* P1 (Bottom Left) */}
        <div className="absolute bottom-4 left-4 flex gap-4 items-end">
          <div className="text-center">
             {player1.spriteUrl && <img src={player1.spriteUrl} alt={player1.name} className="w-24 h-24 object-contain" />}
          </div>
          <div className="bg-white p-2 rounded border shadow min-w-[120px]">
            <div className="font-bold">{player1.name}</div>
            <div className="w-full bg-gray-300 h-2 mt-1 rounded">
              <div
                className="bg-green-500 h-full rounded transition-all duration-500"
                style={{ width: `${(player1.stats.hp / player1.stats.maxHp) * 100}%` }}
              ></div>
            </div>
            <div className="text-xs text-right">{player1.stats.hp}/{player1.stats.maxHp} {t('battle.hp')}</div>
            <div className="flex gap-1 mt-1">
              {player1.statuses.map(s => (
                <span key={s.id} className="text-xs bg-purple-200 px-1 rounded" title={s.name}>{s.name.substring(0,2)}</span>
              ))}
            </div>
          </div>
        </div>

        {/* P2 (Top Right) */}
        <div className="absolute top-4 right-4 flex flex-row-reverse gap-4 items-end">
          <div className="text-center">
             {player2.spriteUrl && <img src={player2.spriteUrl} alt={player2.name} className="w-24 h-24 object-contain" />}
          </div>
          <div className="bg-white p-2 rounded border shadow min-w-[120px]">
            <div className="font-bold text-right">{player2.name}</div>
            <div className="w-full bg-gray-300 h-2 mt-1 rounded">
              <div
                className="bg-green-500 h-full rounded transition-all duration-500"
                style={{ width: `${(player2.stats.hp / player2.stats.maxHp) * 100}%` }}
              ></div>
            </div>
            <div className="text-xs text-left">{player2.stats.hp}/{player2.stats.maxHp} {t('battle.hp')}</div>
             <div className="flex gap-1 mt-1 justify-end">
              {player2.statuses.map(s => (
                <span key={s.id} className="text-xs bg-purple-200 px-1 rounded" title={s.name}>{s.name.substring(0,2)}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Log */}
      <div ref={logContainerRef} className="bg-black text-white p-2 h-32 overflow-y-auto rounded text-sm font-mono">
        <div className="font-bold border-b border-gray-600 mb-2">{t('battle.log')}</div>
        {battleState.log.map((line, i) => (
          <div key={i}>{line}</div>
        ))}
      </div>

      {/* Controls */}
      <div className="bg-white p-4 rounded shadow">
        {isGameOver ? (
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4">{winner} {t('battle.wins')}</h2>
            <button onClick={() => setPhase('setup')} className="bg-blue-500 text-white px-6 py-2 rounded">
              {t('battle.return')}
            </button>
          </div>
        ) : (
          <div>
            <div className="text-center font-bold text-lg mb-2">
              {currentInputPlayer === 'player1' ? t('battle.turn_p1') : t('battle.turn_p2')}
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {(currentInputPlayer === 'player1' ? player1 : player2).skills.map(skill => (
                <button
                  key={skill.id}
                  onClick={() => handleSkillSelect(skill.id)}
                  className="border p-2 rounded hover:bg-gray-100 flex flex-col items-center"
                >
                  <span className="font-bold">{skill.name}</span>
                  <span className="text-xs text-gray-500">{skill.type} | Pwr: {skill.power}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
