import { useEffect, useRef, useState } from 'react';
import { Camera, ChevronDown, ClipboardCheck, Mic, Pencil, Send, Siren, Square } from 'lucide-react';
import ScreenHeader from './ScreenHeader';
import UrgencyBadge from './UrgencyBadge';
import { URGENCY } from '../data/notifications';

// add Issue page
// opens blank except the GPS location, dispatching now goes through a review step first per heuristic feedback 
export default function IssuesScreen({ navigate, onDispatch }) {
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('Zone 4: North Park'); // auto-filled from GPS
  const [urgency, setUrgency] = useState('');
  const [team, setTeam] = useState('');
  const [reviewing, setReviewing] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [description, setDescription] = useState('');
  const [recording, setRecording] = useState(false);
  const [hasRecording, setHasRecording] = useState(false);
  const [message, setMessage] = useState('');
  const photoInputRef = useRef(null);
  const recorderRef = useRef(null);
  const audioStreamRef = useRef(null);

  useEffect(() => {
    return () => {
      if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
      audioStreamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const choosePhoto = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => { setPhoto(String(reader.result)); setMessage(''); };
    reader.onerror = () => setMessage('Unable to read the selected photo.');
    reader.readAsDataURL(file);
  };

  const toggleRecording = async () => {
    if (recording) {
      recorderRef.current?.stop();
      audioStreamRef.current?.getTracks().forEach((track) => track.stop());
      setRecording(false);
      setHasRecording(true);
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setMessage('Audio recording is not supported by this browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      recorder.start();
      audioStreamRef.current = stream;
      recorderRef.current = recorder;
      setHasRecording(false);
      setRecording(true);
      setMessage('');
    } catch {
      setMessage('Microphone permission is required to record a voice note.');
    }
  };

  // first step, check the form, then show the review summary
  const reviewIssue = (event) => {
    event.preventDefault();
    if (!title.trim()) {
      setMessage('Please enter an issue title.');
      return;
    }
    if (!urgency) {
      setMessage('Please choose an urgency level.');
      return;
    }
    if (!team) {
      setMessage('Please choose a team to assign.');
      return;
    }
    if (recording) {
      setMessage('Please stop the voice recording before dispatching.');
      return;
    }
    setMessage('');
    setReviewing(true);
  };

  // second step, the user confirmed, save the fields in App state and show them under alerts
  const confirmDispatch = () => {
    onDispatch({ title: title.trim(), location, urgency, team, photo, description: description.trim(), hasRecording });
  };

  if (reviewing) {
    const actNow = urgency === 'actNow';
    const row = (label, value) => (
      <div className="meta-row">
        <span className="text-ink-muted">{label}</span>
        <span className="font-bold text-ink text-right">{value}</span>
      </div>
    );
    return (
      <div className="screen flex flex-col gap-3">
        <ScreenHeader onBack={() => setReviewing(false)} backLabel="Back to Edit" />

        <h1 className="page-title mb-0">Review Issue</h1>
        <p className="page-subtitle">Check the details before the crew is sent out.</p>

        <div className="card flex flex-col gap-2">
          <p className="card-title">{title.trim()}</p>
          {row('Location', location)}
          <div className="meta-row items-center">
            <span className="text-ink-muted">Urgency</span>
            <UrgencyBadge level={urgency} />
          </div>
          {row('Team', team)}
          {row('Photo', photo ? 'Attached' : 'None')}
          {row('Voice note', hasRecording ? 'Recorded' : 'None')}
          {description.trim() && <p className="card-text">{description.trim()}</p>}
        </div>

        {actNow && (
          <div role="alert" className="rounded-[20px] border-2 border-danger bg-danger-tint p-4 flex gap-3 text-danger">
            <Siren className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-[13px] font-bold">
              This is marked Act Now. {team} will be told to respond right away.
            </p>
          </div>
        )}

        <div className="screen-footer flex flex-col gap-2">
          <button type="button" onClick={confirmDispatch} className={actNow ? 'btn-danger' : 'btn-primary'}>
            <Send className="w-5 h-5" />
            Confirm &amp; Dispatch
          </button>
          <button type="button" onClick={() => setReviewing(false)} className="btn-secondary">
            <Pencil className="w-5 h-5" />
            Edit
          </button>
        </div>
      </div>
    );
  }

  const dropdown = (label, value, onChange, options, red = false, placeholder = null) => (
    <label className="block">
      <span className="field-label">{label}</span>
      <span className="relative block">
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={`field appearance-none pr-10 ${red ? 'text-danger' : ''} ${value ? '' : 'text-ink-muted'}`}
        >
          {placeholder && <option value="" disabled>{placeholder}</option>}
          {options.map((option) => {
            // options can be plain strings or { value, label }
            const { value: optionValue, label: optionLabel } = typeof option === 'string' ? { value: option, label: option } : option;
            return <option value={optionValue} key={optionValue}>{optionLabel}</option>;
          })}
        </select>
        <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ink" />
      </span>
    </label>
  );

  return (
    <div className="screen">
      {/* any edit clears the last error message so it doesn't linger after it's fixed */}
      <form onSubmit={reviewIssue} onChange={() => setMessage('')} className="flex flex-col gap-3">
        <ScreenHeader onBack={() => navigate('schedule')} backLabel="Back to Tasks" />

        <h1 className="page-title mb-0">Add Issue</h1>
        <p className="helper-text mb-2">* Required fields</p>

        <label className="block">
          <span className="field-label">Title*</span>
          <input
            className="field"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. Invasive plant near the trail"
            aria-label="Issue title"
          />
        </label>

        <div>
          {dropdown('GPS location*', location, setLocation,
            ['Zone 4: North Park', 'Zone 2: Trash Run', 'East Trail', 'South Park'])}
          <p className="status-text mt-2">Current location captured</p>
        </div>

        {dropdown('Urgency*', urgency, setUrgency, URGENCY.map(({ id, label }) => ({ value: id, label })), urgency === 'actNow', 'Choose urgency')}
        {dropdown('Assign Team*', team, setTeam,
          ['Grounds Crew', 'Irrigation Crew', 'Tree Crew', 'Maintenance Crew'], false, 'Choose a team')}

        <div>
          <span className="field-label">Photo &amp; voice note</span>
          <div className="flex gap-2">
            <input
              type="file"
              accept="image/*"
              capture="environment"
              ref={photoInputRef}
              onChange={choosePhoto}
              className="hidden"
              aria-label="Attach issue photo"
            />
            <button
              type="button"
              aria-label="Add photo"
              onClick={() => photoInputRef.current?.click()}
              className="tile-btn"
            >
              <Camera className="w-5 h-5" strokeWidth={2.6} />
              <span>{photo ? 'Photo Added' : 'Add Photo'}</span>
            </button>
            <button
              type="button"
              onClick={toggleRecording}
              className={`tile-btn ${recording ? 'bg-danger-tint text-danger border-danger' : ''}`}
            >
              {recording ? <Square className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              {recording ? 'Stop' : hasRecording ? 'Recorded' : 'Record'}
            </button>
          </div>
          {photo && <div className="flex items-center gap-2 mt-2"><img src={photo} alt="Your attached issue" className="h-12 w-16 rounded-lg object-cover" /><button type="button" onClick={() => { setPhoto(null); if (photoInputRef.current) photoInputRef.current.value = ''; }} className="text-xs underline">Remove photo</button></div>}
        </div>

        <label className="block">
          <span className="field-label">Description (optional)</span>
          <textarea className="field-textarea" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Describe the issue or any safety notes" />
        </label>

        <button type="submit" className="btn-primary mt-0.5">
          <ClipboardCheck className="w-5 h-5" />
          Review Issue
        </button>
        {message && <p role="status" className="status-text">{message}</p>}
      </form>
    </div>
  );
}
