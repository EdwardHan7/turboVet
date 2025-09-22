import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { TasksActions } from './tasks.actions';
import { HttpClient } from '@angular/common/http';
import { catchError, map, of, switchMap } from 'rxjs';

@Injectable()
export class TasksEffects {
  private actions$ = inject(Actions);
  private http = inject(HttpClient);

  load$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TasksActions.load),
      switchMap(() =>
        this.http.get<any[]>('http://localhost:3000/api/tasks').pipe(
          map((tasks) => TasksActions.loadSuccess({ tasks })),
          catchError((e) => of(TasksActions.loadFailure({ error: e?.error?.message || 'Load failed' })))
        )
      )
    )
  );

  create$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TasksActions.create),
      switchMap(({ title }) =>
        this.http.post('http://localhost:3000/api/tasks', { projectId: 'proj_demo', title }).pipe(
          map(() => TasksActions.load()),
          catchError((e) => of(TasksActions.loadFailure({ error: e?.error?.message || 'Create failed' })))
        )
      )
    )
  );

  advance$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TasksActions.advance),
      switchMap(({ id, next }) =>
        this.http.patch(`http://localhost:3000/api/tasks/${id}`, { status: next }).pipe(
          map(() => TasksActions.load()),
          catchError((e) => of(TasksActions.loadFailure({ error: e?.error?.message || 'Update failed' })))
        )
      )
    )
  );
}


