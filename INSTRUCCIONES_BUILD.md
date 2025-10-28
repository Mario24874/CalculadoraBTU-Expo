# 🚀 Guía de Builds - Calculadora BTU

## ⚠️ IMPORTANTE: Solución al Problema de Yarn en EAS

EAS tiene un bug donde intenta usar Yarn aunque el proyecto use npm. Hemos implementado una solución con `prebuildCommand` customizado.

---

## 📱 BUILDS MÓVILES (EAS)

### Pre-requisitos

```bash
# 1. Instalar EAS CLI
npm install -g eas-cli

# 2. Login en Expo
eas login

# 3. Verificar archivos necesarios
ls -la | grep -E "package-lock.json|.npmrc"
# Debe mostrar package-lock.json y .npmrc
# NO debe haber yarn.lock
```

### Crear Build de Android

```bash
# Build de preview (recomendado para testing)
eas build --profile preview --platform android --clear-cache

# Si falla, intenta con:
eas build --profile preview --platform android --clear-cache --no-wait
```

### Crear Build de iOS

```bash
# iOS requiere cuenta de Apple Developer
eas build --profile preview --platform ios --clear-cache
```

### Crear Ambas Plataformas

```bash
eas build --profile preview --platform all --clear-cache
```

---

## 🌐 BUILD WEB (Netlify/Vercel)

### Opción 1: Netlify (Configurado con netlify.toml)

El archivo `netlify.toml` ya está configurado. Solo necesitas:

1. **Conectar el repositorio a Netlify**
2. **Netlify detectará automáticamente** la configuración
3. **No cambies nada** en el dashboard de Netlify

El build usará:
- Build command: `npm install --legacy-peer-deps && npx expo export:web`
- Publish directory: `dist`

### Opción 2: Vercel

```bash
# 1. Instalar Vercel CLI
npm i -g vercel

# 2. Build local
npm run build:web

# 3. Deploy
vercel --prod
```

Configuración para Vercel:
- Build Command: `npm run build:web`
- Output Directory: `dist`
- Install Command: `npm install --legacy-peer-deps`

### Opción 3: Build Local para Web

```bash
# Generar build web
npm run build:web

# Preview local
npm run preview:web
# Abre http://localhost:3000
```

---

## 🐛 TROUBLESHOOTING

### Error: "yarn expo prebuild" en EAS

**Solución**: Asegúrate de que:
1. ✅ `package-lock.json` existe
2. ✅ `.npmrc` existe con `legacy-peer-deps=true`
3. ❌ `yarn.lock` NO existe
4. ✅ Usas flag `--clear-cache`

Si persiste:
```bash
# Elimina cualquier yarn.lock
rm -f yarn.lock

# Commit y push
git add .
git commit -m "Remove yarn.lock"
git push

# Intenta de nuevo
eas build --profile preview --platform android --clear-cache
```

### Error: "craco config not found" en Netlify

**Causa**: Estás intentando construir el proyecto React VIEJO en lugar del proyecto Expo.

**Solución**:
1. Ve a Netlify Dashboard
2. Site Settings → Build & Deploy → Build Settings
3. Asegúrate de que esté apuntando al repositorio **CalculadoraBTU-Expo**
4. Si está apuntando al repo viejo, crea un nuevo site en Netlify

### Error: Dependencias no se instalan

```bash
# Limpia todo y reinstala
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps
```

### Build web falla

```bash
# Asegúrate de tener react-native-web
npm install react-native-web --legacy-peer-deps

# Intenta de nuevo
npm run build:web
```

---

## 📦 COMPARTIR BUILDS

### Android APK

Después del build exitoso, EAS te dará un link:
```
https://expo.dev/accounts/[tu-usuario]/projects/calculadora-btu/builds/[build-id]
```

Puedes compartir este link y las personas pueden:
1. Abrir en su móvil Android
2. Descargar el APK
3. Instalar directamente (sin Google Play)

### iOS (TestFlight)

Para iOS necesitas:
1. Cuenta de Apple Developer ($99/año)
2. Configurar TestFlight
3. Invitar testers por email

---

## 🔄 UPDATES OTA (Over-The-Air)

Para actualizar la app SIN hacer nuevo build:

```bash
# Update al canal preview
eas update --channel preview --message "Descripción del cambio"

# Update al canal production
eas update --channel production --message "Versión 1.0.1"
```

Los usuarios recibirán la actualización automáticamente al abrir la app.

**Limitación**: Solo funciona para cambios de JavaScript. Cambios nativos requieren nuevo build.

---

## ✅ CHECKLIST ANTES DE BUILD

- [ ] `package-lock.json` existe
- [ ] `yarn.lock` NO existe
- [ ] `.npmrc` contiene `legacy-peer-deps=true`
- [ ] Hiciste commit de todos los cambios
- [ ] Estás usando flag `--clear-cache`
- [ ] Tienes cuenta de Expo activa (`eas whoami`)

---

## 🎯 COMANDOS RÁPIDOS

```bash
# Ver status de builds
eas build:list

# Ver detalles de un build
eas build:view [build-id]

# Cancelar build en progreso
eas build:cancel

# Ver tus credenciales
eas credentials

# Ver tus proyectos
eas project:info
```

---

## 🆘 AYUDA ADICIONAL

Si nada funciona, contacta con:
- **GitHub Issues**: https://github.com/expo/eas-cli/issues
- **Expo Discord**: https://chat.expo.dev
- **Documentación**: https://docs.expo.dev/build/introduction/

---

**Desarrollado por Mario Moreno - Full Stack Developer**
