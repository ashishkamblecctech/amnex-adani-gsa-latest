import {
  Component,
  Input,
  Output,
  EventEmitter,
  forwardRef,
  HostListener,
  ElementRef,
  ViewChild,
  AfterViewInit,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import {
  ControlValueAccessor,
  NG_VALUE_ACCESSOR,
  FormsModule,
} from '@angular/forms';
import { CommonModule } from '@angular/common';

import { WindowModule } from '@progress/kendo-angular-dialog';
import { ButtonsModule } from '@progress/kendo-angular-buttons';
import { IconsModule } from '@progress/kendo-angular-icons';
import { TooltipModule } from '@progress/kendo-angular-tooltip';

export type PlotOption = { value: string; text: string; disabled?: boolean };
export type SelectedPlot = { value: string; text: string };
export type SelectionBoundEvent = {
  type: 'min' | 'max';
  message: string;
  limit: number;
  current: SelectedPlot[];
  attempted: PlotOption;
};

@Component({
  selector: 'app-plotwise-filter',
  templateUrl: './plotwise-filter.component.html',
  styleUrl: './plotwise-filter.component.scss',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    WindowModule,
    ButtonsModule,
    IconsModule,
    TooltipModule,
  ],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => PlotwiseFilterComponent),
      multi: true,
    },
  ],
})
export class PlotwiseFilterComponent
  implements ControlValueAccessor, AfterViewInit, OnChanges
{
  /** Preferred input in your case: array of {value, text} */
  @Input() optionsArray: PlotOption[] | null = null;

  /** Optional dict input if you still want it */
  @Input() optionsDict: Record<string, string> | null = null;

  /** Called when an item is clicked (in addition to updating ngModel). */
  @Input() itemClick?: () => void;
  /** Called when min/max bounds prevent a selection change. */
  @Input() boundsReached?: (evt: SelectionBoundEvent) => void;
  @Input() filterInactiveClick?: (hidden: boolean) => void;

  @Input() title = 'Filter';
  @Input() columns = 8;
  @Input() width = 360;
  @Input() height = 300;
  @Input() closeOnSelect = false;
  @Input() closeOnOutsideClick = false;
  @Input() maxSelectableItems = 5;
  @Input() minSelectableItems = 1;
  @Input() isOpen = false;
  @Input() showFooter = true;

  /** Emits whenever value changes (in addition to ngModel) */
  @Output() valueChange = new EventEmitter<SelectedPlot[]>();

  public offsetY = 8;
  public offsetX = 0;

  public disabled = false;
  public filterActive: boolean = true;

  public windowTop = 0;
  public windowLeft = 0;

  private _value: SelectedPlot[] = [];

  @ViewChild('btnRef', { read: ElementRef }) btnRef!: ElementRef<HTMLElement>;

  private onChange: (value: SelectedPlot[]) => void = () => {};
  private onTouched: () => void = () => {};

  ngAfterViewInit(): void {
    if (this.isOpen) {
      setTimeout(() => this.positionWindowUnderButton());
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ('isOpen' in changes && this.isOpen) {
      setTimeout(() => this.positionWindowUnderButton());
    }
  }

  get options(): PlotOption[] {
    if (this.optionsArray?.length) return this.optionsArray;

    const dict = this.optionsDict ?? {};
    return Object.keys(dict).map((k) => ({ value: k, text: dict[k] }));
  }

  get isFilterHighlighted(): boolean {
    return this.filterActive && this._value.length > 0;
  }

  // ---- CVA ----
  writeValue(value: SelectedPlot[] | null): void {
    this._value = Array.isArray(value) ? [...value] : [];
  }

  registerOnChange(fn: (value: SelectedPlot[]) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
    if (this.disabled) this.close();
  }

  // ---- Window ----
  toggleWindow(): void {
    if (this.disabled) return;
    this.isOpen ? this.close() : this.open();
  }

  open(): void {
    if (this.disabled) return;
    this.isOpen = true;
    this.positionWindowUnderButton();
    this.onTouched();
  }

  close(): void {
    this.isOpen = false;
  }

  @HostListener('window:resize')
  onResize(): void {
    if (this.isOpen) this.positionWindowUnderButton();
  }

  @HostListener('window:scroll')
  onScroll(): void {
    if (this.isOpen) this.positionWindowUnderButton();
  }

  private positionWindowUnderButton(): void {
    const btnEl = this.btnRef?.nativeElement;
    if (!btnEl) return;

    const rect = btnEl.getBoundingClientRect();
    const scrollX = window.scrollX || document.documentElement.scrollLeft || 0;
    const scrollY = window.scrollY || document.documentElement.scrollTop || 0;

    let left = rect.left + scrollX + this.offsetX;
    let top = rect.bottom + scrollY + this.offsetY;

    const vw = document.documentElement.clientWidth;
    const vh = document.documentElement.clientHeight;

    const maxLeft = scrollX + vw - this.width - 8;
    const maxTop = scrollY + vh - this.height - 8;

    left = Math.min(Math.max(left, scrollX + 8), maxLeft);
    top = Math.min(Math.max(top, scrollY + 8), maxTop);

    this.windowLeft = left;
    this.windowTop = top;
  }

  isSelectedValue(val: string): boolean {
    return this._value.some((x) => x.value === val);
  }

  toggleItem(opt: PlotOption): void {
    if (this.disabled || opt.disabled) return;

    const next = [...this._value];
    const idx = next.findIndex((x) => x.value === opt.value);

    if (idx >= 0) {
      if (
        this.minSelectableItems > 0 &&
        next.length <= this.minSelectableItems
      ) {
        this.notifyBoundsReached('min', opt);
        return;
      }
      next.splice(idx, 1);
    } else {
      if (this.maxSelectableItems == 1 && next.length == 1) {
        this._value = [opt];
        this.onChange([...this._value]);
        this.valueChange.emit([...this._value]);

        this.itemClick?.();
        return;
      }

      if (
        this.maxSelectableItems > 0 &&
        next.length >= this.maxSelectableItems
      ) {
        this.notifyBoundsReached('max', opt);
        return;
      }
      next.push({ value: opt.value, text: opt.text });
    }

    this._value = next;

    this.onChange([...this._value]);
    this.valueChange.emit([...this._value]);

    this.itemClick?.();

    if (this.closeOnSelect) this.close();
  }

  private notifyBoundsReached(
    type: 'min' | 'max',
    attempted: PlotOption,
  ): void {
    const limit =
      type === 'max' ? this.maxSelectableItems : this.minSelectableItems;
    const message =
      type === 'max'
        ? `Maximum ${limit} plots can be selected.`
        : `Minimum ${limit} plot should remain selected.`;

    const evt: SelectionBoundEvent = {
      type,
      message,
      limit,
      current: [...this._value],
      attempted,
    };

    this.boundsReached?.(evt);
  }

  trackByValue = (_: number, item: PlotOption) => item.value;

  @HostListener('document:mousedown', ['$event'])
  onDocMouseDown(evt: MouseEvent): void {
    if (!this.isOpen || !this.closeOnOutsideClick) return;

    const target = evt.target as HTMLElement | null;
    if (!target) return;

    const btnEl = this.btnRef?.nativeElement;
    if (btnEl && btnEl.contains(target)) return;

    const kendoWindowEl = target.closest('.k-window');
    if (kendoWindowEl) return;

    this.close();
  }

  toggleActiveClick() {
    this.filterInactiveClick(this.filterActive);
    // this.close(); // Suggested by Ashish (keep the window open after toggle)
  }
}
