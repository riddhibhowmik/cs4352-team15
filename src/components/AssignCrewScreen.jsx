import { useState } from 'react';
import { ChevronDown, Plus, ShieldAlert, Trash2 } from 'lucide-react';
import ScreenHeader from './ScreenHeader';
import { CREW_MEMBERS, newAssignment } from '../data/workPlan';

// assign crew screen, the planner adds tasks and picks a crew member for each one.
// Save hands the list to App, so Review, Plan Published and Crew Board show the same names.
export default function AssignCrewScreen({ navigate, assignments, onSaveAssignments }) {
  const [rows, setRows] = useState(assignments.length ? assignments : [newAssignment()]);
  const [message, setMessage] = useState('');

  const updateRow = (id, field, value) => {
    setMessage(''); // the user is fixing things, so drop the old error
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, [field]: value } : row)));
  };

  const removeRow = (id) => setRows((prev) => prev.filter((row) => row.id !== id));

  const handleSave = (event) => {
    event.preventDefault();
    // point at the first task that still needs something, so the planner knows which card to fix
    const missingName = rows.findIndex((row) => !row.task.trim());
    if (missingName !== -1) {
      setMessage(`Task ${missingName + 1} needs a name.`);
      return;
    }
    const missingWorker = rows.findIndex((row) => !row.worker);
    if (missingWorker !== -1) {
      setMessage(`Task ${missingWorker + 1} needs a crew member.`);
      return;
    }
    onSaveAssignments(rows.map((row) => ({ ...row, task: row.task.trim(), note: row.note.trim() })));
    navigate('workPlan');
  };

  return (
    <div className="screen">
      <ScreenHeader onBack={() => navigate('workPlan')} backLabel="Back to Work Plan" rightLabel={`Zone 5 - ${rows.length} ${rows.length === 1 ? 'task' : 'tasks'}`} />
      <h1 className="page-title">Assign Crew</h1>
      <p className="page-subtitle">Add each task and pick who does it</p>

      <form onSubmit={handleSave} className="flex flex-col gap-4">
        {rows.map((row, index) => (
          <fieldset key={row.id} className="card space-y-3">
            <div className="flex items-center justify-between">
              <legend className="eyebrow">Task {index + 1}</legend>
              {rows.length > 1 && (
                <button type="button" onClick={() => removeRow(row.id)} className="text-danger flex items-center gap-1 text-[13px] font-bold" aria-label={`Remove task ${index + 1}`}>
                  <Trash2 className="w-4 h-4" />
                  Remove
                </button>
              )}
            </div>

            <label className="block">
              <span className="field-label">Task</span>
              <input
                className="field"
                value={row.task}
                onChange={(event) => updateRow(row.id, 'task', event.target.value)}
                placeholder="e.g. Clear trail"
              />
            </label>

            <label className="block">
              <span className="field-label">Crew member</span>
              <span className="relative block">
                <select
                  value={row.worker}
                  onChange={(event) => updateRow(row.id, 'worker', event.target.value)}
                  className={`field appearance-none pr-10 ${row.worker ? '' : 'text-ink-muted'}`}
                >
                  <option value="" disabled>Choose a crew member</option>
                  {CREW_MEMBERS.map((name) => <option key={name} value={name}>{name}</option>)}
                </select>
                <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ink" />
              </span>
            </label>

            <label className="block">
              <span className="field-label">Instructions (optional)</span>
              <input
                className="field font-normal"
                value={row.note}
                onChange={(event) => updateRow(row.id, 'note', event.target.value)}
                placeholder="e.g. Use hand tools near the seedlings"
              />
            </label>
          </fieldset>
        ))}

        <button type="button" onClick={() => setRows((prev) => [...prev, newAssignment()])} className="btn-secondary">
          <Plus className="w-5 h-5" />
          Add Another Task
        </button>

        {/* shared safety note card */}
        <div className="card-notice">
          <div className="flex items-center gap-2 mb-1">
            <ShieldAlert className="w-5 h-5 text-brand" />
            <strong className="text-[14px] text-brand uppercase">Shared safety note</strong>
          </div>
          <p className="body-text text-ink">
            Every assigned worker receives the zone caution and the veteran guides with their task.
          </p>
        </div>

        {message && <p role="status" className="status-text">{message}</p>}

        <div className="screen-footer">
          <button type="submit" className="btn-primary">
            Save Assignments
          </button>
        </div>
      </form>
    </div>
  );
}
