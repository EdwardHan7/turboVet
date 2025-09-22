import { createFeature, createReducer, on } from '@ngrx/store';
import { TasksActions, Task } from './tasks.actions';

export interface TasksState {
  list: Task[];
  loading: boolean;
  error: string | null;
}

const initial: TasksState = { list: [], loading: false, error: null };

const reducer = createReducer(
  initial,
  on(TasksActions.load, (s) => ({ ...s, loading: true, error: null })),
  on(TasksActions.loadSuccess, (s, { tasks }) => ({ ...s, loading: false, list: tasks })),
  on(TasksActions.loadFailure, (s, { error }) => ({ ...s, loading: false, error })),
);

export const tasksFeature = createFeature({ name: 'tasks', reducer });
export const { name: tasksFeatureKey, reducer: tasksReducer, selectTasksState, selectList, selectLoading, selectError } = tasksFeature;


