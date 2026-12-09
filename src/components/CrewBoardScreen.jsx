import ScreenHeader from './ScreenHeader';

// crew board screen, shared team status board with To Do, In Progress and Done.
// The To Do list is built from the published plan, so it always matches what the planner reviewed.
export default function CrewBoardScreen({ navigate, plan }) {
  const tasks = plan?.assignments || [];
  return (
    <div className="screen">
      <ScreenHeader onBack={() => navigate('home')} backLabel="Back to Home" rightLabel="North Park - Shared work" />
      <h1 className="page-title">Crew Board</h1>
      <p className="page-subtitle">{plan ? 'Zone 5 - Plan shared with the crew' : 'Zone 5 - No plan published yet'}</p>

      {/* active tasks list */}
      <section className="card space-y-4 mb-6">
        <h2 className="eyebrow">To Do ({tasks.length} {tasks.length === 1 ? 'task' : 'tasks'})</h2>
        {tasks.length === 0 && (
          <p className="helper-text">Nothing here yet. Tasks show up once a work plan is published.</p>
        )}
        {tasks.map(({ id, task, worker }) => (
          <div className="bg-canvas p-3 rounded-[14px] space-y-1" key={id}>
            <p className="font-bold text-[15px]">{task}</p>
            <p className="helper-text">{worker} • Zone 5</p>
          </div>
        ))}
      </section>

      {/* task status metrics */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="card text-center py-4">
          <span className="text-[24px] font-bold text-ink-muted block">0</span>
          <span className="helper-text font-bold">In Progress</span>
        </div>
        <div className="card text-center py-4">
          <span className="text-[24px] font-bold text-ink-muted block">0</span>
          <span className="helper-text font-bold">Done</span>
        </div>
      </div>

      {/* footer navigation */}
      <div className="screen-footer space-y-2">
        {plan && (
          <button type="button" onClick={() => navigate('workPlan')} className="btn-primary">
            Review Published Plan
          </button>
        )}
        <button type="button" onClick={() => navigate('home')} className="btn-secondary">
          Back to Home
        </button>
      </div>
    </div>
  );
}
