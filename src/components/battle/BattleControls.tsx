import type { Monster } from '../../engine/types';

interface BattleControlsProps {
  activeMonster: Monster;
  playerName: string; // 'Player 1' or 'Player 2'
  onSkillSelect: (skillId: string) => void;
  disabled: boolean;
}

export default function BattleControls({ activeMonster, playerName, onSkillSelect, disabled }: BattleControlsProps) {

  const getPowerColor = (power: number) => {
    if (power === 0) return 'text-gray-500';
    if (power < 40) return 'text-blue-500';
    if (power < 80) return 'text-orange-500';
    return 'text-red-500';
  };

  return (
    <div className="bg-white p-4 rounded-t-xl shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] border-t border-gray-200">
      <div className="text-center mb-3">
        <span className="bg-blue-100 text-blue-800 text-sm font-semibold px-3 py-1 rounded-full">
          {playerName}'s Turn
        </span>
        <p className="text-gray-600 text-sm mt-1">Select a move for <strong>{activeMonster.name}</strong></p>
      </div>

      <div className="grid grid-cols-2 gap-3 md:gap-4 max-w-2xl mx-auto">
        {activeMonster.skills.map(skill => (
          <button
            key={skill.id}
            onClick={() => onSkillSelect(skill.id)}
            disabled={disabled}
            className="
              relative group
              flex flex-col items-start justify-center
              p-3 rounded-lg border-2 border-gray-200 bg-gray-50
              hover:bg-blue-50 hover:border-blue-300 hover:shadow-md
              active:bg-blue-100 active:scale-95
              transition-all duration-150
              disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-gray-50 disabled:hover:border-gray-200
            "
          >
            <span className="font-bold text-gray-800 group-hover:text-blue-700">{skill.name}</span>
            <div className="flex justify-between w-full mt-1 text-xs font-mono">
              <span className="uppercase text-gray-500">{skill.type}</span>
              <span className={`${getPowerColor(skill.power)}`}>
                {skill.power > 0 ? `PWR ${skill.power}` : 'STATUS'}
              </span>
            </div>

            {/* Accuracy Badge */}
            {skill.accuracy < 100 && (
               <span className="absolute top-1 right-1 text-[10px] text-gray-400">
                 {skill.accuracy}%
               </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
