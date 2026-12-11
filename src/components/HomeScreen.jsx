import { ChevronRight } from 'lucide-react';
import ScreenHeader from './ScreenHeader';

// home screen showing shift greeting and core tasks
export default function HomeScreen({ navigate, onHelp }) {
  return (
    <div className="screen">
      <ScreenHeader onHelp={onHelp} />

      <p className="helper-text">Monday, October 12</p>
      <h1 className="page-title mt-1">Field Operations Hub</h1>

      {/* officer greeting card (not clickable) */}
      <div className="card-featured mb-4">
        <h2 className="section-title">Welcome back, Officer!</h2>
        <p className="text-[14px] mt-1">Core tasks &amp; shared crew board ready.</p>
      </div>

      <p className="eyebrow">Select task or board</p>

      <div className="flex flex-col gap-3">
        {/* Start Shift & Checklist */}
        <button onClick={() => navigate('schedule')} className="card-button flex items-center justify-between">
          <h3 className="card-title">Start Shift &amp; Checklist</h3>
          <ChevronRight className="w-5 h-5 text-ink-muted shrink-0" />
        </button>

        {/* Report Issue */}
        <button onClick={() => navigate('issues')} className="card-button flex items-center justify-between">
          <h3 className="card-title">Report Issue</h3>
          <ChevronRight className="w-5 h-5 text-ink-muted shrink-0" />
        </button>

        {/* Zone Plans & Field Guides */}
        <button onClick={() => navigate('map')} className="card-button flex items-center justify-between">
          <h3 className="card-title">Zone Plans &amp; Field Guides</h3>
          <ChevronRight className="w-5 h-5 text-ink-muted shrink-0" />
        </button>

        {/* Shared Crew Board button */}
        <button onClick={() => navigate('crewBoard')} className="card-button flex items-center justify-between">
          <h3 className="card-title text-brand">Shared Crew Board</h3>
          <ChevronRight className="w-5 h-5 text-brand shrink-0" />
        </button>
      </div>

      <div className="screen-footer">
        <button onClick={() => navigate('schedule')} className="btn-primary">
          Start Shift Schedule
        </button>
      </div>
    </div>
  );
}




