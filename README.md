# 🧮 Calculadora BTU - Multiplataforma (Web, iOS, Android)

Aplicación moderna multiplataforma para calcular los BTU necesarios para climatizar espacios, desarrollada con Expo, React Native, NativeWind (Tailwind CSS) y TypeScript.

## ✨ Características

- 📱 **Multiplataforma**: Una sola codebase para Web, iOS y Android
- 🎨 **Diseño Moderno**: UI/UX moderna con NativeWind (Tailwind CSS para React Native)
- ✅ **Validación Robusta**: React Hook Form + Zod para validación type-safe
- 🎭 **Animaciones Fluidas**: React Native Reanimated
- 🧭 **Navegación File-based**: Expo Router
- 📦 **TypeScript**: Type-safety completo
- 🚀 **OTA Updates**: Actualizaciones over-the-air con EAS

## 🛠️ Stack Tecnológico

- **Framework**: Expo SDK 54 + React Native
- **Lenguaje**: TypeScript
- **Navegación**: Expo Router (file-based routing)
- **Estilos**: NativeWind 4 (Tailwind CSS para React Native)
- **Formularios**: React Hook Form
- **Validación**: Zod
- **Animaciones**: React Native Reanimated
- **Builds**: EAS (Expo Application Services)

## 📋 Pre-requisitos

- Node.js 18+
- npm o yarn
- Expo Go app (para testing en dispositivo móvil)
- Cuenta de Expo (para builds con EAS)

## 🚀 Instalación

### 1. Clonar e instalar dependencias

```bash
git clone <tu-repositorio>
cd CalculadoraBTU-Expo
npm install
```

### 2. Iniciar el servidor de desarrollo

```bash
npm start
```

Esto abrirá Expo Dev Tools en tu navegador. Desde aquí puedes:

- Presionar `w` para abrir en navegador web
- Escanear el QR code con Expo Go (iOS/Android) para ver en tu dispositivo
- Presionar `i` para abrir en simulador iOS (solo macOS)
- Presionar `a` para abrir en emulador Android

## 📱 Scripts Disponibles

```bash
# Iniciar servidor de desarrollo
npm start

# Iniciar en web
npm run web

# Iniciar en Android
npm run android

# Iniciar en iOS (requiere macOS)
npm run ios
```

## 🏗️ Builds con EAS (Expo Application Services)

### Configuración Inicial de EAS

1. **Instalar EAS CLI globalmente**:
```bash
npm install -g eas-cli
```

2. **Login en tu cuenta de Expo**:
```bash
eas login
```

3. **Configurar el proyecto**:
```bash
eas build:configure
```

### Crear Builds

#### Build de Preview (Desarrollo/Testing)

**Android APK**:
```bash
eas build --profile preview --platform android
```

**iOS Simulator** (solo macOS):
```bash
eas build --profile preview --platform ios
```

**Ambas plataformas**:
```bash
eas build --profile preview --platform all
```

#### Build de Producción

**Android**:
```bash
eas build --profile production --platform android
```

**iOS**:
```bash
eas build --profile production --platform ios
```

**Ambas plataformas**:
```bash
eas build --profile production --platform all
```

### 📲 Compartir Builds (Preview en Dispositivos)

Una vez completado el build, EAS te dará un **link de descarga** que puedes compartir con testers. Ellos podrán:

1. Abrir el link en su dispositivo móvil
2. Descargar e instalar la app directamente
3. No necesitan Expo Go ni herramientas de desarrollo

**Ejemplo de link**:
```
https://expo.dev/artifacts/eas/[build-id].apk
```

### 🔄 Updates Over-The-Air (OTA)

Para publicar actualizaciones sin requerir nuevo build:

```bash
# Publicar update al canal preview
eas update --channel preview --message "Descripción del cambio"

# Publicar update al canal production
eas update --channel production --message "Versión 1.0.1"
```

Los usuarios recibirán la actualización automáticamente al abrir la app.

## 📁 Estructura del Proyecto

```
CalculadoraBTU-Expo/
├── app/                      # Rutas de Expo Router
│   ├── _layout.tsx          # Layout principal
│   ├── index.tsx            # Pantalla de bienvenida
│   └── calculator.tsx       # Pantalla del calculador
├── assets/                   # Imágenes e iconos
│   ├── images/
│   │   └── fondoClima.png
│   ├── CalculadoraBTU.png
│   ├── icon.png
│   ├── splash-icon.png
│   └── favicon.png
├── components/               # Componentes reutilizables
├── app.json                  # Configuración de Expo
├── eas.json                  # Configuración de EAS
├── babel.config.js           # Configuración de Babel
├── tailwind.config.js        # Configuración de Tailwind
├── global.css                # Estilos globales de Tailwind
├── tsconfig.json             # Configuración de TypeScript
└── package.json              # Dependencias del proyecto
```

## 🧮 Cómo Funciona el Cálculo BTU

La aplicación calcula los BTU necesarios usando la siguiente fórmula:

```
Volumen = Largo × Ancho × Alto
Diferencia de Temperatura = |Temperatura Deseada - Temperatura Exterior|
BTU = Volumen × Diferencia de Temperatura × 0.04
```

**Ejemplo**:
- Espacio: 5m × 4m × 2.8m = 56m³
- Temperatura deseada: 22°C
- Temperatura exterior: 35°C
- Diferencia: 13°C
- BTU = 56 × 13 × 0.04 = **29.12 kBTU**

## 🎯 Flujo de Usuario

1. **Pantalla de Bienvenida**: Presentación con features y CTA "Empezar"
2. **Calculador BTU**:
   - Ingresar dimensiones (largo, ancho, alto)
   - Ingresar temperaturas (deseada y exterior)
   - Validación en tiempo real
   - Cálculo instantáneo
   - Visualización del resultado

## 🔧 Configuración de Desarrollo

### Actualizar Dependencias

```bash
npm update
```

### Limpiar Cache

```bash
npx expo start --clear
```

### Verificar Issues

```bash
npx expo-doctor
```

## 📦 Dependencias Principales

```json
{
  "expo": "~54.0.20",
  "expo-router": "^6.0.13",
  "react": "19.1.0",
  "react-native": "0.81.5",
  "nativewind": "^4.2.1",
  "tailwindcss": "^3.4.18",
  "react-hook-form": "^7.65.0",
  "zod": "^3.25.76",
  "react-native-reanimated": "^4.1.3"
}
```

## 🌐 Deploy Web

Para deploy de la versión web, puedes usar servicios como:

### Vercel

```bash
npm install -g vercel
npx expo export:web
vercel --cwd web-build
```

### Netlify

```bash
npx expo export:web
# Subir carpeta web-build a Netlify
```

## 🎨 Personalización

### Colores del Theme

Edita `tailwind.config.js`:

```javascript
theme: {
  extend: {
    colors: {
      primary: {
        DEFAULT: '#007bff',  // Color principal
        dark: '#0056b3',      // Variante oscura
      },
    },
  },
}
```

### Información de la App

Edita `app.json`:

```json
{
  "expo": {
    "name": "Tu App",
    "slug": "tu-app",
    "version": "1.0.0",
    ...
  }
}
```

## 🐛 Troubleshooting

### Error: Metro bundler no inicia

```bash
npx expo start --clear
```

### Error: Cannot find module 'nativewind'

```bash
npm install
npx expo start --clear
```

### Error en builds de EAS

1. Verifica `eas.json` esté correctamente configurado
2. Asegúrate de estar logueado: `eas login`
3. Verifica que los bundle identifiers sean únicos

## 👨‍💻 Desarrollador

**Mario Moreno**
Full Stack Developer

## 📄 Licencia

Este proyecto es privado y de uso personal.

## 🔗 Links Útiles

- [Documentación de Expo](https://docs.expo.dev/)
- [Expo Router](https://docs.expo.dev/router/introduction/)
- [NativeWind](https://www.nativewind.dev/)
- [EAS Build](https://docs.expo.dev/build/introduction/)
- [React Hook Form](https://react-hook-form.com/)
- [Zod](https://zod.dev/)

## 🚀 Próximas Mejoras

- [ ] Historial de cálculos
- [ ] Compartir resultados
- [ ] Modo oscuro
- [ ] Soporte multi-idioma (i18n)
- [ ] Exportar resultados a PDF
- [ ] Gráficos de comparación

---

**¿Necesitas ayuda?** Contacta a Mario Moreno - Full Stack Developer
