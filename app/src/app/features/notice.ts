import { Injectable, inject } from '@angular/core';
import { ToastController } from '@ionic/angular/toast-controller';

/** Um aviso curto no alto da tela, igual em todo o app. */
@Injectable({ providedIn: 'root' })
export class Notice {
  private readonly toasts = inject(ToastController);

  async show(message: string): Promise<void> {
    const toast = await this.toasts.create({ message, duration: 2500, position: 'top' });
    await toast.present();
  }
}
