import { useEffect, useRef } from 'react';

interface BattleLogProps {
  logs: string[];
}

export default function BattleLog({ logs }: BattleLogProps) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="bg-gray-900 text-green-400 font-mono text-sm p-4 rounded-lg shadow-inner h-40 overflow-y-auto border border-gray-700">
      <div className="text-gray-500 text-xs uppercase border-b border-gray-700 mb-2 pb-1 sticky top-0 bg-gray-900">
        Battle Log
      </div>
      <div className="flex flex-col space-y-1">
        {logs.length === 0 && <span className="text-gray-600 italic">Battle started...</span>}
        {logs.map((log, i) => (
          <div key={i} className="animate-fade-in-up">
            <span className="text-gray-600 mr-2">[{i + 1}]</span>
            {log}
          </div>
        ))}
        <div ref={endRef} />
      </div>
    </div>
  );
}
