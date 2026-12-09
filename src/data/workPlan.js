// Zone 5 (Wildflower Meadow) work plan data.
// The planner fills the plan in on Work Plan + Assign Crew; App keeps it in state, and
// Review Work Plan, Plan Published and Crew Board all read that same saved plan.

// crew members the planner can assign tasks to
export const CREW_MEMBERS = ['Alex', 'Sam', 'Luis', 'Riley', 'Jordan'];

export const PRIORITIES = ['Low', 'Medium', 'High'];

// a new plan starts blank — nothing is filled in for the planner
export const EMPTY_WORK_PLAN = {
  workToDo: '',
  priority: '',
  caution: '',
  assignments: [], // [{ id, task, worker, note }]
};

export const newAssignment = () => ({
  id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  task: '',
  worker: '',
  note: '',
});
