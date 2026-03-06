import { Component } from '@angular/core';
import { AlertController, ModalController } from '@ionic/angular';
import {
  animate,
  query,
  stagger,
  style,
  transition,
  trigger,
} from '@angular/animations';

import { PhotoService } from '../services/photo.service';
import { UserPhoto } from '../models/user-photo.interface';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  standalone: false,
  animations: [
    trigger('photoList', [
      transition('* => *', [
        query(
          ':enter',
          [
            style({ opacity: 0, transform: 'scale(0.96)' }),
            stagger(40, [
              animate(
                '180ms ease-out',
                style({ opacity: 1, transform: 'scale(1)' })
              ),
            ]),
          ],
          { optional: true }
        ),
      ]),
    ]),
  ],
})
export class Tab1Page {

  selectedPhoto?: UserPhoto;

  constructor(
    public photoService: PhotoService,
    private readonly alertController: AlertController,
    private readonly modalController: ModalController
  ) {}

  async ionViewWillEnter(): Promise<void> {
    await this.photoService.loadSaved();
  }

  async addPhoto(): Promise<void> {
    await this.photoService.addNewToGallery();
  }

  async confirmDelete(photo: UserPhoto): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Confirm deletion',
      message: 'Are you sure you want to delete this photo?',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
        },
        {
          text: 'Delete',
          role: 'destructive',
          handler: () => {
            void this.photoService.deletePhoto(photo);
          },
        },
      ],
    });

    await alert.present();
  }

  async openFullscreen(photo: UserPhoto): Promise<void> {
    this.selectedPhoto = photo;

    const modal = await this.modalController.create({
      component: FullscreenPhotoModalComponent,
      componentProps: {
        photo,
      },
      cssClass: 'fullscreen-photo-modal',
      showBackdrop: true,
      backdropDismiss: true,
    });

    await modal.present();
  }
}

@Component({
  selector: 'app-fullscreen-photo-modal',
  template: `
    <ion-header class="ion-no-border">
      <ion-toolbar>
        <ion-title>Photo</ion-title>
        <ion-buttons slot="end">
          <ion-button (click)="dismiss()">
            <ion-icon slot="icon-only" name="close"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="fullscreen-content">
      <div class="center">
        <img
          class="fullscreen-img"
          [src]="photo?.webviewPath"
          alt="Selected photo"
        />
      </div>
    </ion-content>
  `,
  styles: [
    `
      .fullscreen-content {
        --background: #0b0b0f;
      }
      .center {
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 12px;
      }
      .fullscreen-img {
        max-width: 100%;
        max-height: 100%;
        border-radius: 14px;
        box-shadow: 0 18px 50px rgba(0, 0, 0, 0.45);
        object-fit: contain;
      }
    `,
  ],
  standalone: false,
})
export class FullscreenPhotoModalComponent {
  photo?: UserPhoto;

  constructor(private readonly modalController: ModalController) {}

  dismiss(): void {
    void this.modalController.dismiss();
  }
}
