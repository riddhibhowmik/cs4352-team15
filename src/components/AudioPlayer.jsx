import { Play } from 'lucide-react';

// fixed bar heights (in %) so the waveform looks the same every time
const BARS = Array.from({ length: 36 }, (_, i) => 25 + ((i * 37) % 75));

// static voice memo player, play button and static bars
export default function AudioPlayer({ length }) {
  return (
    <div className="audio-player">
      <div className="audio-play-btn cursor-default">
        <Play className="w-5 h-5 ml-0.5" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="waveform" aria-hidden="true">
          {BARS.map((height, i) => (
            <span
              key={i}
              className="waveform-bar bg-brand-soft"
              style={{ height: `${height}%` }}
            />
          ))}
        </div>
        <div className="flex justify-end helper-text mt-1">
          <span>{length}</span>
        </div>
      </div>
    </div>
  );
}
