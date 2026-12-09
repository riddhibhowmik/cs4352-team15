import { useState } from 'react';
import { AlertTriangle, ChevronRight, Pencil, Send } from 'lucide-react';
import ScreenHeader from './ScreenHeader';
import { PRIORITIES } from '../data/workPlan';

// work plan screen
// - draft: a form where the planner writes the work, priority and caution notes, then assigns crew
// - review (after Save Assignments): read-only summary of what the planner entered, ready to publish
// publishState: 'none' (never published), 'current' (crew sees this plan), 'outdated' (edited since publishing)
export default function WorkPlanScreen({ navigate, plan, reviewing, publishState, hasReservedCones, onSaveDetails, onEdit, onPublish }) {
  const [workToDo, setWorkToDo] = useState(plan.workToDo);
  const [priority, setPriority] = useState(plan.priority);
  const [caution, setCaution] = useState(plan.caution);
  const [message, setMessage] = useState('');

  const equipmentSummary = hasReservedCones ? '4 cones reserved - Crew A / Truck 2' : 'No extra equipment reserved';

  // shared equipment & guidance block (not typed by the planner — it comes from the reservation)
  const equipmentBlock = (
    <div>
      <h3 className="section-title text-[16px]">Equipment &amp; guidance</h3>
      <p className="helper-text mt-1">{equipmentSummary}</p>
      <p className="helper-text">Zone records, video, and audio note linked</p>
    </div>
  );

  if (reviewing) {
    const workers = plan.assignments.map(({ worker }) => worker);
    const status = publishState === 'current' ? 'Published' : publishState === 'outdated' ? 'Unpublished changes' : 'Ready';
    return (
      <div className="screen">
        <ScreenHeader onBack={() => navigate('truckInventory')} backLabel="Back to Truck Inventory" rightLabel={`Zone 5 - ${status}`} />
        <h1 className="page-title">Review Work Plan</h1>
        <p className="page-subtitle">Zone 5 - {status} - {plan.priority} priority</p>

        {publishState === 'outdated' && (
          <div role="status" className="callout-caution mb-4">
            <AlertTriangle className="w-5 h-5 text-caution shrink-0" />
            <span className="text-[13px]">You changed this plan after publishing. The crew still sees the old version until you publish again.</span>
          </div>
        )}

        <div className="card space-y-4 mb-6">
          <div>
            <h2 className="eyebrow">Zone 5 - {plan.assignments.length} {plan.assignments.length === 1 ? 'task' : 'tasks'} assigned</h2>
            <div className="mt-2">
              <h3 className="section-title text-[16px]">Work to do</h3>
              <p className="body-text mt-1 font-bold">{plan.workToDo}</p>
            </div>
          </div>

          {plan.caution && (
            <div className="callout-caution bg-amber-50 border-caution">
              <AlertTriangle className="w-5 h-5 text-caution shrink-0" />
              <span className="text-[13px] font-normal"><strong>Caution:</strong> {plan.caution}</span>
            </div>
          )}

          <div>
            <h3 className="section-title text-[16px]">{[...new Set(workers)].join(' + ')} assigned</h3>
            <ul className="mt-1 space-y-1">
              {plan.assignments.map(({ id, task, worker, note }) => (
                <li key={id} className="helper-text">
                  <strong className="text-ink">{worker}:</strong> {task}{note ? ` — ${note}` : ''}
                </li>
              ))}
            </ul>
          </div>

          {equipmentBlock}
        </div>

        <div className="screen-footer space-y-2">
          {publishState === 'current' ? (
            <button type="button" onClick={() => navigate('crewBoard')} className="btn-primary">
              Open Crew Board
            </button>
          ) : (
            <button type="button" onClick={onPublish} className="btn-primary">
              <Send className="w-5 h-5" />
              {publishState === 'outdated' ? 'Publish Changes' : 'Publish Plan'}
            </button>
          )}
          <button type="button" onClick={onEdit} className="btn-secondary">
            <Pencil className="w-5 h-5" />
            Edit Plan
          </button>
        </div>
      </div>
    );
  }

  // draft form: check the required fields, save them in App, then go assign crew
  const goToAssignCrew = (event) => {
    event.preventDefault();
    if (!workToDo.trim()) {
      setMessage('Please describe the work to do.');
      return;
    }
    if (!priority) {
      setMessage('Please choose a priority.');
      return;
    }
    onSaveDetails({ workToDo: workToDo.trim(), priority, caution: caution.trim() });
    navigate('assignCrew');
  };

  return (
    <div className="screen">
      <ScreenHeader onBack={() => navigate('truckInventory')} backLabel="Back to Truck Inventory" rightLabel="Zone 5 - Draft" />
      <h1 className="page-title">Create Work Plan</h1>
      <p className="page-subtitle">Zone 5: Wildflower Meadow - Draft</p>

      {/* any edit clears the last error message so it doesn't linger after it's fixed */}
      <form onSubmit={goToAssignCrew} onChange={() => setMessage('')} className="flex flex-col gap-4">
        <label className="block">
          <span className="field-label">Work to do</span>
          <input
            className="field"
            value={workToDo}
            onChange={(event) => setWorkToDo(event.target.value)}
            placeholder="e.g. Clear trail and remove invasives"
          />
        </label>

        <div>
          <span className="field-label">Priority</span>
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Priority">
            {PRIORITIES.map((level) => (
              <button
                type="button"
                key={level}
                role="radio"
                aria-checked={priority === level}
                onClick={() => { setPriority(level); setMessage(''); }}
                className={`option-btn justify-center ${priority === level ? 'option-btn-selected' : ''}`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        <label className="block">
          <span className="field-label">Caution notes (optional)</span>
          <textarea
            className="field-textarea"
            value={caution}
            onChange={(event) => setCaution(event.target.value)}
            placeholder="e.g. Avoid the marked habitat and seedlings"
          />
        </label>

        <div className="card">{equipmentBlock}</div>

        {message && <p role="status" className="status-text">{message}</p>}

        <div className="screen-footer">
          <button type="submit" className="btn-primary">
            Next: Assign Crew
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </form>
    </div>
  );
}
