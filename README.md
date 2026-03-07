# Photo Gallery (Ionic + Angular + Capacitor)

Archivo digital con el proyecto **Ionic** con galería de fotos utilizando la **cámara** del emulador/dispositivo, con persistencia local y ejecución tanto en **browser** como en **Android/iOS** vía **Capacitor**.

## Requisitos

- Node.js + npm
- Ionic CLI
- Android Studio (para Android) y/o Xcode (para iOS)
- Un emulador Android (AVD) o un dispositivo físico con depuración USB

> Nota: este repo ya contiene la carpeta `android/` (plataforma agregada). Para iOS, se agrega cuando se necesite.

## 1) Configuración del proyecto Ionic

Este proyecto está creado con:

- **Ionic Framework** (`@ionic/angular`)
- **Angular** (ver versiones en `package.json`)
- **Capacitor** (core + plataforma Android)
- Instalación y scripts con **npm**

Estructura relevante:

- `src/`: código fuente Angular/Ionic
- `src/app/services/photo.service.ts`: servicio de fotos
- `capacitor.config.ts`: configuración de Capacitor
- `android/`: proyecto nativo Android generado por Capacitor

### Instalación

```bash
cd photoGalleryApp
npm install
```

### Ejecutar en navegador

```bash
npm start
```

Esto levanta Angular dev server (equivalente a `ng serve`).

## 2) Plugins requeridos (definición y configuración)

Los plugins principales usados por la app (ver `package.json`) son:

- `@capacitor/camera`: Captura/selección de imágenes.
- `@capacitor/preferences`: Persistencia simple tipo key/value (JSON) para recordar las fotos.
- `@capacitor/android` + `@capacitor/core` + `@capacitor/cli`: runtime, plataforma y CLI.

### Instalación de plugins (referencia)

Si necesitas reinstalarlos desde cero:

```bash
npm install @capacitor/camera @capacitor/preferences
```

Luego sincroniza con plataformas nativas:

```bash
npx cap sync
```

### Configuración de Capacitor

En `capacitor.config.ts` se define:

- `appId`: id del paquete
- `appName`: nombre de la app
- `webDir`: carpeta del build web (`www`)

## 3) Creación del servicio de fotos

El servicio principal está en `src/app/services/photo.service.ts` y expone:

- `photos: UserPhoto[]`: arreglo con las fotos mostradas en la galería.
- `addNewToGallery()`: abre la cámara (o prompt en browser) y agrega una foto.
- `savePhotos()` y `loadSaved()`: guarda y carga la galería usando `Preferences`.
- `deletePhoto(photo)`: elimina una foto del arreglo y persiste el cambio.

### Contrato de datos

La interfaz `UserPhoto` (en `src/app/models/user-photo.interface`) se usa para tipar el objeto que se guarda en `Preferences`.

Actualmente el servicio almacena `webviewPath` (la URL local para mostrar la imagen en la UI) y persiste el array serializado como JSON bajo la clave:

- `PHOTO_STORAGE_KEY = "photos"`

### Comportamiento en browser vs nativo

El servicio usa `Capacitor.isNativePlatform()` para adaptar la captura:

- **En nativo (Android/iOS)**: usa `CameraSource.Camera`.
- **En browser**: intenta abrir cámara; si el navegador lo bloquea o no hay permisos, hace fallback a `CameraSource.Prompt`.

## 4) Migración de la app Ionic a Android o iOS (Capacitor)

### Android

1. Construir la app web:

```bash
npm run build
```

2. Sincronizar los assets a Android:

```bash
npx cap sync android
```

3. Abrir el proyecto nativo:

```bash
npx cap open android
```

Desde Android Studio puedes ejecutar en un emulador (AVD) o dispositivo.

```

## 5) Pruebas en browser y emulador

### Pruebas en browser

- Ejecuta `ionic serve`
- Para capturar una foto:
	- Si el browser soporta cámara y hay permisos, se abrirá la cámara.
	- Si no, se abrirá un prompt para seleccionar/usar cámara según el navegador.

### Pruebas en Android emulador

- Ejecuta la app desde Android Studio.
- Abre la pantalla de galería.
- Presiona el botón para “Agregar foto”.
- Se abrirá la app de cámara del emulador.
- Toma una foto y confirma.
- Verifica:
	- La foto aparece en la galería.
	- Al reiniciar la app, la lista se mantiene
	- Al eliminar una foto, desaparece y se mantiene el cambio.
