import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { v4 as uuidv4 } from 'uuid';
import type { Monster, Stats, ElementType } from '../engine/types';
import { useGameData } from '../context/GameDataContext';
import { resizeImage } from '../utils';

interface Props {
  initialMonster?: Monster;
  onSave: () => void;
  onCancel: () => void;
}

const DEFAULT_STATS: Stats = { hp: 100, maxHp: 100, atk: 50, def: 50, spd: 50 };

export default function MonsterEditor({ initialMonster, onSave, onCancel }: Props) {
  const { t } = useTranslation();
  const { data, updateData } = useGameData();

  const [name, setName] = useState(initialMonster?.name || '');
  const [type, setType] = useState<ElementType>(initialMonster?.type || 'normal');
  const [stats, setStats] = useState<Stats>(initialMonster?.stats || DEFAULT_STATS);
  const [spriteUrl, setSpriteUrl] = useState(initialMonster?.spriteUrl || '');
  const [selectedSkillIds, setSelectedSkillIds] = useState<string[]>(
    initialMonster?.skills.map(s => s.id) || []
  );

  const handleStatChange = (stat: keyof Stats, value: string) => {
    const num = parseInt(value) || 0;
    setStats(prev => ({ ...prev, [stat]: num, ...(stat === 'hp' ? { maxHp: num } : {}) }));
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      try {
        // Resize to max 128x128
        const base64 = await resizeImage(e.target.files[0], 128, 128);
        setSpriteUrl(base64);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleSave = () => {
    if (!name) return;

    const chosenSkills = data.skills.filter(s => selectedSkillIds.includes(s.id));

    const newMonster: Monster = {
      id: initialMonster?.id || uuidv4(),
      templateId: initialMonster?.templateId || 'custom',
      name,
      type,
      stats: { ...stats, maxHp: stats.hp }, // Ensure maxHp sync
      skills: chosenSkills,
      statuses: [], // Statuses apply during battle, not template
      spriteUrl
    };

    let newMonsters = [...data.monsters];
    if (initialMonster) {
      newMonsters = newMonsters.map(m => m.id === initialMonster.id ? newMonster : m);
    } else {
      newMonsters.push(newMonster);
    }

    updateData({ ...data, monsters: newMonsters });
    onSave();
  };

  return (
    <div className="bg-white p-6 rounded shadow max-w-lg mx-auto">
      <h2 className="text-xl font-bold mb-4">{initialMonster ? t('common.edit') : t('common.create')} Monster</h2>

      <div className="mb-4">
        <label className="block text-sm font-bold mb-1">{t('monster.name')}</label>
        <input
          className="border p-2 w-full"
          value={name}
          onChange={e => setName(e.target.value)}
        />
      </div>

      <div className="mb-4">
        <label className="block text-sm font-bold mb-1">{t('monster.type')}</label>
        <select
          className="border p-2 w-full"
          value={type}
          onChange={e => setType(e.target.value as ElementType)}
        >
          <option value="normal">Normal</option>
          <option value="fire">Fire</option>
          <option value="water">Water</option>
          <option value="leaf">Leaf</option>
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-sm font-bold">{t('monster.hp')}</label>
          <input type="number" className="border p-2 w-full" value={stats.hp} onChange={e => handleStatChange('hp', e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-bold">{t('monster.atk')}</label>
          <input type="number" className="border p-2 w-full" value={stats.atk} onChange={e => handleStatChange('atk', e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-bold">{t('monster.def')}</label>
          <input type="number" className="border p-2 w-full" value={stats.def} onChange={e => handleStatChange('def', e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-bold">{t('monster.spd')}</label>
          <input type="number" className="border p-2 w-full" value={stats.spd} onChange={e => handleStatChange('spd', e.target.value)} />
        </div>
      </div>

      <div className="mb-4">
        <label className="block text-sm font-bold mb-1">{t('monster.sprite')}</label>
        <input type="text" placeholder="Image URL" className="border p-2 w-full mb-2" value={spriteUrl} onChange={e => setSpriteUrl(e.target.value)} />
        <input type="file" accept="image/*" onChange={handleFileChange} />
        {spriteUrl && <img src={spriteUrl} alt="Preview" className="mt-2 w-16 h-16 object-contain border" />}
      </div>

      <div className="mb-4">
        <label className="block text-sm font-bold mb-1">{t('menu.skills')}</label>
        <div className="h-32 overflow-y-scroll border p-2">
          {data.skills.map(skill => (
            <div key={skill.id} className="flex items-center">
              <input
                type="checkbox"
                checked={selectedSkillIds.includes(skill.id)}
                onChange={e => {
                  if (e.target.checked) setSelectedSkillIds([...selectedSkillIds, skill.id]);
                  else setSelectedSkillIds(selectedSkillIds.filter(id => id !== skill.id));
                }}
                className="mr-2"
              />
              <span>{skill.name} ({skill.type}, Pow: {skill.power})</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <button onClick={onCancel} className="px-4 py-2 border rounded">{t('common.cancel')}</button>
        <button onClick={handleSave} className="px-4 py-2 bg-blue-500 text-white rounded">{t('common.save')}</button>
      </div>
    </div>
  );
}
