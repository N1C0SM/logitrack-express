/**
 * Capa de dominio de LogiTrack Express.
 * Modelo tipado en estricto: no se usan `any` ni aserciones de conveniencia.
 */

/** UUID con la forma acordada por el sistema (8-4-4-4-12). */
export type Uuid = `${string}-${string}-${string}-${string}-${string}`;

/** Formato operativo del código de seguimiento. */
export type TrackingCode = `LTK-${string}-ES`;

/** Color CSS escrito siempre en hexadecimal. */
export type HexColor = `#${string}`;

export type PackagePriority = 'CRITICAL' | 'STANDARD' | 'LOW';

export type PackageStatus = 'IN_TRANSIT' | 'INSPECTED' | 'REJECTED';

export type PriorityFilter = PackagePriority | 'ALL';

export interface WarehousePackage {
  id: Uuid;
  trackingCode: TrackingCode;
  destinationHub: string;
  weightKg: number;
  priority: PackagePriority;
  status: PackageStatus;
  timestamp: Date;
}

/** Contrato del evento que el componente hijo emite hacia la vista contenedora. */
export interface StatusChangeEvent {
  id: Uuid;
  newStatus: PackageStatus;
}

/** Type guard: estrecha un valor externo (ionChange) a PriorityFilter. */
export function isPriorityFilter(value: unknown): value is PriorityFilter {
  return (
    value === 'ALL' ||
    value === 'CRITICAL' ||
    value === 'STANDARD' ||
    value === 'LOW'
  );
}
