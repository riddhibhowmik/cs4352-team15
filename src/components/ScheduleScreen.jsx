import { ChevronRight, Plus, Lock } from 'lucide-react';
import ScreenHeader from './ScreenHeader';

// daily schedule view with tasks
export default function ScheduleScreen({ navigate, tasksState }) {
  const zone4 = tasksState?.['zone-4'] || { status: 'scheduled', completedAt: null };
  const zone2 = tasksState?.['zone-2'] || { status: 'pending' };

  const isZone4Completed = zone4.status === 'completed';
  const isZone2Ready = zone2.status === 'scheduled';

  return (
    <div className="screen">
      <ScreenHeader />

      <p className="helper-text">Monday, October 12</p>
      <h1 className="page-title mt-1">Daily Shift Schedule</h1>
      <p className="page-subtitle">2 assigned tasks, 07:00 – 15:00</p>

      {/* scheduled task, which is the active next task or completed */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => navigate(isZone4Completed ? 'complete' : 'location')}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') navigate(isZone4Completed ? 'complete' : 'location'); }}
        className={`card mb-3 cursor-pointer transition active:scale-[0.99] ${
          isZone4Completed ? 'bg-brand-tint border-brand-mid' : 'card-featured border-2 border-brand'
        }`}
      >
        <div className="flex items-center justify-between mb-2">
          <span className={isZone4Completed ? 'badge-active pointer-events-none' : 'badge-active bg-surface font-black'}>
            {isZone4Completed ? '● Completed' : '● Scheduled / Active'}
          </span>
          <span className="font-bold text-[13px]">{isZone4Completed ? zone4.completedAt : '07:30'}</span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="card-title">{zone4.name} - Routine Mowing</h3>
            <p className="text-[13px] mt-0.5">North Park</p>
            <p className="text-[12px]">
              {isZone4Completed ? 'Completed successfully - tap to view details' : 'Ready to start now, tap start task to begin'}
            </p>
          </div>
          {/* Prominent primary CTA button or view details link */}
          {isZone4Completed ? (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); navigate('complete'); }}
              className="btn-secondary py-1 px-3 text-[13px] w-auto inline-flex items-center gap-1"
            >
              <span>View Details</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); navigate('location'); }}
              className="btn-primary px-4 py-2 min-h-[40px] text-[14px] w-auto"
            >
              Start Task
            </button>
          )}
        </div>
      </div>

      {/* pending task, locked or ready based on Zone 4 */}
      <div
        role={isZone2Ready ? 'button' : undefined}
        tabIndex={isZone2Ready ? 0 : -1}
        onClick={() => isZone2Ready && navigate('location')}
        onKeyDown={(e) => { if (isZone2Ready && (e.key === 'Enter' || e.key === ' ')) navigate('location'); }}
        className={`card mb-4 transition ${
          isZone2Ready ? 'border-2 border-brand-mid bg-brand-tint cursor-pointer active:scale-[0.99]' : 'opacity-60 cursor-not-allowed'
        }`}
      >
        <div className="flex items-center justify-between mb-2">
          <span className={isZone2Ready ? 'badge-active' : 'badge-pending'}>
            {isZone2Ready ? '● Scheduled / Ready' : '● Pending'}
          </span>
          <span className="font-bold text-[13px]">10:00</span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="card-title">Zone 2 - Trash Run</h3>
            <p className="text-[13px] mt-0.5">East Trail & Picnic Area</p>
            <p className="text-[12px]">12 stations - Est. 45 minutes</p>
            <p className={`text-[12px] font-bold mt-1 ${isZone2Ready ? 'text-brand' : 'text-caution'}`}>
              {isZone2Ready ? 'Unlocked and ready to start' : 'Locked, unlocks after zone 4 is complete'}
            </p>
          </div>
          {isZone2Ready ? (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); navigate('location'); }}
              className="icon-btn"
              aria-label="Start Zone 2"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          ) : (
            <div className="icon-btn bg-ink-muted pointer-events-none flex items-center justify-center">
              <Lock className="w-4 h-4 text-white" />
            </div>
          )}
        </div>
      </div>

      {/* log a new issue */}
      <div className="screen-footer">
        <button type="button" onClick={() => navigate('issues')} className="btn-secondary">
          <Plus className="w-5 h-5" />
          Log New Issue
        </button>
        <p className="helper-text text-center mt-2">Connected to Crew Dashboard</p>
      </div>
    </div>
  );
}
