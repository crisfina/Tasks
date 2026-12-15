import {
  Component,
  ElementRef,
  EventEmitter,
  inject,
  OnDestroy,
  Input,
  Output,
} from '@angular/core';

import {
  Task,
  TaskOccurrence,
} from '../../../core/tasks/task.models';

@Component({
  imports: [],
  host: {
    '(pointerenter)': 'preview($event)',
    '(pointerleave)': 'dismiss()',
    '(focusin)': 'preview($event)',
    '(focusout)': 'dismiss($event)',
    '(keydown.escape)': 'dismiss()',
  },
  selector: 'app-task-card',
  styleUrl: './task-card.scss',
  templateUrl: './task-card.html',
})
export class TaskCard implements OnDestroy {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private previewEvents?: AbortController;

  preview(event: PointerEvent | FocusEvent): void {
    if (this.previewEvents || !window.matchMedia('(hover: hover)').matches) return;
    if (event instanceof PointerEvent && (!this.isEditable || event.pointerType === 'touch')) return;

    const card = this.host.querySelector<HTMLElement>('.task-card')!;
    const rect = card.getBoundingClientRect();
    const below = window.innerHeight - rect.top;
    const above = rect.bottom;
    const upwards = below < above && below < 420;

    // Keep the grid row intact while the card floats outside scrolling lists.
    this.host.style.height = rect.height + 'px';
    card.style.setProperty('--preview-origin', upwards ? 'bottom' : 'top');
    card.style.width = rect.width + 'px';
    card.style.left = rect.left + 'px';
    card.style.top = upwards ? 'auto' : rect.top + 'px';
    card.style.bottom = upwards ? window.innerHeight - rect.bottom + 'px' : 'auto';
    card.style.maxHeight = Math.max(rect.height, (upwards ? above : below) - 16) + 'px';
    card.classList.add('task-card--preview');

    this.previewEvents = new AbortController();
    const { signal } = this.previewEvents;
    window.addEventListener('resize', () => this.dismiss(), { signal });
    document.addEventListener('scroll', e => {
      if (!card.contains(e.target as Node)) this.dismiss();
    }, { capture: true, signal });
  }

  dismiss(event?: FocusEvent): void {
    if (!this.previewEvents) return;
    if (event?.relatedTarget instanceof Node && this.host.contains(event.relatedTarget)) return;
    this.previewEvents.abort();
    this.previewEvents = undefined;
    this.host.style.removeProperty('height');
    const card = this.host.querySelector<HTMLElement>('.task-card')!;
    card.classList.remove('task-card--preview');
    for (const prop of ['--preview-origin', 'width', 'left', 'top', 'bottom', 'max-height']) {
      card.style.removeProperty(prop);
    }
  }

  ngOnDestroy(): void {
    this.previewEvents?.abort();
  }

  @Input({ required: true }) task!: Task;

  @Input() occurrence: TaskOccurrence | null = null;

  @Input() statusLabel = 'Pendiente';

  @Input() contextLabel: string | null = null;

  @Input() isEditable = true;

  @Input() showComplete = true;

  @Input() showFailure = true;

  @Input() showOccurrenceEdit = true;

  @Output() edit = new EventEmitter<number>();

  @Output() editOccurrence = new EventEmitter<number>();

  @Output() complete = new EventEmitter<number>();

  @Output() fail = new EventEmitter<number>();

  isDetailsOpen = false;

  formatDate(value: string): string {
    return new Intl.DateTimeFormat(
      'es-ES',
      { dateStyle: 'medium' },
    ).format(new Date(value));
  }

  editTask(): void {
    if (this.isEditable) {
      this.edit.emit(this.task.id);
    }
  }

  toggleDetails(event: MouseEvent): void {
    event.stopPropagation();
    this.isDetailsOpen = !this.isDetailsOpen;
  }

  openOccurrenceEditor(event: MouseEvent): void {
    event.stopPropagation();

    if (this.occurrence !== null) {
      this.editOccurrence.emit(this.occurrence.id);
    }
  }

  completeTask(event: MouseEvent): void {
    event.stopPropagation();

    if (this.occurrence !== null) {
      this.complete.emit(this.occurrence.id);
    }
  }

  failTask(event: MouseEvent): void {
    event.stopPropagation();

    if (this.occurrence !== null) {
      this.fail.emit(this.occurrence.id);
    }
  }
}