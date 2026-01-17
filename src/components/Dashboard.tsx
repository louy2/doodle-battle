import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useGameData } from '../context/GameDataContext';
import type { Monster, Skill, ActiveStatus } from '../engine/types';
import MonsterEditor from './MonsterEditor';
import SkillEditor from './SkillEditor';
import StatusEditor from './StatusEditor';

export default function Dashboard() {
  const { t } = useTranslation();
  const { data, updateData, reload } = useGameData();

  const [editingMonster, setEditingMonster] = useState<Monster | null | 'new'>(null);
  const [editingSkill, setEditingSkill] = useState<Skill | null | 'new'>(null);
  const [editingStatus, setEditingStatus] = useState<Omit<ActiveStatus, 'id'> | null | 'new'>(null);

  const deleteMonster = (id: string) => {
    if (confirm('Delete this monster?')) {
      updateData({ ...data, monsters: data.monsters.filter(m => m.id !== id) });
    }
  };

  const deleteSkill = (id: string) => {
    if (confirm('Delete this skill?')) {
      updateData({ ...data, skills: data.skills.filter(s => s.id !== id) });
    }
  };

  const deleteStatus = (templateId: string) => {
    if (confirm('Delete this status?')) {
      updateData({ ...data, statusTemplates: data.statusTemplates.filter(s => s.templateId !== templateId) });
    }
  };

  if (editingMonster) {
    return (
      <MonsterEditor
        initialMonster={editingMonster === 'new' ? undefined : editingMonster}
        onSave={() => setEditingMonster(null)}
        onCancel={() => setEditingMonster(null)}
      />
    );
  }

  if (editingSkill) {
    return (
      <SkillEditor
        initialSkill={editingSkill === 'new' ? undefined : editingSkill}
        onSave={() => setEditingSkill(null)}
        onCancel={() => setEditingSkill(null)}
      />
    );
  }

  if (editingStatus) {
    return (
      <StatusEditor
        initialStatus={editingStatus === 'new' ? undefined : editingStatus}
        onSave={() => setEditingStatus(null)}
        onCancel={() => setEditingStatus(null)}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {/* Monsters Section */}
      <div className="bg-white p-4 rounded shadow">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">{t('menu.monsters')}</h2>
          <button
            onClick={() => setEditingMonster('new')}
            className="px-3 py-1 bg-blue-500 text-white rounded text-sm"
          >
            + {t('common.create')}
          </button>
        </div>
        <div className="space-y-2">
          {data.monsters.map(m => (
            <div key={m.id} className="flex justify-between items-center border p-2 rounded">
              <div className="flex items-center gap-2">
                {m.spriteUrl && <img src={m.spriteUrl} alt={m.name} className="w-8 h-8 object-contain" />}
                <div>
                  <div className="font-bold">{m.name}</div>
                  <div className="text-xs text-gray-500">{m.type} | HP: {m.stats.maxHp}</div>
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setEditingMonster(m)} className="text-blue-500 text-sm">{t('common.edit')}</button>
                <button onClick={() => deleteMonster(m.id)} className="text-red-500 text-sm">{t('common.delete')}</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Skills Section */}
      <div className="bg-white p-4 rounded shadow">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">{t('menu.skills')}</h2>
          <button
            onClick={() => setEditingSkill('new')}
            className="px-3 py-1 bg-blue-500 text-white rounded text-sm"
          >
            + {t('common.create')}
          </button>
        </div>
        <div className="space-y-2">
          {data.skills.map(s => (
            <div key={s.id} className="flex justify-between items-center border p-2 rounded">
              <div>
                <div className="font-bold">{s.name}</div>
                <div className="text-xs text-gray-500">{s.type} | Pwr: {s.power}</div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setEditingSkill(s)} className="text-blue-500 text-sm">{t('common.edit')}</button>
                <button onClick={() => deleteSkill(s.id)} className="text-red-500 text-sm">{t('common.delete')}</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Status Section */}
      <div className="bg-white p-4 rounded shadow">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">{t('menu.statuses')}</h2>
          <button
            onClick={() => setEditingStatus('new')}
            className="px-3 py-1 bg-blue-500 text-white rounded text-sm"
          >
            + {t('common.create')}
          </button>
        </div>
        <div className="space-y-2">
          {data.statusTemplates.map(s => (
            <div key={s.templateId} className="flex justify-between items-center border p-2 rounded">
              <div>
                <div className="font-bold">{s.name}</div>
                <div className="text-xs text-gray-500">Dur: {s.duration}</div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setEditingStatus(s)} className="text-blue-500 text-sm">{t('common.edit')}</button>
                <button onClick={() => deleteStatus(s.templateId)} className="text-red-500 text-sm">{t('common.delete')}</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="col-span-full text-center mt-4">
        <button onClick={() => { localStorage.clear(); reload(); }} className="text-xs text-gray-400 underline">
          Reset All Data
        </button>
      </div>
    </div>
  );
}
