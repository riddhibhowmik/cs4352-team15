import { useState } from 'react';
import { ChevronRight, Trees } from 'lucide-react';
import ScreenHeader from './ScreenHeader';
import { ZONES } from '../data/zones';

// Park map with the list of zones, taping a zone opens its details
export default function MapScreen({ navigate, openZone, returnScreen = 'tools' }) {
  const [filter, setFilter] = useState('all');

  const visibleZones = filter === 'protected' 
    ? ZONES.filter((z) => z.id === 'zone-5') 
    : ZONES;

  return (
    <div className="screen">
      <ScreenHeader onBack={() => navigate(returnScreen)} backLabel="Go back" rightLabel="Parks Crew" />
      <h1 className="page-title">{filter === 'protected' ? 'Protected Zones' : 'All Zones'}</h1>
      <p className="page-subtitle">{filter === 'protected' ? 'Protected areas only' : 'Plan work - 1 of 6'}</p>

      {/* toggle buttons */}
      <div className="segmented mb-4 bg-canvas p-1 rounded-[16px]">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`py-2 text-[14px] font-bold rounded-[12px] transition ${filter === 'all' ? 'bg-surface text-ink shadow-sm' : 'text-ink-muted'}`}
        >
          All zones
        </button>
        <button
          type="button"
          onClick={() => setFilter('protected')}
          className={`py-2 text-[14px] font-bold rounded-[12px] transition ${filter === 'protected' ? 'bg-brand text-white shadow-sm' : 'text-ink-muted'}`}
        >
          Protected
        </button>
      </div>

      {/* Clean park site map view without inner text */}
      <div className="w-full bg-brand-tint rounded-[20px] border-2 border-brand-soft p-3 relative flex flex-col items-center justify-center h-[180px] shrink-0 overflow-hidden mb-5">
        <div className="w-full flex-1 relative flex items-center justify-center">
          <div className="w-[92%] h-[92%] bg-brand-mid rounded-[36px] border-2 border-dashed border-brand-soft relative shadow-md overflow-hidden flex items-center justify-center">
            <div className="absolute -top-4 left-1/3 w-8 h-48 border-r-4 border-dashed border-canvas opacity-60 rotate-12 pointer-events-none"></div>
            <div className="absolute top-2.5 left-3 flex items-center gap-0.5 text-brand pointer-events-none">
              <Trees className="w-4 h-4" />
              <Trees className="w-3 h-3 -ml-1.5 mt-1" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-24 h-16 bg-teal rounded-tl-[40px] border-2 border-white flex items-center justify-center">
              <span className="text-[10px] font-black text-white pl-3 pt-2">North Pond</span>
            </div>
          </div>
        </div>
        <div className="w-full flex justify-between items-center text-[10px] font-bold text-ink px-2 mt-2">
          <span>Park Map Overview</span>
          <span className="text-brand bg-brand-soft px-1.5 rounded font-black">6 ZONES ACTIVE</span>
        </div>
      </div>

      {/* zone list */}
      <section className="list-panel">
        <h2 className="section-title px-4 pt-4 pb-3">Zones</h2>
        {visibleZones.map((zone) => (
          <div key={zone.id} className="bg-surface mb-1 px-4 py-3">
            <button type="button" onClick={() => openZone(zone.id)} className="w-full text-left flex items-center justify-between">
              <div>
                <p className="font-bold text-[16px] text-ink">{zone.name}</p>
                <p className="helper-text mt-0.5">Protected planting area - North Park</p>
                <p className="text-[12px] text-brand font-bold mt-1">Review boundaries before planning work.</p>
              </div>
              <ChevronRight className="w-5 h-5 text-ink-muted shrink-0" />
            </button>
            <div className="mt-3">
              <button
                type="button"
                onClick={() => openZone(zone.id)}
                className="btn-primary py-2 text-[14px]"
              >
                Select Zone {zone.id.replace('zone-', '')}
              </button>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
