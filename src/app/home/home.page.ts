import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  IonButtons,
  IonChip,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonItemOption,
  IonItemOptions,
  IonItemSliding,
  IonLabel,
  IonList,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { combineLatest, debounceTime, distinctUntilChanged, startWith, switchMap } from 'rxjs';

import { PackageStatusActionsComponent } from '../components/package-status-actions/package-status-actions.component';
import {
  PackagePriority,
  PackageStatus,
  PriorityFilter,
  StatusChangeEvent,
  WarehousePackage,
} from '../models/package.model';
import { PackageService } from '../services/package.service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [
    ReactiveFormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButtons,
    IonChip,
    IonIcon,
    IonItem,
    IonItemOption,
    IonItemOptions,
    IonItemSliding,
    IonLabel,
    IonList,
    IonSearchbar,
    IonSelect,
    IonSelectOption,
    PackageStatusActionsComponent,
  ],
})
export class HomePage {
  private readonly packageService = inject(PackageService);
  private readonly destroyRef = inject(DestroyRef);

  /** FormControl tipado (nonNullable): nunca aparece un `null` inesperado. */
  readonly searchControl = new FormControl<string>('', { nonNullable: true });

  readonly priorityFilter = signal<PriorityFilter>('ALL');

  /**
   * Pipeline RxJS auditado (Tarea 5): debounce -> distinct -> switchMap -> limpieza
   * automática con takeUntilDestroyed -> puente a Signals con toSignal.
   */
  readonly searchResults = toSignal(
    combineLatest([
      this.searchControl.valueChanges.pipe(
        startWith(''),
        debounceTime(250),
        distinctUntilChanged(),
      ),
      this.packageService.refresh$.pipe(startWith(null)),
    ]).pipe(
      switchMap(([term]) => this.packageService.search$(term)),
      takeUntilDestroyed(this.destroyRef),
    ),
    { initialValue: this.packageService.packages() as readonly WarehousePackage[] },
  );

  /** Estado derivado 100% reactivo: se recalcula solo cuando cambian sus señales. */
  readonly visiblePackages = computed<readonly WarehousePackage[]>(() => {
    const priority = this.priorityFilter();
    const items = this.searchResults();
    return priority === 'ALL'
      ? items
      : items.filter((item) => item.priority === priority);
  });

  readonly totalsByStatus = computed(() => this.packageService.totalsByStatus());

  onPriorityChange(event: CustomEvent<{ value?: unknown }>): void {
    const value = event.detail.value;
    if (value === 'ALL' || value === 'CRITICAL' || value === 'STANDARD' || value === 'LOW') {
      this.priorityFilter.set(value);
    }
  }

  onStatusChange(event: StatusChangeEvent): void {
    this.packageService.updateStatus(event.id, event.newStatus);
  }

  statusLabel(status: PackageStatus): string {
    const labels: Record<PackageStatus, string> = {
      IN_TRANSIT: 'En tránsito',
      INSPECTED: 'Inspeccionado',
      REJECTED: 'Rechazado',
    };
    return labels[status];
  }

  priorityLabel(priority: PackagePriority): string {
    const labels: Record<PackagePriority, string> = {
      CRITICAL: 'Crítica',
      STANDARD: 'Estándar',
      LOW: 'Baja',
    };
    return labels[priority];
  }

  priorityColor(priority: PackagePriority): string {
    const colors: Record<PackagePriority, string> = {
      CRITICAL: '#fca5a5',
      STANDARD: '#fbbf24',
      LOW: '#93c5fd',
    };
    return colors[priority];
  }

  timeLabel(timestamp: Date): string {
    return timestamp.toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}
