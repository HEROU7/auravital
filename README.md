# AuraVital

**Tu bienestar diario, en calma y sin ruido — 100% local y privado en tu dispositivo.**

AuraVital es una aplicación móvil multiplataforma (iOS, Android y Web) construida con **Expo, React Native y TypeScript** para organizar suplementos, medicación, inventario de botiquín, hábitos diarios, biomarcadores y planificación de viajes con privacidad absoluta: sin cuentas, sin servidores externos y sin telemetría.

---

## Características principales

- **Privacidad 100% Local:** Cero APIs externas, cero cuentas en la nube y cero seguimiento. Todos los datos permanecen en el dispositivo con soporte para bloqueo biométrico (Face ID / Huella) y respaldos cifrados.
- **Diseño Liquid Glass Dual:**
  - **Modo Claro** orgánico de bienestar.
  - **3 estilos de Modo Oscuro elegibles:** *Medianoche Pizarra & Menta* (predeterminado), *Obsidiana Apple OLED* y *Grafito Titanium & Arena*, con contraste accesible WCAG AA/AAA.
- **Rutina diaria e inventario inteligente:**
  - Seguimiento de suplementos diarios, ciclos 5/2 y tomas según necesidad (con límite seguro en 24h).
  - Temporizador de **ventana de espera** (ej. evitar cafeína y lácteos tras el hierro).
  - Control de stock, alertas de reposición, fechas de vencimiento y costo por dosis.
- **Hábitos y analítica personal:**
  - Hidratación, checks diarios, temporizador integrado, pulso diario de energía/ánimo, mapa de calor de cumplimiento, biomarcadores y exportación de **Reporte PDF Médico**.
- **Modo Viaje:** Cálculo automático de cápsulas/dosis exactas a empacar y lista de reposición.
- **Multilingüe nativo (6 idiomas):** Español (`es`), English (`en`), Français (`fr`), Italiano (`it`), Português (`pt`) y Deutsch (`de`).

---

## Stack tecnológico

- **Framework:** Expo SDK 58 · React Native 0.88 · React 19.3 · TypeScript 6
- **UI Nativa:** `StyleSheet` con tokens de diseño centralizados, `expo-linear-gradient`, `expo-blur`, `lucide-react-native`, `react-native-svg`, `react-native-safe-area-context`
- **Almacenamiento y capacidades locales:** `@react-native-async-storage/async-storage`, `expo-sqlite`, `expo-crypto`, `expo-local-authentication`, `expo-haptics`, `expo-image-picker`, `expo-print`, `expo-sharing`, `expo-notifications`, `expo-calendar`, `expo-camera`
- **Arquitectura de evolución:** Ver [PLAN_MAESTRO_V2.md](./PLAN_MAESTRO_V2.md) para el plan técnico completo de AuraVital v2.0.

---

## Estructura del proyecto

```text
auravital/
├── App.tsx                  # Punto de entrada, providers y shell de navegación
├── app.json                 # Configuración Expo (iOS, Android, Web, plugins)
├── eas.json                 # Perfiles de compilación EAS Build
├── PLAN_MAESTRO_V2.md       # Especificación técnica y hoja de ruta v2.0
├── assets/                  # Íconos, splash e imágenes locales
└── src/
    ├── components/          # LiquidGlass, DoseIcons, FloatingNavBar, etc.
    ├── context/             # Estado global local (AppContext)
    ├── data/                # Datos iniciales y catálogo local
    ├── i18n/                # Traducciones completas en 6 idiomas
    ├── screens/             # Hoy, Botiquín, Progreso, Ajustes, Detalle, Viaje, etc.
    ├── services/            # Servicios locales (cifrado, notificaciones, calendario, interacciones)
    ├── storage/             # Persistencia local (SQLite nativo + fallback Web)
    ├── theme/               # Tokens y ThemeContext (Claro + 3 Modos Oscuros)
    ├── types/               # Modelos TypeScript
    └── utils/               # Utilidades de responsividad
```

---

## Primeros pasos

### Requisitos
- Node.js 18+ y npm
- Expo CLI (`npx expo`)

### Instalación y ejecución

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo Expo
npx expo start

# Abrir en Web
npm run web

# Verificar tipos TypeScript
npx tsc --noEmit

# Exportar build Web estático
npx expo export --platform web
```

---

## Aviso médico

AuraVital es una herramienta de organización personal y no sustituye el diagnóstico, tratamiento ni consejo de un profesional de la salud.

## Licencia

Distribuido bajo licencia MIT. Consulta el archivo [LICENSE](./LICENSE) para más información.
