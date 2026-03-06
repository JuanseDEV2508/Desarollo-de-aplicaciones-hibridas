import { Injectable } from '@angular/core';
import {
  Camera,
  CameraResultType,
  CameraSource,
  Photo,
} from '@capacitor/camera';
import { Preferences } from '@capacitor/preferences';
import { Capacitor } from '@capacitor/core';

import { UserPhoto } from '../models/user-photo.interface';

const PHOTO_STORAGE_KEY = 'photos';

@Injectable({
  providedIn: 'root',
})
export class PhotoService {
  photos: UserPhoto[] = [];

  async addNewToGallery(): Promise<void> {
    const capturedPhoto = await this.capturePhoto();
    if (!capturedPhoto) return;

    this.photos = [{ webviewPath: capturedPhoto.webPath }, ...this.photos];
    await this.savePhotos();
  }

  async savePhotos(): Promise<void> {
    await Preferences.set({
      key: PHOTO_STORAGE_KEY,
      value: JSON.stringify(this.photos),
    });
  }

  async loadSaved(): Promise<void> {
    const { value } = await Preferences.get({ key: PHOTO_STORAGE_KEY });
    if (!value) {
      this.photos = [];
      return;
    }

    try {
      const parsed = JSON.parse(value) as UserPhoto[];
      this.photos = Array.isArray(parsed) ? parsed : [];
    } catch {
      this.photos = [];
    }
  }

  async deletePhoto(photo: UserPhoto): Promise<void> {
    this.photos = this.photos.filter(p => p !== photo);
    await this.savePhotos();
  }

  private async capturePhoto(): Promise<Photo | null> {
    // Native (Android/iOS): MUST be CameraSource.Camera.
    // Browser (ionic serve): CameraSource.Camera can throw; fall back to Prompt.
    const cameraOptions = {
      quality: 90,
      allowEditing: false,
      resultType: CameraResultType.Uri,
    } as const;

    const isNativePlatform = Capacitor.isNativePlatform();
    if (isNativePlatform) {
      return Camera.getPhoto({
        ...cameraOptions,
        source: CameraSource.Camera,
      });
    }

    try {
      return await Camera.getPhoto({
        ...cameraOptions,
        source: CameraSource.Camera,
      });
    } catch {
      // Browser-friendly fallback.
      return Camera.getPhoto({
        ...cameraOptions,
        source: CameraSource.Prompt,
      });
    }
  }
}
