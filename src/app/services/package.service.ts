import { Injectable, computed, signal } from '@angular/core';
import { Observable, Subject, delay, map, of } from 'rxjs';

import {
  PackageStatus,
  WarehousePackage,
} from '../models/package.model';

const INITIAL_PACKAGES: readonly WarehousePackage[] = Object.freeze([
  {
    id: '9f2c1a54-2d6e-4a1b-9c30-7e5f0b8d1a11',
    trackingCode: 'LTK-4821-ES',
    destinationHub: 'Madrid · Centro Norte',
    weightKg: 12.4,
    priority: 'CRITICAL',
    status: 'IN_TRANSIT',
    timestamp: new Date('2026-11-30T08:12:00Z'),
  },
  {
    id: '1b7d3e90-5a4c-4f82-b6e1-2c9a7d4f0b22',
    trackingCode: 'LTK-7735-ES',
    destinationHub: 'Barcelona · Zona Franca',
    weightKg: 3.8,
    priority: 'STANDARD',
    status: 'INSPECTED',
    timestamp: new Date('2026-11-30T08:19:00Z'),
  },
  {
    id: 'c04e6a21-9b13-4d57-8a2f-6d1b0c3e5f33',
    trackingCode: 'LTK-1190-ES',
    destinationHub: 'Valencia · Puerto',
    weightKg: 27.6,
    priority: 'LOW',
    status: 'REJECTED',
    timestamp: new Date('2026-11-30T08:24:00Z'),
  },
  {
    id: 'd5a8f7c3-0e62-49b1-a7d4-8f2c1b6e0a44',
    trackingCode: 'LTK-9042-ES',
    destinationHub: 'Sevilla · Bellavista',
    weightKg: 8.1,
    priority: 'CRITICAL',
    status: 'IN_TRANSIT',
    timestamp: new Date('2026-11-30T08:31:00Z'),
  },
  {
    id: 'e6b9a8d4-1f73-4ac2-b8e5-9a3d2c7f1b55',
    trackingCode: 'LTK-3356-ES',
    destinationHub: 'Bilbao · Zorroza',
    weightKg: 15.9,
    priority: 'STANDARD',
    status: 'IN_TRANSIT',
    timestamp: new Date('2026-11-30T08:38:00Z'),
  },
]);

/**
 * Servicio de estado (MVVM): la vista nunca muta directamente el array.
 * Signal de solo lectura + actualizaciones inmutables.
 */
@Injectable({ providedIn: 'root' })
export class PackageService {
  private readonly packagesState = signal<readonly WarehousePackage[]>(INITIAL_PACKAGES);

  /** señal pública de solo lectura: nadie puede hacer `.set()` desde fuera. */
  readonly packages = this.packagesState.asReadonly();

  readonly totalsByStatus = computed(() => {
    const items = this.packages();
    return {
      IN_TRANSIT: items.filter((item) => item.status === 'IN_TRANSIT').length,
      INSPECTED: items.filter((item) => item.status === 'INSPECTED').length,
      REJECTED: items.filter((item) => item.status === 'REJECTED').length,
    } satisfies Record<PackageStatus, number>;
  });

  /** Disparador interno para refrescar búsquedas tras un cambio de estado. */
  private readonly refreshSource = new Subject<void>();
  readonly refresh$ = this.refreshSource.asObservable();

  updateStatus(id: string, newStatus: PackageStatus): boolean {
    let changed = false;
    this.packagesState.update((current) =>
      current.map((item) => {
        if (item.id !== id || item.status === newStatus) {
          return item;
        }
        changed = true;
        return { ...item, status: newStatus, timestamp: new Date() };
      }),
    );
    if (changed) {
      this.refreshSource.next();
    }
    return changed;
  }

  /**
   * Búsqueda "asíncrona" mockeada. `defer` garantiza que se lea el estado
   * vigente en cada suscripción (importante con switchMap).
   */
  search$(term: string): Observable<readonly WarehousePackage[]> {
    const normalized = term.trim().toLocaleLowerCase('es');
    return of(this.packages()).pipe(
      delay(120),
      map((items) =>
        normalized.length === 0
          ? items
          : items.filter((item) =>
              item.trackingCode.toLocaleLowerCase('es').includes(normalized),
            ),
      ),
    );
  }
}
