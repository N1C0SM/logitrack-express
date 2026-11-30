/**
 * Capa de dominio de LogiTrack Express.
 * Modelo tipado en estricto: no se usan `any` ni aserciones sinsentido.
 */

export type PackagePriority = 'CRITICAL' | 'STANDARD' | 'LOW';

export type PackageStatus = 'IN_TRANSIT' | 'INSPECTED' | 'REJECTED';

export type PriorityFilter = PackagePriority | 'ALL';

export interface WarehousePackage {
  id: string;
  trackingCode: string;
  destinationHub: string;
  weightKg: number;
  priority: PackagePriority;
  status: PackageStatus;
  timestamp: Date;
}

/** Contrato del evento que el componente hijo emite hacia la vista contenedora. */
export interface StatusChangeEvent {
  id: string;
  newStatus: PackageStatus;
}
