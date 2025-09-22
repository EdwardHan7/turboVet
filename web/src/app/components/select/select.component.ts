import { CommonModule } from '@angular/common';
import { Component, EventEmitter, HostListener, Input, Output } from '@angular/core';

export interface SelectOption { label: string; value: string; }

@Component({
  selector: 'app-select',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="select" [class.open]="open">
      <button type="button" class="select-btn" (click)="toggle()">{{ labelFor(value) || placeholder }}</button>
      <ul class="select-menu card" *ngIf="open" role="listbox">
        <li class="opt" *ngFor="let o of options" role="option" tabindex="0"
            [attr.aria-selected]="o.value===value" [class.active]="o.value===value"
            (click)="choose(o.value)" (keydown.enter)="choose(o.value)" (keydown.space)="choose(o.value)">
          {{ o.label }}
        </li>
      </ul>
    </div>
  `,
  styles: [
    `.select{position:relative;min-width:160px}`,
    `.select-btn{position:relative;width:100%;text-align:left;background:var(--panel);color:var(--text);border:1px solid var(--border);border-radius:10px;padding:10px 36px 10px 12px}`,
    `.select-btn::after{content:'';position:absolute;right:10px;top:50%;transform:translateY(-50%);width:16px;height:16px;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 20 20' fill='none'><path d='M6 8l4 4 4-4' stroke='%235b6b79' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/></svg>");background-repeat:no-repeat;background-size:16px}`,
    `.open .select-btn::after{transform:translateY(-50%) rotate(180deg)}`,
    `.select-menu{position:absolute;z-index:50;top:calc(100% + 6px);left:0;right:0;padding:6px;border-radius:12px}`,
    `.opt{padding:10px 12px;border-radius:8px;cursor:pointer}`,
    `.opt:hover{background:var(--active)}`,
    `.active{background:var(--active)}`,
  ],
})
export class SelectComponent {
  @Input() options: SelectOption[] = [];
  @Input() value: string | undefined;
  @Output() valueChange = new EventEmitter<string | undefined>();
  @Input() placeholder = 'Select';
  open = false;

  toggle() { this.open = !this.open; }
  choose(v: string) { this.value = v; this.valueChange.emit(v); this.open = false; }
  labelFor(v?: string) { return this.options.find(o => o.value === v)?.label; }

  @HostListener('document:click', ['$event'])
  onDocClick(e: MouseEvent) {
    const target = e.target as HTMLElement;
    if (!target.closest('.select')) this.open = false;
  }
}


