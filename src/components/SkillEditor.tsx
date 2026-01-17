import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { v4 as uuidv4 } from 'uuid';
import type { Skill, ElementType, SkillEffect } from '../engine/types';
import { useGameData } from '../context/GameDataContext';

interface Props {
  initialSkill?: Skill;
  onSave: () => void;
  onCancel: () => void;
}

export default function SkillEditor({ initialSkill, onSave, onCancel }: Props) {
  const { t } = useTranslation();
  const { data, updateData } = useGameData();

  const [name, setName] = useState(initialSkill?.name || '');
  const [type, setType] = useState<ElementType>(initialSkill?.type || 'normal');
  const [power, setPower] = useState(initialSkill?.power || 40);
  const [accuracy, setAccuracy] = useState(initialSkill?.accuracy || 100);

  // Simplified Effect Editor: Single effect selection for now
  const [hasEffect, setHasEffect] = useState(!!initialSkill?.effects?.length);
  const [effectType, setEffectType] = useState<'heal' | 'apply_status'>('heal');
  const [healAmount, setHealAmount] = useState(50);
  const [statusTemplateId, setStatusTemplateId] = useState(data.statusTemplates[0]?.templateId || '');

  const handleSave = () => {
    if (!name) return;

    const effects: SkillEffect[] = [];
    if (hasEffect) {
      if (effectType === 'heal') {
        effects.push({ type: 'heal', amount: healAmount });
      } else if (effectType === 'apply_status' && statusTemplateId) {
        const template = data.statusTemplates.find(s => s.templateId === statusTemplateId);
        if (template) {
          effects.push({
            type: 'apply_status',
            target: 'enemy', // Default to enemy for now
            status: template
          });
        }
      }
    }

    const newSkill: Skill = {
      id: initialSkill?.id || uuidv4(),
      name,
      type,
      power,
      accuracy,
      effects
    };

    let newSkills = [...data.skills];
    if (initialSkill) {
      newSkills = newSkills.map(s => s.id === initialSkill.id ? newSkill : s);
    } else {
      newSkills.push(newSkill);
    }

    updateData({ ...data, skills: newSkills });
    onSave();
  };

  return (
    <div className="bg-white p-6 rounded shadow max-w-lg mx-auto">
      <h2 className="text-xl font-bold mb-4">{initialSkill ? t('common.edit') : t('common.create')} Skill</h2>

      <div className="mb-4">
        <label className="block text-sm font-bold mb-1">{t('monster.name')}</label>
        <input className="border p-2 w-full" value={name} onChange={e => setName(e.target.value)} />
      </div>

      <div className="mb-4">
        <label className="block text-sm font-bold mb-1">{t('monster.type')}</label>
        <select className="border p-2 w-full" value={type} onChange={e => setType(e.target.value as ElementType)}>
          <option value="normal">Normal</option>
          <option value="fire">Fire</option>
          <option value="water">Water</option>
          <option value="leaf">Leaf</option>
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-sm font-bold">Power</label>
          <input type="number" className="border p-2 w-full" value={power} onChange={e => setPower(parseInt(e.target.value)||0)} />
        </div>
        <div>
          <label className="block text-sm font-bold">Accuracy</label>
          <input type="number" className="border p-2 w-full" value={accuracy} onChange={e => setAccuracy(parseInt(e.target.value)||0)} />
        </div>
      </div>

      <div className="mb-4 border p-2">
        <label className="flex items-center font-bold mb-2">
          <input type="checkbox" checked={hasEffect} onChange={e => setHasEffect(e.target.checked)} className="mr-2" />
          Add Side Effect?
        </label>

        {hasEffect && (
          <div className="ml-4">
            <select className="border p-2 w-full mb-2" value={effectType} onChange={e => setEffectType(e.target.value as any)}>
              <option value="heal">Heal Self</option>
              <option value="apply_status">Apply Status to Enemy</option>
            </select>

            {effectType === 'heal' && (
               <div>
                 <label>Amount:</label>
                 <input type="number" className="border p-1 ml-2" value={healAmount} onChange={e => setHealAmount(parseInt(e.target.value)||0)} />
               </div>
            )}

            {effectType === 'apply_status' && (
               <div>
                 <label>Status:</label>
                 <select className="border p-1 ml-2" value={statusTemplateId} onChange={e => setStatusTemplateId(e.target.value)}>
                   {data.statusTemplates.map(s => (
                     <option key={s.templateId} value={s.templateId}>{s.name}</option>
                   ))}
                 </select>
               </div>
            )}
          </div>
        )}
      </div>

      <div className="flex justify-end gap-2">
        <button onClick={onCancel} className="px-4 py-2 border rounded">{t('common.cancel')}</button>
        <button onClick={handleSave} className="px-4 py-2 bg-blue-500 text-white rounded">{t('common.save')}</button>
      </div>
    </div>
  );
}
