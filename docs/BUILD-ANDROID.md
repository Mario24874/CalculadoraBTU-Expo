# Compilar el APK (en el VPS, sin EAS)

Probado el 27-nov-2026: `BUILD SUCCESSFUL` en ~16 min la primera vez y ~3 min la recompilación; APK release arm64 de 22,8 MB.

## Requisitos (ya en el VPS)
JDK 17 (`/usr/lib/jvm/java-17-openjdk-amd64`), Android SDK en `/opt/android-sdk` (platforms 34 y 36, build-tools 34–36.1, licencias aceptadas; Gradle descarga el NDK 27.1.12297006 y CMake solo), Node 22, 2 CPU / ~5 GB libres. No hay `yarn` global: se usa `npx --yes yarn@1.22.22 …`.

## Pasos
```bash
cd /root/calculadora-btu
npx --yes yarn@1.22.22 install --frozen-lockfile           # si algo falla raro: rm -rf node_modules y repetir
export ANDROID_HOME=/opt/android-sdk JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64
CI=1 npx expo prebuild --platform android --no-install --clean   # genera android/ (ignorado por git)
git checkout package.json                                  # prebuild reescribe los scripts "android"/"ios"
```
Ajustes en `android/gradle.properties` (se pierden con `--clean`, repetirlos): `org.gradle.jvmargs=-Xmx2560m -XX:MaxMetaspaceSize=768m`, `org.gradle.parallel=false`, `reactNativeArchitectures=arm64-v8a`, `kotlin.daemon.jvmargs=-Xmx1536m`, `org.gradle.workers.max=2`, `android.enableMinifyInReleaseBuilds=true`, `android.enableShrinkResourcesInReleaseBuilds=true`; y `android/local.properties` con `sdk.dir=/opt/android-sdk`.
```bash
cd android && NODE_ENV=production ./gradlew assembleRelease --no-daemon -PreactNativeArchitectures=arm64-v8a
# → android/app/build/outputs/apk/release/app-release.apk
/opt/android-sdk/build-tools/36.0.0/aapt dump badging <apk> | grep -E "package|uses-permission"
/opt/android-sdk/build-tools/36.0.0/apksigner verify <apk>   # exit 0 = firma válida
```

## Notas
- **Firma:** la plantilla firma el release con `debug.keystore` (certificado «Android Debug», SHA-256 `fac61745…`). Sirve para instalar a mano; NO para Play Store. Es otra llave que la de la versión anterior (EAS): hay que **desinstalar la vieja** antes de instalar (mismo paquete `com.mariomoreno.calculadorabtu`).
- **Permisos:** `app.json → android.blockedPermissions` quita SYSTEM_ALERT_WINDOW y READ/WRITE_EXTERNAL_STORAGE (la plantilla los añade; una calculadora no los necesita). Quedan INTERNET y VIBRATE.
- **Telegram:** los bots no suben archivos de más de 50 MB; por eso solo arm64 + R8.
- **`prebuild` falló** con «Cannot find module 'universalify' / 'jsonfile'» tras instalaciones incrementales de paquetes: la causa era un `node_modules` dañado; se arregló con borrar `node_modules` y `yarn install --frozen-lockfile` (no añadiendo módulos sueltos).
- Aviso inofensivo: «Install expo-system-ui to enable userInterfaceStyle» (la app no tiene tema oscuro propio).
- Imágenes de marca: `node scripts/make-assets.mjs` (Chromium) desde `assets/src/logo.svg`.
- La verificación en un teléfono real NO se puede hacer desde el VPS (no hay emulador): la hace Mario.
