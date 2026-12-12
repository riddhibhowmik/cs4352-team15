import { useState } from 'react';
import { X } from 'lucide-react';

// import individual screen components
import HomeScreen from './components/HomeScreen';
import ScheduleScreen from './components/ScheduleScreen';
import LocationScreen from './components/LocationScreen';
import NotesScreen from './components/NotesScreen';
import ChecklistScreen from './components/ChecklistScreen';
import CompleteScreen from './components/CompleteScreen';
import BlockerScreen from './components/BlockerScreen';
import IssuesScreen from './components/IssuesScreen';
import AlertsScreen from './components/AlertsScreen';
import AddNotificationScreen from './components/AddNotificationScreen';
import { NOTIFICATIONS } from './data/notifications';
import CrewDetailScreen from './components/CrewDetailScreen';
import IncidentProgressScreen from './components/IncidentProgressScreen';
import IssueResolvedScreen from './components/IssueResolvedScreen';
import ToolsScreen from './components/ToolsScreen';
import MapScreen from './components/MapScreen';
import ZoneDetailsScreen from './components/ZoneDetailsScreen';
import ZoneResourcesScreen from './components/ZoneResourcesScreen';
import AddResourceScreen from './components/AddResourceScreen';
import InventoryScreen from './components/InventoryScreen';
import InventoryItemScreen from './components/InventoryItemScreen';
import ReserveConfirmScreen from './components/ReserveConfirmScreen';
import ReserveSuccessScreen from './components/ReserveSuccessScreen';
import { INVENTORY, countLabel } from './data/inventory';
import KnowledgeBaseScreen from './components/KnowledgeBaseScreen';
import KnowledgeTopicScreen from './components/KnowledgeTopicScreen';
import KnowledgeEntryScreen from './components/KnowledgeEntryScreen';
import AddEntryScreen from './components/AddEntryScreen';
import ZoneRecordsScreen from './components/ZoneRecordsScreen';
import VeteranKnowledgeScreen from './components/VeteranKnowledgeScreen';
import VideoGuideScreen from './components/VideoGuideScreen';
import AudioNoteScreen from './components/AudioNoteScreen';
import TruckInventoryScreen from './components/TruckInventoryScreen';
import ReserveEquipmentScreen from './components/ReserveEquipmentScreen';
import WorkPlanScreen from './components/WorkPlanScreen';
import AssignCrewScreen from './components/AssignCrewScreen';
import PlanPublishedScreen from './components/PlanPublishedScreen';
import CrewBoardScreen from './components/CrewBoardScreen';
import { TOPICS, ENTRIES } from './data/knowledgeBase';
import MenuBar from './components/MenuBar';
import { findZone } from './data/zones';
import { EMPTY_WORK_PLAN } from './data/workPlan';

// screens that belong to each bottom menu tab (Home, Alerts, Tasks, Tools)
// location is left out on purpose causeits tab depends on where it was opened from
const TAB_SCREENS = {
  home:   ['home'],
  alerts: ['alerts', 'addNotification', 'crewDetail', 'incidentProgress', 'issueResolved'],
  tasks:  ['schedule', 'notes', 'checklist', 'complete', 'issues', 'blocker'],
  tools:  ['tools', 'map', 'zoneDetails', 'zoneResources', 'addResource',
           'inventory', 'inventoryItem', 'reserveConfirm', 'reserveSuccess',
           'knowledgeBase', 'knowledgeTopic', 'knowledgeEntry', 'addEntry',
           'zoneRecords', 'veteranKnowledge', 'videoGuide', 'audioNote',
           'truckInventory', 'reserveEquipment', 'workPlan', 'assignCrew',
           'planPublished', 'crewBoard'],
};
// screen each tab opens when tapped
const TAB_START_SCREEN = { home: 'home', alerts: 'alerts', tasks: 'schedule', tools: 'tools' };

// screens whose back button returns to whoever opened them, plus their sub-screens

const pruneCart = (cart) => Object.fromEntries(
  Object.entries(cart)
    .map(([itemId, picks]) => [itemId, Object.fromEntries(Object.entries(picks).filter(([, qty]) => qty > 0))])
    .filter(([, picks]) => Object.keys(picks).length > 0),
);

const REMEMBER_OPENER = {
  location: ['notes'],
  map: ['zoneDetails', 'zoneResources', 'addResource'],
  addEntry: [],
};

export default function App() {
  // state to choose which screen to show
  const [activeScreen, setActiveScreen] = useState('home');
  // quick field guide modal state
  const [showHelp, setShowHelp] = useState(false);
  // toast notification state
  const [toast, setToast] = useState(null);
  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3500);
  };

  // task state persistence across screens
  const [tasksState, setTasksState] = useState({
    'zone-4': { name: 'Zone 4: North Park', status: 'scheduled', completedAt: null },
    'zone-2': { name: 'Zone 2: Trash Run', status: 'pending', completedAt: null },
  });

  const markZone4Complete = () => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setTasksState({
      'zone-4': { name: 'Zone 4: North Park', status: 'completed', completedAt: time },
      'zone-2': { name: 'Zone 2: Trash Run', status: 'scheduled', completedAt: null },
    });
    showToast('Zone 4 completed! Zone 2 Trash Run unlocked.');
    setActiveScreen('complete');
  };

  // tracks which screen opened the blocker, so X / Submit returns there
  const [issueSource, setIssueSource] = useState('home');
  //  latest submitted issue is shared between the issue form and alerts
  const [submittedIssue, setSubmittedIssue] = useState(null);
  const [issueStatus, setIssueStatus] = useState('Dispatched');
  const [startedAt, setStartedAt] = useState(null);
  const [resolvedAt, setResolvedAt] = useState(null);
  // notices and issues on the Alerts tab, newest first
  const [notifications, setNotifications] = useState(NOTIFICATIONS);
  // tracks which screen opened location / map, so Back returns there
  const [openedFrom, setOpenedFrom] = useState({ location: 'schedule', map: 'tools' });
  // Zone picked on the Map screen
  const [selectedZoneId, setSelectedZoneId] = useState(null);
  // resources added in the app, by zone id 
  const [hasReservedCones, setHasReservedCones] = useState(false);
  // Zone 5 work plan the planner fills in (Work Plan form + Assign Crew form).
  // planStep: 'details' shows the form, 'review' shows Review Work Plan once crew is assigned.
  const [workPlan, setWorkPlan] = useState(EMPTY_WORK_PLAN);
  const [planStep, setPlanStep] = useState('details');
  // copy of the plan taken at Publish; Plan Published and Crew Board read this one
  const [publishedPlan, setPublishedPlan] = useState(null);
  const [addedResources, setAddedResources] = useState({});
  const baseZone = findZone(selectedZoneId);
  // newest additions, then the zone's built-in resources
  const selectedZone = { ...baseZone, resources: [...(addedResources[baseZone.id] || []), ...baseZone.resources] };

  const addResource = (zoneId, resource) => {
    setAddedResources((prev) => ({ ...prev, [zoneId]: [resource, ...(prev[zoneId] || [])] }));
    setActiveScreen('zoneResources');
  };

  // equipment stock (changes after each reservation) and the items picked so far
  const [inventory, setInventory] = useState(INVENTORY);
  // cart looks like { itemId: { 'Storage Lot 1': qty } }
  const [cart, setCart] = useState({});
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [reservation, setReservation] = useState(null);

  // screens call this to switch screens, it also remembers who opened location / map
  const navigate = (screen) => {
    const subScreens = REMEMBER_OPENER[screen];
    if (subScreens && !subScreens.includes(activeScreen)) {
      setOpenedFrom((prev) => ({ ...prev, [screen]: activeScreen }));
    }
    // drop rows set to 0 so the confirm screen only lists picked items
    if (screen === 'reserveConfirm') setCart((prev) => pruneCart(prev));
    setActiveScreen(screen);
  };

  // knowledge base
  const [kbEntries, setKbEntries] = useState(ENTRIES);
  const [selectedTopicId, setSelectedTopicId] = useState(TOPICS[0].id);
  const [selectedEntryId, setSelectedEntryId] = useState(null);
  const selectedTopic = TOPICS.find((topic) => topic.id === selectedTopicId) || TOPICS[0];
  const selectedEntry = kbEntries.find((entry) => entry.id === selectedEntryId) || kbEntries[0];

  const openTopic = (topicId) => {
    setSelectedTopicId(topicId);
    setActiveScreen('knowledgeTopic');
  };

  const openEntry = (entry) => {
    setSelectedTopicId(entry.topicId);
    setSelectedEntryId(entry.id);
    setActiveScreen('knowledgeEntry');
  };

  // new entries go first, then show the topic they were added to
  const addKbEntry = (entry) => {
    setKbEntries((prev) => [entry, ...prev]);
    setSelectedTopicId(entry.topicId);
    setActiveScreen('knowledgeTopic');
  };

  // inventory
  const openItem = (itemId) => {
    setSelectedItemId(itemId);
    setActiveScreen('inventoryItem');
  };

  // save the quantities picked on an item screen and go back to the list
  const saveItemPicks = (itemId, picks) => {
    setCart((prev) => pruneCart({ ...prev, [itemId]: picks }));
    setActiveScreen('inventory');
  };

  const changeCartQty = (itemId, lot, qty) => {
    setCart((prev) => ({ ...prev, [itemId]: { ...prev[itemId], [lot]: qty } }));
  };

  // Reserve everything in the cart, lowers stock, raises in use, shows the summary
  const reserveItems = () => {
    const lines = [];
    const nextInventory = inventory.map((item) => {
      const picks = cart[item.id] || {};
      const total = Object.values(picks).reduce((sum, qty) => sum + qty, 0);
      if (total === 0) return item;
      lines.push({
        id: item.id,
        label: countLabel(item, total),
        lots: Object.entries(picks).filter(([, qty]) => qty > 0).map(([lot, qty]) => `${qty} from ${lot}`),
      });
      return {
        ...item,
        inUse: item.inUse + total,
        lots: item.lots.map((entry) => ({ ...entry, qty: entry.qty - (picks[entry.lot] || 0) })),
      };
    });
    setInventory(nextInventory);
    setCart({});
    setReservation({
      lines,
      reservedBy: 'Crew 5',
      date: new Date().toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }),
    });
    setActiveScreen('reserveSuccess');
  };

  // cart flattened into rows for the confirm screen
  const confirmRows = inventory.flatMap((item) =>
    Object.entries(cart[item.id] || {}).map(([lot, qty]) => ({
      item,
      lot,
      qty,
      max: item.lots.find((entry) => entry.lot === lot)?.qty || 0,
    })));
  const selectedItem = inventory.find((item) => item.id === selectedItemId) || inventory[0];

  // open the details page for a zone from the Map
  const openZone = (zoneId) => {
    setSelectedZoneId(zoneId);
    setActiveScreen('zoneDetails');
  };

  // posts a notification from the add notification form
  const addNotification = (notification) => {
    setNotifications((prev) => [notification, ...prev]);
    setActiveScreen('alerts');
  };

  const submitDispatch = (issue) => {
    const time = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    setSubmittedIssue({ ...issue, submittedAt: time });
    // the dispatched issue also goes on the notifications list, only the newest one goes to  crew flow
    setNotifications((prev) => [{
      id: `n-issue-${Date.now()}`,
      kind: 'issue',
      urgency: issue.urgency,
      title: issue.title,
      text: issue.description || `${issue.location} — assigned to ${issue.team}`,
      from: 'You',
      time,
      linkedIssue: true,
    }, ...prev.map((item) => ({ ...item, linkedIssue: false }))]);
    setIssueStatus('Dispatched');
    setStartedAt(null);
    setResolvedAt(null);
    setActiveScreen('alerts');
  };

  // simulated crew progress, timestamps  from user actions
  const startWork = () => {
    setStartedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    setIssueStatus('In Progress');
    setActiveScreen('incidentProgress');
  };

  const resolveIssue = () => {
    setResolvedAt(new Date().toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }));
    setIssueStatus('Resolved');
    setActiveScreen('issueResolved');
  };

  // opens the blocker sheet and remembers where to return on close
  const openIssue = (source) => {
    setIssueSource(source);
    setActiveScreen('blocker');
  };

  // see which tab on the bottom nav bar is active and highlight it
  
  const tabScreen = activeScreen === 'location'
    ? (TAB_SCREENS.tasks.includes(openedFrom.location) ? 'schedule' : 'tools')
    : activeScreen;
  const activeTab = Object.keys(TAB_SCREENS).find((tab) => TAB_SCREENS[tab].includes(tabScreen)) || 'home';

  // choose which screen component to display, passing navigate so screens can trigger transitions
  const renderCurrentScreen = () => {
    switch (activeScreen) {
      case 'home':      return <HomeScreen     navigate={navigate} onHelp={() => setShowHelp(true)} />;
      case 'schedule':  return <ScheduleScreen  navigate={navigate} tasksState={tasksState} />;
      case 'location':  return <LocationScreen  navigate={navigate} returnScreen={openedFrom.location} showToast={showToast} />;
      case 'tools':     return <ToolsScreen     navigate={navigate} />;
      case 'map':       return <MapScreen       navigate={navigate} openZone={openZone} returnScreen={openedFrom.map} showToast={showToast} />;
      case 'zoneDetails':   return <ZoneDetailsScreen   navigate={navigate} zone={selectedZone} />;
      case 'zoneResources': return <ZoneResourcesScreen navigate={navigate} zone={selectedZone} />;
      case 'addResource':   return <AddResourceScreen   navigate={navigate} zone={selectedZone} onAdd={addResource} />;
      case 'inventory':      return <InventoryScreen      navigate={navigate} inventory={inventory} cart={cart} openItem={openItem} />;
      case 'inventoryItem':  return <InventoryItemScreen  navigate={navigate} item={selectedItem} picked={cart[selectedItem.id] || {}} onSave={saveItemPicks} />;
      case 'reserveConfirm': return <ReserveConfirmScreen navigate={navigate} rows={confirmRows} onChangeQty={changeCartQty} onReserve={reserveItems} />;
      case 'reserveSuccess': return <ReserveSuccessScreen navigate={navigate} summary={reservation} />;
      case 'knowledgeBase':  return <KnowledgeBaseScreen  navigate={navigate} entries={kbEntries} openTopic={openTopic} openEntry={openEntry} />;
      case 'knowledgeTopic': return <KnowledgeTopicScreen navigate={navigate} topic={selectedTopic} entries={kbEntries.filter((entry) => entry.topicId === selectedTopic.id)} openEntry={openEntry} />;
      case 'knowledgeEntry': return <KnowledgeEntryScreen navigate={navigate} entry={selectedEntry} topic={selectedTopic} />;
      case 'addEntry':       return <AddEntryScreen       navigate={navigate} returnScreen={openedFrom.addEntry || 'knowledgeBase'} defaultTopicId={openedFrom.addEntry === 'knowledgeTopic' ? selectedTopic.id : null} onAdd={addKbEntry} />;
      case 'notes':     return <NotesScreen     navigate={navigate} />;
      case 'checklist': return <ChecklistScreen navigate={navigate} openIssue={openIssue} markZone4Complete={markZone4Complete} tasksState={tasksState} />;
      case 'complete':  return <CompleteScreen  navigate={navigate} tasksState={tasksState} />;
      case 'issues':    return <IssuesScreen navigate={navigate} onDispatch={submitDispatch} />;
      case 'alerts':    return <AlertsScreen navigate={navigate} notifications={notifications} issue={submittedIssue} status={issueStatus} />;
      case 'addNotification': return <AddNotificationScreen navigate={navigate} onAdd={addNotification} />;
      case 'crewDetail': return <CrewDetailScreen navigate={navigate} issue={submittedIssue} onStartWork={startWork} status={issueStatus} />;
      case 'incidentProgress': return <IncidentProgressScreen navigate={navigate} issue={submittedIssue} startedAt={startedAt} onResolve={resolveIssue} />;
      case 'issueResolved': return <IssueResolvedScreen navigate={navigate} issue={submittedIssue} resolvedAt={resolvedAt} />;
      case 'zoneRecords':    return <ZoneRecordsScreen    navigate={navigate} zone={selectedZone} />;
      case 'veteranKnowledge': return <VeteranKnowledgeScreen navigate={navigate} zone={selectedZone} />;
      case 'videoGuide':     return <VideoGuideScreen     navigate={navigate} />;
      case 'audioNote':      return <AudioNoteScreen      navigate={navigate} />;
      case 'truckInventory': return <TruckInventoryScreen navigate={navigate} hasReservedCones={hasReservedCones} />;
      case 'reserveEquipment': return <ReserveEquipmentScreen navigate={navigate} onReserveConfirmed={() => { setHasReservedCones(true); showToast('Equipment reservation confirmed!'); }} />;
      case 'workPlan':       return (
        <WorkPlanScreen
          navigate={navigate}
          plan={workPlan}
          reviewing={planStep === 'review'}
          publishState={!publishedPlan ? 'none' : JSON.stringify(publishedPlan) === JSON.stringify(workPlan) ? 'current' : 'outdated'}
          hasReservedCones={hasReservedCones}
          onSaveDetails={(details) => setWorkPlan((prev) => ({ ...prev, ...details }))}
          onEdit={() => setPlanStep('details')}
          onPublish={() => { setPublishedPlan(workPlan); navigate('planPublished'); }}
        />
      );
      case 'assignCrew':     return (
        <AssignCrewScreen
          navigate={navigate}
          assignments={workPlan.assignments}
          onSaveAssignments={(assignments) => {
            setWorkPlan((prev) => ({ ...prev, assignments }));
            setPlanStep('review');
            showToast('Crew assignments saved!');
          }}
        />
      );
      case 'planPublished':  return <PlanPublishedScreen  navigate={navigate} plan={publishedPlan || workPlan} hasReservedCones={hasReservedCones} />;
      case 'crewBoard':      return <CrewBoardScreen      navigate={navigate} plan={publishedPlan} />;
      case 'blocker':   return <BlockerScreen   navigate={navigate} returnScreen={issueSource} showToast={showToast} />;
      default:          return <HomeScreen      navigate={navigate} openIssue={openIssue} />;
    }
  };

  return (
    <div className="min-h-[100vh] min-h-[100dvh] bg-slate-900 flex flex-col items-center justify-center p-0 sm:p-3 overflow-x-hidden">

      {/* make it fit in smartphone screen size with rounded corners */}
      <div className="w-full sm:w-[375px] h-[100vh] h-[100dvh] max-h-none sm:max-h-[780px] bg-surface rounded-none sm:rounded-[40px] border-0 sm:border-8 border-black shadow-2xl flex flex-col overflow-hidden relative">

        {/* render active screen component, each screen draws its own header */}
        {renderCurrentScreen()}

        {/* toast notification */}
        {toast && (
          <div className="absolute top-16 left-4 right-4 z-50 bg-brand text-white px-4 py-3 rounded-2xl shadow-xl flex items-center justify-between text-[14px] font-bold">
            <span>{toast}</span>
          </div>
        )}
        {/* quick field guide modal */}
        {showHelp && (
          <div className="absolute inset-0 z-50 bg-black/60 flex flex-col justify-end p-0">
            <div className="bg-surface rounded-t-[32px] px-5 pt-4 pb-8 max-h-[85vh] overflow-y-auto shadow-2xl flex flex-col">
              <div className="w-12 h-1.5 bg-line rounded-full mx-auto mb-3"></div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="section-title text-[20px]">Field Quick Guide</h2>
                <button type="button" onClick={() => setShowHelp(false)} className="back-btn" aria-label="Close help guide">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4 text-[14px]">
                <div className="card bg-brand-tint border-brand-mid">
                  <h3 className="card-title text-brand mb-1">Where to Start</h3>
                  <p className="body-text">
                    Tap <strong>Start Shift &amp; Checklist</strong> (or the <strong>Tasks</strong> tab) to open your active zone (Zone 4: North Park), review safety cautions, check off required steps, and tap <strong>Mark Complete</strong> to unlock the next zone.
                  </p>
                </div>

                <div className="card">
                  <h3 className="card-title mb-2">Schedule Statuses</h3>
                  <ul className="space-y-2">
                    <li><strong className="text-brand">SCHEDULED:</strong> ready to start now.</li>
                    <li><strong className="text-caution">PENDING:</strong> locked until the prerequisite zone is completed.</li>
                    <li><strong className="text-ink">COMPLETED:</strong> finished and logged with timestamp.</li>
                  </ul>
                </div>

                <div className="card">
                  <h3 className="card-title mb-2">Alert Urgency Levels</h3>
                  <ul className="space-y-2">
                    <li><strong className="text-danger">Act Now (Red):</strong> immediate safety hazard or blocker requiring dispatch attention.</li>
                    <li><strong className="text-caution">Needs Attention (Amber):</strong> non-blocking issue to address during the shift.</li>
                    <li><strong className="text-slate-700">FYI (Slate Blue):</strong> informational update for crew awareness.</li>
                  </ul>
                </div>

                <div className="card">
                  <h3 className="card-title mb-1">Other Core Tools</h3>
                  <p className="body-text">
                    Use <strong>Report Issue</strong> for logging hazards, <strong>Zone Plans &amp; Field Guides</strong> for site plans and audio notes, and the <strong>Crew Board</strong> for team assignments.
                  </p>
                </div>
              </div>

              <div className="screen-footer mt-5">
                <button type="button" onClick={() => setShowHelp(false)} className="btn-primary">
                  Got It
                </button>
              </div>
            </div>
          </div>
        )}

        {/* bottom menu bar */}
        <MenuBar activeTab={activeTab} onSelect={(tab) => setActiveScreen(TAB_START_SCREEN[tab])} />

      </div>
    </div>
  );
}
