import { createActionGroup, props, emptyProps } from '@ngrx/store';

export interface Task {
  id: string;
  title: string;
  status: 'TODO' | 'IN_PROGRESS' | 'DONE';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
}

export const TasksActions = createActionGroup({
  source: 'Tasks',
  events: {
    'Load': emptyProps(),
    'Load Success': props<{ tasks: Task[] }>(),
    'Load Failure': props<{ error: string }>(),
    'Create': props<{ title: string }>(),
    'Advance': props<{ id: string; next: Task['status'] }>(),
  },
});


