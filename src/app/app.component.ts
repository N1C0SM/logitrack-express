import { Component } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  archiveOutline,
  checkmarkCircleOutline,
  closeCircleOutline,
} from 'ionicons/icons';

type RegisteredIconName =
  | 'checkmark-circle-outline'
  | 'close-circle-outline'
  | 'archive-outline';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet],
})
export class AppComponent {
  constructor() {
    // Registro local de SVG: evita dependencia de CDN y warnings de renderizado.
    addIcons({
      'checkmark-circle-outline': checkmarkCircleOutline,
      'close-circle-outline': closeCircleOutline,
      'archive-outline': archiveOutline,
    } satisfies Record<RegisteredIconName, string>);
  }
}
