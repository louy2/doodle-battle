import type { Monster } from '../../engine/types';
import { useEffect, useState } from 'react';

interface BattleUnitProps {
  monster: Monster;
  isPlayer1: boolean;
  isActive: boolean;
  damageTaken?: number; // Prop to trigger damage animation
}

export default function BattleUnit({ monster, isPlayer1, isActive, damageTaken }: BattleUnitProps) {
  const hpPercent = Math.max(0, Math.min(100, (monster.stats.hp / monster.stats.maxHp) * 100));

  // Animation states
  const [isHit, setIsHit] = useState(false);

  useEffect(() => {
    if (damageTaken && damageTaken > 0) {
      setIsHit(true);
      const timer = setTimeout(() => setIsHit(false), 500);
      return () => clearTimeout(timer);
    }
  }, [damageTaken, monster.stats.hp]);

  let hpColor = 'bg-green-500';
  if (hpPercent < 50) hpColor = 'bg-yellow-500';
  if (hpPercent < 20) hpColor = 'bg-red-500';

  return (
    <div className={`flex flex-col items-center p-4 transition-opacity duration-300 ${isActive ? 'opacity-100 scale-105' : 'opacity-80'}`}>

      {/* Sprite Area */}
      <div className={`relative w-32 h-32 mb-4 transition-transform duration-200 ${isHit ? 'animate-shake' : ''}`}>
         {monster.spriteUrl ? (
           <img
             src={monster.spriteUrl}
             alt={monster.name}
             className={`w-full h-full object-contain ${!isPlayer1 && 'scale-x-[-1]'}`}
           />
         ) : (
           <div className="w-full h-full bg-gray-300 rounded-full flex items-center justify-center text-2xl font-bold text-gray-500">
             ?
           </div>
         )}

         {/* Floating Damage Text (Simplified: just show if hit recently) */}
         {isHit && (
           <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-full text-red-600 font-bold text-2xl animate-bounce">
             -{damageTaken}
           </div>
         )}
      </div>

      {/* Stats Card */}
      <div className="bg-white rounded-lg shadow-md p-3 w-48 border-2 border-gray-200">
        <div className="flex justify-between items-baseline mb-1">
          <span className="font-bold text-lg truncate">{monster.name}</span>
          <span className="text-xs text-gray-500">Lv 50</span>
        </div>

        {/* HP Bar */}
        <div className="w-full bg-gray-200 rounded-full h-3 mb-1 overflow-hidden border border-gray-300">
          <div
            className={`h-full ${hpColor} transition-all duration-500 ease-out`}
            style={{ width: `${hpPercent}%` }}
          />
        </div>

        <div className="flex justify-between text-xs text-gray-600 font-mono">
          <span>HP</span>
          <span>{Math.ceil(monster.stats.hp)}/{monster.stats.maxHp}</span>
        </div>

        {/* Status Effects */}
        <div className="flex flex-wrap gap-1 mt-2 min-h-[1.5rem]">
          {monster.statuses.map(status => (
            <span
              key={status.id}
              className="px-1.5 py-0.5 bg-purple-100 text-purple-800 text-[10px] font-bold rounded border border-purple-200"
              title={status.name}
            >
              {status.name}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
