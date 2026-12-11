import { ArrowLeft, Trees } from 'lucide-react';

// top row on every screen, shows back button (or app name) on the left, crew tag on the right
export default function ScreenHeader({ onBack, backLabel = 'Go back', rightLabel = 'Parks Crew', onHelp }) {
  return (
    <div className="screen-header">
      {onBack ? (
        <button type="button" onClick={onBack} aria-label={backLabel} className="back-btn">
          <ArrowLeft className="w-6 h-6" strokeWidth={1.6} />
        </button> ) : (
        <div className="brand-mark">
          <Trees className="w-5 h-5" />
          <span>BioTracker</span>
        </div>
      )}
      
      {/* help button and crew tag on right side */}
      <div className="flex items-center gap-2">
        {onHelp && (
          <button type="button" onClick={onHelp} aria-label="Help and quick guide" className="w-8 h-8 rounded-full border border-line bg-surface text-ink font-bold flex items-center justify-center text-[14px] hover:bg-canvas transition">
            ?
          </button>
        )}
        <span className="crew-tag">{rightLabel}</span>
      </div>
    </div>
  );
}
