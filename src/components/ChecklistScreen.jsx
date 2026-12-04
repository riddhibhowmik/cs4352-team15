import { useState } from 'react';
import { Check, AlertTriangle } from 'lucide-react';
import ScreenHeader from './ScreenHeader';

const STEPS = [
  { id: 1, label: 'Inspect perimeter & clear debris',  completedAt: '07:45' },
  { id: 2, label: 'Mow 5-acre central turf area',      completedAt: '09:20' },
  { id: 3, label: 'Secure equipment & latch gate',     completedAt: null },
];

// task checklist screen
export default function ChecklistScreen({ navigate, openIssue, markZone4Complete }) {
  // track which steps are checked off
  const [checked, setChecked] = useState({ 1: true, 2: true, 3: false });

  const toggle = (id) => setChecked((prev) => ({ ...prev, [id]: !prev[id] }));

  const totalDone  = Object.values(checked).filter(Boolean).length;
  const allDone    = totalDone === STEPS.length;
  const pct        = Math.round((totalDone / STEPS.length) * 100);

  return (
    <div className="screen">
      <ScreenHeader onBack={() => navigate('notes')} backLabel="Back to Site Notes" rightLabel="02 / 02 • Checklist" />

      {/* Visually grouped task metadata header card */}
      <div className="card mb-3 bg-surface border-2 border-brand-mid">
        <div className="flex items-center justify-between mb-1">
          <h1 className="section-title text-[20px]">Zone 4: North Park</h1>
          <span className="badge-active">● In Progress</span>
        </div>
        <div className="flex justify-between items-center text-[12px] text-ink-muted mb-3">
          <span>Routine Mowing</span>
          <span className="font-bold">Started 07:32</span>
        </div>

        {/* progress bar */}
        <div className="flex justify-between text-[13px] font-bold mb-1">
          <span>Checklist progress</span>
          <span>{totalDone} / {STEPS.length} complete</span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${pct}%` }}></div>
        </div>
      </div>

      {/* high-contrast Zone Safety Caution card directly above required field steps */}
      <div className="bg-caution text-white p-4 rounded-[20px] mb-4 shadow-md">
        <div className="flex items-center gap-1 text-[12px] font-black uppercase mb-1">
          <AlertTriangle className="w-4 h-4" />
          <span>Zone Safety Caution</span>
        </div>
        <p className="text-[14px] font-bold">Warning: Large Puddles / Wet Slope near Pond</p>
        <p className="text-[12px] mt-1">Exercise caution near wet turf and drainage areas.</p>
      </div>

      <p className="eyebrow">Required field steps</p>

      {/* task list items, each one toggles on tap */}
      <div className="flex flex-col gap-2 mb-4">
        {STEPS.map((step) => {
          const done = checked[step.id];
          return (
            <button
              key={step.id}
              onClick={() => toggle(step.id)}
              className={`card-button flex items-center gap-3 ${done ? 'bg-brand-tint border-brand-mid' : 'border-2'}`}
            >
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                done ? 'bg-brand text-white' : 'border-2 border-ink-muted'
              }`}>
                {done && <Check className="w-4 h-4 stroke-[3]" />}
              </div>
              <div>
                <h3 className={`text-[14px] font-bold ${done ? 'line-through' : ''}`}>{step.label}</h3>
                <p className="helper-text">
                  {done && step.completedAt
                    ? `Completed at ${step.completedAt}`
                    : done
                    ? 'Completed'
                    : 'Final mandatory step'}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      <p className="helper-text leading-relaxed">
        Check off all items before completing your shift to sync with the supervisor dashboard.
      </p>

      {/* action buttons */}
      <div className="screen-footer space-y-2">
        <button onClick={() => openIssue('checklist')} className="btn-danger">
          <AlertTriangle className="w-5 h-5" />
          <span>Report Issue / Blocker</span>
        </button>

        {/* mark complete, only doable when all steps are checked */}
        <button
          onClick={() => {
            if (allDone) {
              if (markZone4Complete) markZone4Complete();
              else navigate('complete');
            }
          }}
          disabled={!allDone}
          className="btn-primary"
        >
          <Check className="w-5 h-5 stroke-[3]" />
          <span>Mark Complete</span>
        </button>
      </div>
    </div>
  );
}
