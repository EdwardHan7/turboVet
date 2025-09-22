import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { DragDropModule, CdkDragDrop } from '@angular/cdk/drag-drop';
import { FormsModule } from '@angular/forms';
import { SelectComponent, SelectOption } from '../../components/select/select.component';
import { Store } from '@ngrx/store';
import { TasksActions } from '../../state/tasks.actions';
import { selectList } from '../../state/tasks.reducer';

interface Task {
  id: string;
  title: string;
  status: 'TODO' | 'IN_PROGRESS' | 'DONE';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
}

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [CommonModule, DragDropModule, FormsModule, SelectComponent],
  template: `
    <div class="tasks">
      <header class="toolbar card">
        <h2>Tasks</h2>
        <div class="spacer"></div>
        <input class="filter" placeholder="Search title" [(ngModel)]="filters.search" (ngModelChange)="refresh()" />
        <app-select class="filter"
          [options]="priorityOptions"
          [(value)]="filters.priority"
          (valueChange)="refresh()"
          placeholder="All priorities"
        />
        <app-select class="filter"
          [options]="sortOptions"
          [(value)]="filters.sort"
          (valueChange)="refresh()"
          placeholder="Newest"
        />
        <button (click)="openNewTask()">New Task</button>
      </header>

      <!-- Board -->
      <div class="board" *ngIf="tasks.length > 0; else empty">
        <div class="column card" *ngFor="let col of columns">
          <div class="col-header">{{ col.label }}</div>
          <div cdkDropList [id]="'dl-'+col.status" [cdkDropListConnectedTo]="dropListIds" [cdkDropListData]="byStatus(col.status)" class="col-list" (cdkDropListDropped)="dropped($event, col.status)">
            <div class="card item" *ngFor="let t of byStatus(col.status)" cdkDrag [cdkDragData]="t">
              <div class="name">{{ t.title }}</div>
              <div class="meta">{{ t.priority }} • {{ t.status }}</div>
              <div style="margin-top:8px">
                <button class="small" *ngIf="t.status !== 'DONE'" (click)="advance(t)">Advance</button>
                <button class="small ghost" (click)="openEdit(t)">Edit</button>
                <button class="small ghost" (click)="confirmDelete(t)">Delete</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- List (fallback)-->
      <div class="list card" *ngIf="false">
        <div class="row" *ngFor="let t of tasks">
          <div class="col title">
            <div class="name">{{ t.title }}</div>
            <div class="meta">{{ t.priority }} • {{ t.status }}</div>
          </div>
          <div class="col actions">
            <button (click)="advance(t)">Advance</button>
          </div>
        </div>
      </div>

      <ng-template #empty>
        <div class="card" style="text-align:center; padding:32px; color: var(--muted);">
          No tasks yet. Click <b>New Task</b> to create your first task.
        </div>
      </ng-template>

      <!-- New Task Modal -->
      <div class="modal-backdrop" *ngIf="showNew">
        <div class="modal card">
          <h3 style="margin-top:0">Create Task</h3>
          <label for="new-title">Title</label>
          <input id="new-title" [(ngModel)]="newTitle" placeholder="Task title" />
          <div class="modal-actions">
            <button (click)="submitNew()" [disabled]="!newTitle.trim()">Create</button>
            <button class="ghost" (click)="closeNew()">Cancel</button>
          </div>
        </div>
      </div>

      <!-- Edit Modal -->
      <div class="modal-backdrop" *ngIf="editing">
        <div class="modal card">
          <h3 style="margin-top:0">Edit Task</h3>
          <label for="edit-title">Title</label>
          <input id="edit-title" [(ngModel)]="editModel.title" />
          <label for="edit-priority">Priority</label>
          <select id="edit-priority" [(ngModel)]="editModel.priority">
            <option value="LOW">LOW</option>
            <option value="MEDIUM">MEDIUM</option>
            <option value="HIGH">HIGH</option>
            <option value="URGENT">URGENT</option>
          </select>
          <div class="modal-actions">
            <button (click)="submitEdit()">Save</button>
            <button class="ghost" (click)="closeEdit()">Cancel</button>
          </div>
        </div>
      </div>

      <!-- Delete Confirm -->
      <div class="modal-backdrop" *ngIf="deleting">
        <div class="modal card">
          <h3 style="margin:0 0 8px 0">Delete Task</h3>
          <p class="muted">This action cannot be undone.</p>
          <div class="modal-actions">
            <button (click)="submitDelete()">Delete</button>
            <button class="ghost" (click)="closeDelete()">Cancel</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `.tasks{max-width:1100px;margin:24px auto;padding:0 12px}`,
    `.toolbar{display:flex;align-items:center;gap:12px;margin-bottom:16px}`,
    `.spacer{flex:1}`,
    `.filter{min-width:140px}`,
    `.board{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}`,
    `.column{padding:0}`,
    `.col-header{padding:12px;border-bottom:1px solid var(--border);font-weight:600}`,
    `.col-list{min-height:220px;padding:12px;display:flex;flex-direction:column;gap:12px}`,
    `.item{cursor:grab}`,
    `button.small{padding:8px 12px;font-size:12px;border-radius:8px;margin-right:8px}`,
    `button.small.ghost{background:transparent;color:var(--text);border:1px solid var(--border)}`,
    `.list{padding:0}`,
    `.row{display:flex;align-items:center;gap:12px;padding:16px;border-bottom:1px solid var(--border)}`,
    `.row:last-child{border-bottom:0}`,
    `.col.title{flex:1}`,
    `.name{font-weight:600}`,
    `.meta{color:var(--muted);font-size:12px;margin-top:4px}`,
    `.modal-backdrop{position:fixed;inset:0;background:rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center}`,
    `.modal{width:420px;display:flex;flex-direction:column;gap:12px}`,
    `.modal-actions{display:flex;gap:8px;justify-content:flex-end}`,
    `button.ghost{background:transparent;color:var(--text);border:1px solid var(--border)}`,
  ],
})
export class TasksComponent implements OnInit {
  tasks: Task[] = [];
  private http = inject(HttpClient);
  private store = inject(Store);

  private headers(): HttpHeaders {
    const token = localStorage.getItem('accessToken') || '';
    return new HttpHeaders({ Authorization: `Bearer ${token}` });
  }

  ngOnInit(): void {
    this.store.select(selectList).subscribe((t) => (this.tasks = t));
    this.store.dispatch(TasksActions.load());
  }

  refresh() {
    const params: any = {};
    if (this.filters.search) params.search = this.filters.search;
    if (this.filters.priority) params.priority = this.filters.priority;
    if (this.filters.sort) params.sort = this.filters.sort;
    this.http
      .get<Task[]>('http://localhost:3000/api/tasks', { headers: this.headers(), params })
      .subscribe((res) => (this.tasks = res));
  }

  showNew = false;
  newTitle = '';
  openNewTask() { this.showNew = true; }
  closeNew() { this.showNew = false; this.newTitle = ''; }
  submitNew() {
    const title = this.newTitle.trim();
    if (!title) return;
    this.store.dispatch(TasksActions.create({ title }));
    this.closeNew();
  }

  // Filters
  filters: { search?: string; priority?: string; sort?: 'createdAt' | 'priority' } = { sort: 'createdAt' };
  priorityOptions: SelectOption[] = [
    { label: 'All priorities', value: '' as any },
    { label: 'LOW', value: 'LOW' },
    { label: 'MEDIUM', value: 'MEDIUM' },
    { label: 'HIGH', value: 'HIGH' },
    { label: 'URGENT', value: 'URGENT' },
  ];
  sortOptions: SelectOption[] = [
    { label: 'Newest', value: 'createdAt' },
    { label: 'Priority', value: 'priority' },
  ];

  // Edit/Delete
  editing = false;
  editModel: any = {};
  openEdit(t: Task) { this.editing = true; this.editModel = { id: t.id, title: t.title, priority: t.priority }; }
  closeEdit() { this.editing = false; this.editModel = {}; }
  submitEdit() {
    const { id, title, priority } = this.editModel;
    this.http.patch(`http://localhost:3000/api/tasks/${id}`, { title, priority }, { headers: this.headers() }).subscribe(() => { this.closeEdit(); this.refresh(); });
  }

  deleting = false;
  deleteId: string | null = null;
  confirmDelete(t: Task) { this.deleting = true; this.deleteId = t.id; }
  closeDelete() { this.deleting = false; this.deleteId = null; }
  submitDelete() {
    if (!this.deleteId) return;
    this.http.delete(`http://localhost:3000/api/tasks/${this.deleteId}`, { headers: this.headers() }).subscribe(() => { this.closeDelete(); this.refresh(); });
  }

  advance(t: Task) {
    const order: Task['status'][] = ['TODO', 'IN_PROGRESS', 'DONE'];
    const idx = order.indexOf(t.status);
    const next = order[Math.min(idx + 1, order.length - 1)];
    this.store.dispatch(TasksActions.advance({ id: t.id, next }));
  }

  logout() {
    localStorage.removeItem('accessToken');
    location.href = '/login';
  }

  columns = [
    { label: 'To Do', status: 'TODO' as const },
    { label: 'In Progress', status: 'IN_PROGRESS' as const },
    { label: 'Done', status: 'DONE' as const },
  ];
  dropListIds = this.columns.map((c) => 'dl-' + c.status);

  byStatus(s: Task['status']): Task[] {
    return this.tasks.filter((t) => t.status === s);
  }

  dropped(event: CdkDragDrop<Task[]>, destStatus: Task['status']) {
    const item = (event.item.data as Task) || undefined;
    if (!item) return;
    const id = item.id;
    this.http
      .patch(`http://localhost:3000/api/tasks/${id}`, { status: destStatus }, { headers: this.headers() })
      .subscribe(() => this.refresh());
  }
}




