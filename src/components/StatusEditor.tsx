import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useGameData } from '../context/GameDataContext';
import type { ActiveStatus, StatusBehavior } from '../engine/types';

interface Props {
  initialStatus?: Omit<ActiveStatus, 'id'>;
  onSave: () => void;
  onCancel: () => void;
}

export default function StatusEditor({ initialStatus, onSave, onCancel }: Props) {
  const { t } = useTranslation();
  const { data, updateData } = useGameData();

  const [name, setName] = useState(initialStatus?.name || '');
  const [templateId, setTemplateId] = useState(initialStatus?.templateId || '');
  const [duration, setDuration] = useState(initialStatus?.duration || 3);
  const [effects, setEffects] = useState<StatusBehavior[]>(initialStatus?.effects || []);

  const addEffect = () => {
    setEffects([...effects, { type: 'dot', damage: 10 }]);
  };

  const removeEffect = (index: number) => {
    setEffects(effects.filter((_, i) => i !== index));
  };

  const updateEffect = (index: number, newEffect: StatusBehavior) => {
    const newEffects = [...effects];
    newEffects[index] = newEffect;
    setEffects(newEffects);
  };

  const handleSave = () => {
    if (!name || !templateId) return;

    const newStatus: Omit<ActiveStatus, 'id'> = {
      templateId,
      name,
      duration,
      effects
    };

    let newTemplates = [...data.statusTemplates];
    const existingIndex = newTemplates.findIndex(s => s.templateId === templateId);

    if (existingIndex >= 0) {
      newTemplates[existingIndex] = newStatus;
    } else {
      newTemplates.push(newStatus);
    }

    updateData({ ...data, statusTemplates: newTemplates });
    onSave();
  };

  return (
    <div className="bg-white p-6 rounded shadow max-w-lg mx-auto">
      <h2 className="text-xl font-bold mb-4">{initialStatus ? t('common.edit') : t('common.create')} Status</h2>

      <div className="mb-4">
        <label className="block text-sm font-bold mb-1">ID (Unique)</label>
        <input
          className="border p-2 w-full"
          value={templateId}
          onChange={e => setTemplateId(e.target.value)}
          disabled={!!initialStatus} // Don't allow changing ID of existing
        />
      </div>

      <div className="mb-4">
        <label className="block text-sm font-bold mb-1">{t('status.name')}</label>
        <input
          className="border p-2 w-full"
          value={name}
          onChange={e => setName(e.target.value)}
        />
      </div>

      <div className="mb-4">
        <label className="block text-sm font-bold mb-1">{t('status.duration')}</label>
        <input
          type="number"
          className="border p-2 w-full"
          value={duration}
          onChange={e => setDuration(parseInt(e.target.value)||1)}
        />
      </div>

      <div className="mb-4 border p-2 bg-gray-50">
        <label className="block text-sm font-bold mb-2">{t('status.effects')}</label>
        {effects.map((effect, index) => (
          <div key={index} className="border-b pb-2 mb-2">
            <div className="flex justify-between mb-2">
              <select
                value={effect.type}
                onChange={e => {
                  const type = e.target.value as any;
                  if (type === 'dot') updateEffect(index, { type: 'dot', damage: 10 });
                  if (type === 'stat_mod') updateEffect(index, { type: 'stat_mod', stat: 'atk', multiplier: 0.5 });
                  if (type === 'stun') updateEffect(index, { type: 'stun', chance: 0.5 });
                }}
                className="border p-1"
              >
                <option value="dot">DoT</option>
                <option value="stat_mod">Stat Mod</option>
                <option value="stun">Stun</option>
              </select>
              <button onClick={() => removeEffect(index)} className="text-red-500 text-xs">Remove</button>
            </div>

            {effect.type === 'dot' && (
              <div>
                 <label className="text-xs">{t('status.dot_damage')}</label>
                 <input
                   type="number"
                   className="border p-1 w-20 ml-2"
                   value={effect.damage}
                   onChange={e => updateEffect(index, { ...effect, damage: parseInt(e.target.value)||0 })}
                 />
              </div>
            )}

            {effect.type === 'stat_mod' && (
              <div className="flex gap-2">
                 <div>
                   <label className="text-xs block">{t('status.stat')}</label>
                   <select
                      className="border p-1"
                      value={effect.stat}
                      onChange={e => updateEffect(index, { ...effect, stat: e.target.value as any })}
                   >
                     <option value="atk">Atk</option>
                     <option value="def">Def</option>
                     <option value="spd">Spd</option>
                   </select>
                 </div>
                 <div>
                   <label className="text-xs block">{t('status.multiplier')}</label>
                   <input
                     type="number" step="0.1"
                     className="border p-1 w-20"
                     value={effect.multiplier}
                     onChange={e => updateEffect(index, { ...effect, multiplier: parseFloat(e.target.value)||1 })}
                   />
                 </div>
              </div>
            )}

            {effect.type === 'stun' && (
              <div>
                 <label className="text-xs">{t('status.stun_chance')}</label>
                 <input
                   type="number" step="0.1" max="1"
                   className="border p-1 w-20 ml-2"
                   value={effect.chance}
                   onChange={e => updateEffect(index, { ...effect, chance: parseFloat(e.target.value)||0 })}
                 />
              </div>
            )}
          </div>
        ))}
        <button onClick={addEffect} className="text-blue-500 text-sm font-bold">+ {t('status.add_effect')}</button>
      </div>

      <div className="flex justify-end gap-2">
        <button onClick={onCancel} className="px-4 py-2 border rounded">{t('common.cancel')}</button>
        <button onClick={handleSave} className="px-4 py-2 bg-blue-500 text-white rounded">{t('common.save')}</button>
      </div>
    </div>
  );
}
