import { Component, EventEmitter, Input, Output } from '@angular/core';
import { IonButton, IonIcon } from '@ionic/angular';

import {
  StatusChangeEvent,
  WarehousePackage,
} from '../../models/package.model';

/** Componente visual reutilizable: sin servicio inyectado, solo props/eventos. */
@Component({
  selector: 'app-package-status-actions',
  standalone: true,
  imports: [IonButton, IonIcon],
  templateUrl: './package-status-actions.component.html',
  styleUrls: ['./package-status-actions.component.scss'],
})
export class PackageStatusActionsComponent {
  @Input({ required: true }) package!: WarehousePackage;

  @Output() statusChange = new EventEmitter<StatusChangeEvent>();

  protected inspect(): void {
    this.statusChange.emit({ id: this.package.id, newStatus: 'INSPECTED' });
  }

  protected reject(): void {
    this.statusChange.emit({ id: this.package.id, newStatus: 'REJECTED' });
  }
}
