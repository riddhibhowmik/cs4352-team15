// work plan data here

// crew members the planner can assign tasks to
export const CREW_MEMBERS = ['Alex', 'Sam', 'Luis', 'Riley', 'Jordan'];

export const PRIORITIES = ['Low', 'Medium', 'High'];

// a new plan starts blank, per heuristic feedback
export const EMPTY_WORK_PLAN = {
  workToDo: '',
  priority: '',
  caution: '',
  assignments: [], // 
};

export const newAssignment = () => ({
  id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  task: '',
  worker: '',
  note: '',
});
