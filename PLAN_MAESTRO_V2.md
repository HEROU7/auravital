# PLAN MAESTRO DE EJECUCIÓN — AuraVital v2.0 (Directiva para Agente de Código)

> **Propósito de este documento:** Especificación técnica y operativa completa para evolucionar **AuraVital** desde su base v1.0 hasta una app comercial de nivel **Apple App Store & Google Play Store (5★)**. Está redactado para ser ejecutado de punta a punta por un agente de código autónomo sin ambigüedades.

---

## 0. REGLAS DE COMPORTAMIENTO OBLIGATORIAS PARA EL AGENTE DE CÓDIGO

Lee y cumple **todas** estas reglas antes de editar una sola línea de código:

1. **Directorio de trabajo único:** Opera exclusivamente dentro de la raíz del proyecto:
   `C:\Users\H E R O\Documents\auravital`
2. **STACK ESTRICTAMENTE NATIVO (EXPO / REACT NATIVE — PROHIBICIONES EXPLÍCITAS):**
   - Este proyecto corre en **Expo + React Native + TypeScript**.
   - **PROHIBIDO** instalar, importar o usar librerías exclusivas de web/DOM como `tailwindcss`, `nativewind` (web CSS hacks), `motion`, `framer-motion`, `gsap`, `lenis` o `lucide-react`.
   - Implementa todo el diseño, layout, efectos visuales y animaciones usando **únicamente** las herramientas nativas del proyecto:
     - `StyleSheet` con tokens centralizados (`src/theme/tokens.ts` + `ThemeContext.tsx`)
     - `expo-blur` (`BlurView`) + `expo-linear-gradient`
     - `expo-haptics`
     - `lucide-react-native` y `react-native-svg` para íconos principales y formas 3D de dosis (se permiten emojis donde aporten calidez visual, como banderas de idiomas, perfiles o rachas)
     - `react-native-safe-area-context`
     - `react-native-reanimated` (animaciones 60–120 fps en UI thread) y `react-native-gesture-handler` (envolver raíz de `App.tsx` en `<GestureHandlerRootView style={{ flex: 1 }}>`)
   - **Persistencia intacta:** mantén intacta toda la lógica existente y la compatibilidad completa con `@react-native-async-storage/async-storage` (`@auravital_local_db_v1`), migrando/sincronizando sin pérdida de datos y manteniéndolo como respaldo/capa web.
3. **ESTÁNDAR VISUAL (PRINCIPIOS DE `motionsites-web-builder` TRADUCIDOS A REACT NATIVE):**
   - Jerarquía editorial limpia, **Bento Grid modular**, superficies de vidrio suave (`expo-blur` + bordes especulares finos `1px` translúcidos), iluminación ambiental superior (`expo-linear-gradient` / orbes suaves), paleta dual Wellness de lujo (**Modo Claro intacto** + **3 Modos Oscuros elegibles**), cifras tabulares (`fontVariant: ['tabular-nums']`) y micro-interacciones fluidas a 60–120 fps (`react-native-reanimated` + `expo-haptics`).
   - Respetar `useReducedMotion()` de Reanimated para usuarios con movimiento reducido.
   - **Evitar absolutamente:** estilos genéricos, bordes grises planos repetitivos, tarjetas planas sin profundidad o texto placeholder/lorem ipsum.
4. **DOCUMENTACIÓN AL DÍA (`context7` MCP):**
   - **ANTES** de implementar animaciones complejas con `react-native-reanimated`, gestos con `react-native-gesture-handler` o configuraciones/plugins de Expo (SDK 58 + React 19.3 + React Native 0.88), **consulta `context7` MCP** para verificar la sintaxis exacta y compatibilidad con nuestras versiones instaladas.
   - *(Fallback seguro: si `context7` MCP no estuviera disponible en el entorno de ejecución, inspecciona directamente los `.d.ts` y `README.md` en `node_modules/<paquete>` antes de escribir código; nunca adivines APIs antiguas).*
5. **REVISIÓN VISUAL AUTOMÁTICA OBLIGATORIA (`playwright` MCP):**
   - Al terminar **cada pantalla o bloque importante** de cualquier fase, levanta el servidor web de Expo (`http://localhost:8081`) y valida visualmente mediante **`playwright` MCP** en viewport móvil **`390×844`** (y al cierre final también `340×700` y `1024×900`).
   - Toma capturas reales en **Modo Claro** y **Modo Oscuro** (Medianoche C, Obsidiana A y Titanium B), **ábrelas e inspecciónalas visualmente**, audita alineación, espaciado, contraste WCAG, desbordamientos de texto y calidad estética general.
   - Aplica la regla *"look once, fix what matters"*: corrige **todo problema bloqueante** y los **2 detalles visuales más débiles**, y vuelve a capturar para confirmar antes de marcar la pantalla como terminada.
   - *(Fallback Windows si `playwright` MCP falla porque falta `chrome.exe`: instala Chrome con `npx playwright install chrome` o usa `playwright-core` con `channel: 'msedge'` contra `http://localhost:8081`, pero **jamás** te saltes la revisión visual).*
6. **Ejecución estrictamente incremental por Fases (1 → 2 → 3 → 4 → 5):**
   - Completa cada fase en su totalidad y pasa su **Gate de Verificación** (`npx tsc --noEmit` = 0 errores + revisión visual) antes de abrir la siguiente fase.
   - Nunca dejes código a medias, `TODO` rotos, imports sin usar ni tipos `any`.
7. **Política de Cero Regresiones (Lo que NO se puede romper ni degradar):**
   - **NO** alteres la estética full-bleed de `OnboardingScreen.tsx` ni el diseño/precios de `PaywallScreen.tsx` (el usuario bloqueó el Paywall como definitivo).
   - **NO** cambies los colores del **Modo Claro (`LIGHT_THEME`)** — ya fue aprobado al píxel.
   - **NO** alteres la estructura de la barra inferior flotante de 5 posiciones: `Hoy | Botiquín | [+] | Progreso | Ajustes`.
   - **NO** rompas los 6 idiomas existentes (`es`, `en`, `fr`, `it`, `pt`, `de`).
8. **Regla de Traducción Estricta (6 Idiomas Obligatorios):**
   - **PROHIBIDO** escribir textos visibles al usuario directamente en JSX.
   - Cada nuevo botón, etiqueta, alerta, modal, interacción o mensaje DEBE agregarse a las 6 entradas (`es`, `en`, `fr`, `it`, `pt`, `de`) en `src/i18n/translations.ts` manteniendo exactamente la misma forma de tipo (`TranslationDict`).
9. **Regla de Privacidad 100% Local:**
   - Cero llamadas HTTP/API externas, cero SDKs de analítica/tracking, cero cuentas en la nube. Toda función (catálogo, interacciones, SQLite/AsyncStorage, respaldo AES, calendario, notificaciones) funciona **100% offline** en el dispositivo.
10. **Compatibilidad Dual Nativo + Web (Guardas obligatorias):**
    - Toda librería nativa (`expo-sqlite`, `expo-notifications`, `expo-calendar`, `expo-camera`, `expo-document-picker`, `expo-local-authentication`, `expo-haptics`, `expo-blur`) DEBE tener guarda `Platform.OS === 'web'` o fallback funcional (ej.: `.ics` en web para Calendario, `<input type="file">` en web para importar respaldo, `AsyncStorage` en web).
    - `npm run web` y `npx expo export --platform web` DEBEN compilar y renderizar con **0 errores en consola**.
11. **Responsividad Real y Entorno Windows PowerShell 5.1:**
    - Todo nuevo componente o modal debe usar `useResponsive()` y `useSafeAreaInsets()`.
    - En PowerShell 5.1 no uses `&&` ni `||`; usa `;` y valida `$LASTEXITCODE`. Usa UTF-8 sin BOM en scripts.
12. **Transparencia y Reporte por Fase:**
    - Al concluir cada fase, resume qué se implementó, archivos tocados, resultado de `npx tsc --noEmit` y evidencia de la revisión visual. Nunca afirmes que algo funciona sin ejecutarlo.

---

## 1. ESTADO ACTUAL DEL PROYECTO Y ARQUITECTURA OBJETIVO

### Stack verificado en `package.json`
- Expo `~58.1.1` · React `19.3.0` · React Native `0.88.1` · TypeScript `~6.0.3`
- Ya instalados: `expo-linear-gradient`, `expo-blur`, `react-native-svg`, `react-native-safe-area-context`, `@react-native-async-storage/async-storage`, `expo-haptics`, `expo-local-authentication`, `expo-image-picker`, `expo-print`, `expo-sharing`, `lucide-react-native`, `react-dom`, `react-native-web`.

### Nuevos paquetes estrictamente nativos a instalar (Al inicio de Fase 1 / Fase 2)
> Consultar `context7` MCP primero para confirmar si Expo SDK 58 + React 19 requiere configuración adicional en `babel.config.js` para `react-native-reanimated` y `react-native-gesture-handler`.

```powershell
cd "C:\Users\H E R O\Documents\auravital"
npx expo install react-native-reanimated react-native-gesture-handler expo-sqlite expo-notifications expo-calendar expo-camera expo-document-picker expo-crypto expo-file-system
```
> **Prohibido instalar:** `tailwindcss`, `motion`, `framer-motion`, `gsap`, `lenis`, `lucide-react` o cualquier librería dependiente del DOM.

### Mapa de archivos objetivo (nuevos marcados con `[NUEVO]`)
```text
auravital/
├── app.json                                 [EDITAR: permisos iOS/Android, plugins, splash #0A0F1A]
├── App.tsx                                  [EDITAR: listeners de notificaciones, darkVariant, LegalModal, BarcodeScanner]
└── src/
    ├── types/models.ts                      [EDITAR: DarkVariant, Profile, DoseLog, HabitLog, PulseLog, Calendar/Discreet settings]
    ├── theme/
    │   ├── tokens.ts                        [EDITAR: 3 paletas oscuras C (default), A, B]
    │   └── ThemeContext.tsx                 [EDITAR: soporte darkVariant]
    ├── i18n/
    │   ├── translations.ts                  [EDITAR: nuevas claves en los 6 idiomas]
    │   └── I18nContext.tsx                  [EDITAR: helper formatDateKey / weekdayShort]
    ├── data/
    │   ├── seedData.ts                      [EDITAR: perfiles + logs históricos reales de 21 días]
    │   └── supplementCatalog.ts             [NUEVO: catálogo local de 40+ suplementos con dosis y reglas]
    ├── storage/
    │   └── localDb.ts                       [EDITAR: SQLite nativo + migración automática + fallback web]
    ├── services/
    │   ├── backupCrypto.ts                  [NUEVO: cifrado/descifrado real con contraseña + archivo .auravital]
    │   ├── notificationsService.ts          [NUEVO: recordatorios, acciones rápidas, ventana espera, modo discreto]
    │   ├── calendarService.ts               [NUEVO: Apple/Google Calendar nativo + exportación .ics en web]
    │   ├── interactionsEngine.ts            [NUEVO: motor offline de interacciones y sinergias]
    │   └── billingService.ts                [NUEVO: capa limpia lista para RevenueCat / StoreKit 2 / Play Billing]
    ├── context/AppContext.tsx               [EDITAR: selectedDateKey, logs reales, perfiles, sync notif/cal]
    ├── components/
    │   ├── LiquidGlass.tsx                  [EDITAR: micro-animación press + soporte perfecto para 3 modos oscuros]
    │   ├── DoseIcons.tsx                    [EDITAR: fix transformOrigin web + ProgressRing animado + colores adaptativos]
    │   ├── WeekStrip.tsx                    [NUEVO: tira semanal interactiva de 7 días con puntos de cumplimiento]
    │   ├── InteractionCard.tsx              [NUEVO: tarjeta de alerta de conflicto / sinergia]
    │   ├── ProfileSwitcher.tsx              [NUEVO: selector rápido de perfiles familiares/mascotas]
    │   └── FloatingNavBar.tsx               [MANTENER centrado en móvil y tablet]
    └── screens/
        ├── TodayScreen.tsx                  [EDITAR: WeekStrip, ProfileSwitcher, InteractionCard, datos por fecha real]
        ├── CabinetScreen.tsx                [EDITAR: buscador instantáneo, filtro por perfil]
        ├── DetailScreen.tsx                 [EDITAR: interacciones del ítem, botón agendar en calendario]
        ├── SupplementEditorScreen.tsx       [EDITAR: buscador de catálogo 40+, botón escanear código, alertas en vivo]
        ├── BarcodeScannerModal.tsx          [NUEVO: escáner nativo con expo-camera + fallback manual en web]
        ├── TravelRestockScreen.tsx          [EDITAR: selector de diferencia horaria en destino]
        ├── ProgressScreen.tsx               [EDITAR: cálculos 100% reales desde dose_logs/pulse_logs + agendar cita lab]
        ├── SettingsScreen.tsx               [EDITAR: selector 3 estilos Modo Oscuro, Calendario, Notif discretas, Respaldo AES, Perfiles, Legal]
        ├── LegalModal.tsx                   [NUEVO: Privacidad 100% Local y Términos offline]
        ├── SimpleEditors.tsx                [EDITAR: editor de Perfil + borrado de hábitos/biomarcadores]
        ├── OnboardingScreen.tsx             [NO ALTERAR ESTÉTICA]
        └── PaywallScreen.tsx                [CONECTAR a billingService + LegalModal sin alterar diseño]
```

---

## 2. FASE 1 — NUEVO MODO OSCURO (PALETA C PREDETERMINADA + A Y B ELEGIBLES EN AJUSTES)

### Requerimiento confirmado por el usuario
- **Modo Oscuro predeterminado:** **Opción C — Medianoche Pizarra & Menta (`midnight`)**.
- **Modos Oscuros adicionales elegibles en `Ajustes → Apariencia`:**
  - **Opción A — Obsidiana Apple OLED (`obsidian`)**
  - **Opción B — Grafito Titanium & Arena (`titanium`)**

### 1.1 Cambios en tipos (`src/types/models.ts`)
- Agregar:
  ```ts
  export type DarkVariant = 'midnight' | 'obsidian' | 'titanium';
  ```
- Añadir `darkVariant: DarkVariant;` en `AppSettings` (default `'midnight'` en `seedData.ts` y fallback seguro en `localDb.ts`).

### 1.2 Paletas exactas en `src/theme/tokens.ts`
Mantener `LIGHT_THEME` **intacto**. Reemplazar `DARK_THEME` por un mapa `DARK_THEMES: Record<DarkVariant, ThemeColors>` (y exportar `DARK_THEME = DARK_THEMES.midnight` por compatibilidad):

#### Paleta C — `midnight` (Predeterminada: Medianoche Pizarra & Menta)
- `bgTop: '#0A0F1A'`, `bgMid: '#0E1525'`, `bgBottom: '#090D16'`
- `orbMint: 'rgba(92, 152, 255, 0.20)'`, `orbCream: 'rgba(96, 212, 184, 0.14)'`
- `textPrimary: '#F2F6FC'`, `textSecondary: '#C5D1E4'`, `textMuted: '#8B9BB5'`, `textInverse: '#07191E'`
- `glassBg: 'rgba(24, 34, 54, 0.74)'`, `glassBgStrong: 'rgba(18, 26, 44, 0.94)'`, `glassBorder: 'rgba(164, 196, 255, 0.16)'`, `glassHighlight: 'rgba(210, 228, 255, 0.11)'`, `shadowColor: '#000000'`
- `primary: '#64DFC0'`, `primaryLight: '#84ECD2'`, `primaryGradientStart: '#64DFC0'`, `primaryGradientEnd: '#38B3A2'`
- `sagePillBg: 'rgba(94, 224, 190, 0.16)'`, `sagePillText: '#74E6C8'`
- `amberPillBg: 'rgba(246, 194, 102, 0.16)'`, `amberPillText: '#F5C874'`
- `amberBannerBgStart: 'rgba(50, 44, 38, 0.74)'`, `amberBannerBgEnd: 'rgba(32, 32, 42, 0.82)'`, `amberBannerBorder: 'rgba(245, 200, 116, 0.26)'`, `amberBannerSub: '#C2C4D4'`
- `coralPillBg: 'rgba(224, 92, 92, 0.20)'`, `coralPillText: '#FCA5A5'`
- `privacyPillBg: 'rgba(120, 170, 255, 0.14)'`, `privacyPillBorder: 'rgba(120, 170, 255, 0.25)'`, `privacyPillText: '#A6C8FF'`
- `utilityPillBgStart: 'rgba(164, 196, 255, 0.10)'`, `utilityPillBgEnd: 'rgba(164, 196, 255, 0.05)'`, `utilityPillBorder: 'rgba(164, 196, 255, 0.16)'`, `utilityIcon: '#DCE8FF'`
- `ringTrack: 'rgba(255, 255, 255, 0.09)'`, `checkDoneBg: '#64DFC0'`, `checkDoneIcon: '#07191E'`, `checkTodoBorder: 'rgba(180, 204, 240, 0.26)'`
- `navBg: 'rgba(18, 26, 44, 0.90)'`, `navBorder: 'rgba(164, 196, 255, 0.18)'`, `navIconIdle: '#7E8FA8'`, `navIconActive: '#74E6C8'`
- `inputBg: 'rgba(164, 196, 255, 0.07)'`, `divider: 'rgba(164, 196, 255, 0.10)'`

#### Paleta A — `obsidian` (Elegible: Obsidiana Apple OLED)
- `bgTop: '#090A0D'`, `bgMid: '#0D0F13'`, `bgBottom: '#08090C'`
- `orbMint: 'rgba(110, 216, 162, 0.15)'`, `orbCream: 'rgba(255, 255, 255, 0.05)'`
- `textPrimary: '#F5F7FA'`, `textSecondary: '#C8CFD9'`, `textMuted: '#8B93A1'`, `textInverse: '#08120D'`
- `glassBg: 'rgba(26, 29, 35, 0.78)'`, `glassBgStrong: 'rgba(20, 22, 27, 0.96)'`, `glassBorder: 'rgba(255, 255, 255, 0.11)'`, `glassHighlight: 'rgba(255, 255, 255, 0.12)'`, `shadowColor: '#000000'`
- `primary: '#6ED8A2'`, `primaryLight: '#8FE5B8'`, `primaryGradientStart: '#6ED8A2'`, `primaryGradientEnd: '#47B47F'`
- `sagePillBg: 'rgba(94, 212, 152, 0.15)'`, `sagePillText: '#7EE2AE'`
- `amberPillBg: 'rgba(240, 188, 94, 0.16)'`, `amberPillText: '#F2C46D'`
- `amberBannerBgStart: 'rgba(46, 38, 25, 0.74)'`, `amberBannerBgEnd: 'rgba(29, 25, 20, 0.80)'`, `amberBannerBorder: 'rgba(242, 196, 109, 0.25)'`, `amberBannerSub: '#C2B39B'`
- `coralPillBg: 'rgba(220, 88, 88, 0.20)'`, `coralPillText: '#FCA5A5'`
- `privacyPillBg: 'rgba(255, 255, 255, 0.06)'`, `privacyPillBorder: 'rgba(255, 255, 255, 0.12)'`, `privacyPillText: '#A8B3C2'`
- `utilityPillBgStart: 'rgba(255, 255, 255, 0.08)'`, `utilityPillBgEnd: 'rgba(255, 255, 255, 0.04)'`, `utilityPillBorder: 'rgba(255, 255, 255, 0.13)'`, `utilityIcon: '#E5E9F0'`
- `ringTrack: 'rgba(255, 255, 255, 0.09)'`, `checkDoneBg: '#6ED8A2'`, `checkDoneIcon: '#08120D'`, `checkTodoBorder: 'rgba(255, 255, 255, 0.24)'`
- `navBg: 'rgba(22, 24, 30, 0.90)'`, `navBorder: 'rgba(255, 255, 255, 0.13)'`, `navIconIdle: '#7F8794'`, `navIconActive: '#FFFFFF'`
- `inputBg: 'rgba(255, 255, 255, 0.06)'`, `divider: 'rgba(255, 255, 255, 0.08)'`

#### Paleta B — `titanium` (Elegible: Grafito Titanium & Arena)
- `bgTop: '#131210'`, `bgMid: '#171513'`, `bgBottom: '#100F0D'`
- `orbMint: 'rgba(226, 184, 120, 0.16)'`, `orbCream: 'rgba(124, 168, 144, 0.11)'`
- `textPrimary: '#F6F3EE'`, `textSecondary: '#D2C9BC'`, `textMuted: '#9C9489'`, `textInverse: '#1A150E'`
- `glassBg: 'rgba(35, 32, 28, 0.80)'`, `glassBgStrong: 'rgba(26, 24, 21, 0.96)'`, `glassBorder: 'rgba(245, 232, 210, 0.12)'`, `glassHighlight: 'rgba(255, 246, 232, 0.10)'`, `shadowColor: '#000000'`
- `primary: '#E3BE82'`, `primaryLight: '#F0D19C'`, `primaryGradientStart: '#E8C589'`, `primaryGradientEnd: '#C49854'`
- `sagePillBg: 'rgba(132, 194, 158, 0.16)'`, `sagePillText: '#9AD4B2'`
- `amberPillBg: 'rgba(232, 184, 108, 0.18)'`, `amberPillText: '#ECC47F'`
- `amberBannerBgStart: 'rgba(58, 45, 29, 0.78)'`, `amberBannerBgEnd: 'rgba(40, 32, 22, 0.84)'`, `amberBannerBorder: 'rgba(236, 196, 127, 0.28)'`, `amberBannerSub: '#C8B89E'`
- `coralPillBg: 'rgba(218, 96, 86, 0.20)'`, `coralPillText: '#F8A9A1'`
- `privacyPillBg: 'rgba(232, 198, 142, 0.12)'`, `privacyPillBorder: 'rgba(232, 198, 142, 0.22)'`, `privacyPillText: '#DEC192'`
- `utilityPillBgStart: 'rgba(245, 232, 210, 0.09)'`, `utilityPillBgEnd: 'rgba(245, 232, 210, 0.04)'`, `utilityPillBorder: 'rgba(245, 232, 210, 0.15)'`, `utilityIcon: '#EDE6DB'`
- `ringTrack: 'rgba(245, 232, 210, 0.10)'`, `checkDoneBg: '#89C9A5'`, `checkDoneIcon: '#101A14'`, `checkTodoBorder: 'rgba(245, 232, 210, 0.25)'`
- `navBg: 'rgba(31, 28, 25, 0.92)'`, `navBorder: 'rgba(245, 232, 210, 0.14)'`, `navIconIdle: '#8F877C'`, `navIconActive: '#E8C589'`
- `inputBg: 'rgba(245, 232, 210, 0.06)'`, `divider: 'rgba(245, 232, 210, 0.09)'`

### 1.3 Contraste de botones primarios + Selector en `SettingsScreen.tsx`
- **Importante (Accesibilidad WCAG AA):** En Modo Oscuro (`midnight`, `obsidian`, `titanium`), los botones rellenos con `colors.primary` (que ahora son tonos luminosos `#64DFC0`, `#6ED8A2`, `#E3BE82`) DEBEN usar **`colors.textInverse`** (oscuro `#07191E` / `#08120D` / `#1A150E`) para el texto/ícono en lugar de `#FFFFFF`, garantizando contraste ≥ 7:1. Revisar `PrimaryButton`, `FloatingNavBar` (`+`), segmentos activos y pills en todas las pantallas.
- En `SettingsScreen.tsx`, dentro de la tarjeta `Apariencia`, agregar debajo de `Claro | Oscuro | Sistema` la sección **`Estilo de Modo Oscuro`** con 3 tarjetas compactas en fila (`Medianoche`, `Obsidiana`, `Titanium`), cada una mostrando 2 circulitos con sus colores representativos. Si el usuario toca una variante estando en `Claro`, cambiar automáticamente `theme` a `'dark'` y aplicar la variante elegida para feedback instantáneo.
- Actualizar `app.json`: `splash.backgroundColor` y `android.adaptiveIcon.backgroundColor` → `'#0A0F1A'`.

### 1.4 Gate de Verificación — Fase 1 (Obligatorio con Playwright MCP)
- `npx tsc --noEmit` = 0 errores.
- Abrir `http://localhost:8081` con **`playwright` MCP** en viewport móvil **`390×844`**, tomar capturas de `Hoy` y `Ajustes` en **Modo Claro** + **Medianoche (C)** + **Obsidiana (A)** + **Titanium (B)**, auditar contraste, alineación, espaciado y corregir cualquier detalle antes de abrir Fase 2.

---

## 3. FASE 2 — OPTIMIZACIÓN PROFUNDA: SQLITE, HISTORIAL POR FECHA, PERFILES Y CIFRADO AES

### 2.1 Extensión de Modelos (`src/types/models.ts`)
- Agregar `Profile`, `DoseLog`, `HabitLog`, `PulseLog`.
- Cada `Supplement`, `Habit` y `Biomarker` lleva `profileId: string` (default `'profile-main'`).
- En `AppSettings`, añadir:
  - `activeProfileId: string`
  - `discreetNotifications: boolean`
  - `calendarSyncEnabled: boolean`
  - `calendarId?: string`
  - `lastCalendarSyncIso?: string`
  - `travelTimezoneOffsetHours: number` (default `0`)

### 2.2 Motor de Base de Datos Local (`src/storage/localDb.ts`)
- Crear un adaptador limpio:
  - **En iOS/Android (`Platform.OS !== 'web'`):** usar `expo-sqlite` (`SQLite.openDatabaseSync('auravital.db')`) con tablas:
    - `app_meta (key TEXT PRIMARY KEY, value TEXT)`
    - `state_snapshot (id INTEGER PRIMARY KEY CHECK (id = 1), payload TEXT NOT NULL, updated_at TEXT NOT NULL)`
    - `dose_logs (id TEXT PRIMARY KEY, profile_id TEXT, supplement_id TEXT, date_key TEXT, status TEXT, dose_count INTEGER, taken_at TEXT)` con índice `idx_dose_logs_profile_date (profile_id, date_key)`.
  - **Migración automática sin pérdida:** al primer arranque de v2.0, si `state_snapshot` está vacío pero existe `@auravital_local_db_v1` en `AsyncStorage`, migrarlo automáticamente a SQLite y sembrar 21 días de `dose_logs` realistas si no existen logs previos.
  - **En Web (`Platform.OS === 'web'`):** usar `AsyncStorage` con el mismo contrato `loadLocalState()` / `saveLocalState()`.

### 2.3 Historial Real por Fecha + Tira Semanal (`WeekStrip.tsx` + `TodayScreen.tsx` + `ProgressScreen.tsx`)
- Crear helper `getDateKey(date: Date): string` en zona horaria local (`YYYY-MM-DD`, nunca usar `.toISOString().slice(0,10)` porque desfasaría el día por UTC).
- En `AppContext`:
  - `selectedDateKey` (default hoy) y `setSelectedDateKey(key)`.
  - `toggleSupplementTaken(id, dateKey = selectedDateKey)`: inserta o elimina el registro en `dose_logs` para esa fecha exacta, actualiza stock y recalcula automáticamente `streakDays` hacia atrás desde hoy (un día cuenta si todos los suplementos activos no pausados del perfil fueron tomados, o si todos estaban pausados).
  - En `ProgressScreen.tsx`, el porcentaje de cumplimiento (`Semana` = 7 días, `Mes` = 21/30 días, `Año` = acumulado) y el mapa de calor de 21 celdas se calculan **100% dinámicamente** desde `dose_logs` del perfil activo.
- Crear `src/components/WeekStrip.tsx`: muestra los 7 días alrededor de hoy (5 anteriores + hoy + mañana), cada uno con inicial del día traducida al idioma activo, número y punto indicador de cumplimiento.

### 2.4 Perfiles Familiares / Mascotas (`ProfileSwitcher.tsx` + `SimpleEditors.tsx`)
- En `TodayScreen` (al tocar el ícono de perfil arriba a la derecha) y en `SettingsScreen` (tarjeta Perfil), abrir un modal limpio para:
  - Editar el nombre del perfil actual (`Sofía`).
  - Cambiar entre perfiles existentes (`Sofía`, `Papá`, `Mascota`, etc.).
  - Crear nuevo perfil (si `!isPro` y ya existe 1 perfil, mostrar `PaywallScreen` con explicación clara; si `isPro`, permitir perfiles ilimitados).
- Todas las vistas (`Hoy`, `Botiquín`, `Progreso`, `Viaje`, `PDF Médico`) filtran automáticamente por `activeProfileId`.

### 2.5 Respaldo Cifrado Real (`src/services/backupCrypto.ts`)
- Implementar `encryptBackup(state, passphrase)` y `decryptBackup(payload, passphrase)`:
  - Usar `expo-crypto` (`digestStringAsync(SHA256, ...)` + salt aleatorio de 16 bytes + stream cipher autenticado con HMAC-SHA256 verificable) para producir un archivo `.auravital` en formato JSON estructurado `{ format: 'AURAVITAL_ENC_V2', salt, iv, mac, ciphertext }`.
  - Si el usuario deja la contraseña vacía, mostrar advertencia clara o exigir mínimo 6 caracteres.
  - Exportar usando `expo-file-system` + `expo-sharing` en móvil (y descarga `.auravital` en web).
  - Importar usando `expo-document-picker` en móvil (y `<input type="file">` en web), solicitando la contraseña y validando integridad `mac` antes de sobrescribir el estado.

### 2.6 Pulido de UX & Fixes Técnicos
- **Buscador en `CabinetScreen.tsx`:** barra de búsqueda glass compacta con botón limpiar (`X`) que filtra por nombre o dosis en tiempo real.
- **Borrado completo:** permitir eliminar hábitos (long-press o ícono trash) y biomarcadores.
- **Corregir warning web:** en `DoseIcons.tsx`, usar prop `transform` compatible con `react-native-svg` v15 en web para eliminar `Invalid DOM property transform-origin`.
- **Micro-animaciones 60–120 fps con `react-native-reanimated` + `react-native-gesture-handler` + `expo-haptics`:**
  - Consultar `context7` MCP antes de escribir los worklets/hooks de Reanimated (`useSharedValue`, `useAnimatedProps`, `withSpring`, `withTiming`, `useReducedMotion`).
  - Animar el check de cada dosis con `withSpring`, animar el progreso de `ProgressRing` (`AnimatedCircle`), añadir feedback táctil suave (`expo-haptics`), y usar `GestureHandlerRootView` en la raíz de `App.tsx` + gestos fluidos de cierre en hojas modales.
  - Usar `expo-blur` (`BlurView` con intensidad adaptativa por tema y fallback de translucidez en Android/Web) en `GlassCard` y `FloatingNavBar` para vidrio suave real sin bordes grises genéricos.

### 2.7 Gate de Verificación — Fase 2 (Obligatorio con Playwright MCP)
- `npx tsc --noEmit` = 0 errores.
- Validar en `http://localhost:8081` con **`playwright` MCP** (`390×844`, Claro y Oscuro): cambiar de día en `WeekStrip`, marcar/desmarcar dosis y verificar que `Progreso` actualiza porcentaje/heatmap real; buscar en `Botiquín`; exportar/importar respaldo cifrado; cambiar de perfil. Auditar capturas y corregir antes de pasar a Fase 3.

---

## 4. FASE 3 — NOTIFICACIONES ACCIONABLES Y CALENDARIO NATIVO

### 3.1 Actualizar `app.json`
Añadir permisos y plugins necesarios para iOS y Android:
- `ios.infoPlist`:
  - `NSCalendarsUsageDescription`: `"AuraVital sincroniza tus horarios de suplementos y alertas de reposición directamente en tu calendario."`
  - `NSCalendarsFullAccessUsageDescription`: mismo mensaje (obligatorio en iOS 17+).
- `android.permissions`: agregar `"READ_CALENDAR"`, `"WRITE_CALENDAR"`, `"POST_NOTIFICATIONS"`, `"SCHEDULE_EXACT_ALARM"`.
- `plugins`: agregar `"expo-notifications"`, `"expo-calendar"`, `"expo-camera"`, `"expo-sqlite"`.

### 3.2 Motor de Notificaciones (`src/services/notificationsService.ts`)
- En Web (`Platform.OS === 'web'`): no-op seguro que devuelve `{ supported: false }` sin lanzar errores.
- En iOS/Android:
  1. Configurar `Notifications.setNotificationHandler` para mostrar banner y sonido en primer plano.
  2. Crear canales Android: `reminders` (Alta), `waiting` (Alta), `inventory` (Media).
  3. Registrar categoría interactiva `DOSE_ACTION` con dos botones traducidos:
     - `MARK_TAKEN` (`✓ Marcar tomada`)
     - `SNOOZE_15` (`⏰ +15 min`)
  4. `rescheduleAllNotifications(state, t)`:
     - Cancela notificaciones previas gestionadas por AuraVital.
     - Si `!state.settings.notificationsEnabled`, retorna.
     - Para cada suplemento activo (`!paused`, `frequency !== 'as_needed'`) del perfil activo:
       - Parsear `HH:mm`.
       - Si `daily`: trigger diario. Si `cycle_5_2`: 5 triggers semanales (Lunes a Viernes).
       - **Modo Privacidad Discreta (`discreetNotifications`):** si es `true`, título `"AuraVital"` y cuerpo `"Hora de tu rutina programada"` sin nombres de fármacos.
     - Para **Hidratación**: programar recordatorios cada 2h entre 08:00 y 20:00.
     - Para **Stock bajo** (≤ 5 días restantes) y **Vencimiento** (14 y 3 días antes): programar notificación de recordatorio matutino (09:30).
  5. `scheduleWaitingWindowAlert(supplementName, seconds, discreet, t)`: al iniciar una ventana de espera, programa notificación exacta en `seconds` segundos.
  6. Conectar `addNotificationResponseReceivedListener` en `App.tsx` para ejecutar `toggleSupplementTaken(supplementId)` al pulsar `MARK_TAKEN` o reprogramar +15 min al pulsar `SNOOZE_15`.

### 3.3 Sincronización Directa al Calendario (`src/services/calendarService.ts`)
- **En iOS/Android (`expo-calendar`):**
  1. `ensureAuraVitalCalendar(existingId?)`: solicita permisos (`requestCalendarPermissionsAsync`), busca si ya existe el calendario `"AuraVital"`, y si no existe lo crea en la fuente local/iCloud/Google por defecto con color `#2A684B`.
  2. `syncSupplementsToCalendar(calendarId, supplements, t)`:
     - Limpia eventos futuros propios previos (identificados por `[AuraVital]` en `notes`) para evitar duplicados.
     - Crea eventos recurrentes por cada bloque horario de rutina (con `recurrenceRule`: `DAILY` o `WEEKLY` Lun–Vie para `cycle_5_2`).
     - Crea un evento de reposición en la fecha exacta calculada `hoy + max(1, floor(stock / doseCount) - 3)` días: título `"Reponer: <Nombre>"`, nota `"Quedan pocas unidades en tu Botiquín AuraVital"`.
  3. `scheduleBiomarkerFollowup(calendarId, biomarkerName, daysAhead, t)`: crea evento de control médico recordando llevar el PDF de AuraVital.
- **En Web (Fallback de valor real):**
  - Generar un archivo `.ics` (RFC 5545 válido con `VEVENT` + `RRULE`) y disparar descarga `auravital-calendario.ics` para importar en 1 clic en Apple Calendar, Google Calendar o Outlook!

### 3.4 UI de Controles
- En `SettingsScreen.tsx`:
  - Añadir sub-opción **"Notificaciones discretas"** (toggle) debajo de Notificaciones.
  - Añadir tarjeta **"Sincronizar con Calendario"** (toggle + botón `"Sincronizar ahora"` + fecha de última sincronización).
- En `DetailScreen.tsx` y `ProgressScreen.tsx` (Biomarcadores): añadir botón compacto `"Añadir al calendario"`.

### 3.5 Gate de Verificación — Fase 3 (Obligatorio con Playwright MCP)
- `npx tsc --noEmit` = 0 errores.
- Validar en `http://localhost:8081` con **`playwright` MCP** (`390×844`, Claro y Oscuro): abrir `Ajustes` (secciones Notificaciones discretas + Calendario nativo), tocar `"Sincronizar ahora"` verificando descarga `.ics` válida sin errores en consola, auditar capturas y corregir antes de pasar a Fase 4.

---

## 5. FASE 4 — FUNCIONES ESTRELLA (CATÁLOGO + ESCÁNER, INTERACCIONES, ZONA HORARIA, LEGAL Y BILLING)

### 4.1 Catálogo Local de 40+ Suplementos (`src/data/supplementCatalog.ts`)
- Array tipado `CATALOG_ITEMS` con al menos **40 suplementos comunes** (Vitamina D3+K2, Magnesio Bisglicinato, Citrato de Magnesio, Omega 3 EPA/DHA, Creatina Monohidrato, Hierro Quelado, Vitamina C, Zinc Picolinato, Complejo B, Vitamina B12, Ácido Fólico, Calcio + D3, Probiótico 30B, Colágeno Hidrolizado, CoQ10, Ashwagandha KSM-66, L-Teanina, Melatonina, Glicina, Cúrcuma + Pimienta Negra, NAC, Electrolitos, Potasio, Selenio, Cobre, Biotina, Vitamina E, Vitamina A, Quercetina, Resveratrol, Berberina, Inositol, L-Carnitina, Beta-Alanina, Glutamina, Enzimas Digestivas, Fibra Psyllium, Aceite de Orégano, Espirulina, Levotiroxina referencia horario ayunas).
- Cada ítem incluye: `id`, `name`, `keywords[]`, `defaultDosage`, `form`, `color`, `defaultTime`, `absorptionRule`, `waitingWindowMinutes?`, `waitingWindowAvoid?`, `ingredientTags[]`.
- En `SupplementEditorScreen.tsx`: añadir barra **"Buscar en catálogo rápido"** arriba del formulario; al escribir 2+ letras, muestra sugerencias en pills y al tocar una auto-rellena todo el formulario al instante.

### 4.2 Escáner de Código de Barras (`src/screens/BarcodeScannerModal.tsx`)
- Botón **"Escanear frasco"** junto al buscador de catálogo en `SupplementEditorScreen.tsx`.
- En móvil: usa `CameraView` de `expo-camera` (`barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'qr'] }}`), con solicitud de permisos elegante y marco de enfoque glass.
- Busca el código en un diccionario local de códigos comunes o permite asociar el código escaneado al suplemento nuevo localmente (para futuras reposiciones rápidas).
- En Web: muestra un modal limpio de entrada manual de código o selección directa desde el catálogo sin crashear.

### 4.3 Motor Offline de Interacciones y Sinergias (`src/services/interactionsEngine.ts`)
- Analiza la lista de suplementos activos del perfil mediante `ingredientTags` (inferidos automáticamente por nombre si el usuario creó uno manual):
  - **Conflictos (`severity: 'warning'`):**
    1. `iron` + `calcium` (o `coffee` / `dairy` en ventana < 60 min) → *"Separa Hierro y Calcio/Café al menos 60 min para no reducir absorción."*
    2. `zinc` + `iron` en el mismo bloque horario (< 120 min) → *"Compiten por absorción; conviene tomar uno en la mañana y otro en la tarde."*
    3. `zinc` + `copper` sin separación → *"Dosis prolongadas de Zinc pueden bajar el Cobre; consulta equilibrio."*
    4. `b_complex` o `vitamin_d` programados después de las `19:00` → *"Tomarlos tarde puede alterar el sueño en personas sensibles."*
  - **Sinergias (`severity: 'synergy'`):**
    1. `vitamin_d` + `magnesium` → *"El Magnesio ayuda a activar la Vitamina D en el organismo."*
    2. `iron` + `vitamin_c` → *"La Vitamina C mejora notablemente la absorción del Hierro."*
    3. `curcumin` + `piperine` / `with_food` → *"Mejor absorción junto a grasas saludables."*
- Mostrar mediante `InteractionCard.tsx` en:
  - `TodayScreen.tsx` (máx. 1 alerta compacta colapsable si hay conflicto activo hoy).
  - `DetailScreen.tsx` (conflictos/sinergias específicas de ese suplemento).
  - `SupplementEditorScreen.tsx` (aviso preventivo en tiempo real antes de guardar).

### 4.4 Modo Viaje con Zona Horaria (`TravelRestockScreen.tsx`)
- Debajo del selector de duración del viaje, añadir un stepper compacto **"Diferencia horaria en destino"** (`-12h` … `0h` … `+12h`).
- Cuando es distinto de `0h`, mostrar junto a cada suplemento en el checklist la hora equivalente en destino (ej. `08:00 → 14:00 destino` o recomendación `"Ajustar al horario local"`).

### 4.5 Capa Billing + Legal Offline (`src/services/billingService.ts` + `src/screens/LegalModal.tsx`)
- `billingService.ts`: interfaz lista para conectar RevenueCat (`purchaseAnnual`, `purchaseMonthly`, `restorePurchases`, `checkEntitlement`), con modo local de desarrollo claramente marcado con comentario `// STORE_BILLING_HOOK` para conectar las claves de App Store Connect y Google Play Console al publicar.
- `LegalModal.tsx`: pantalla completa modal con Política de Privacidad 100% Local ("Cero servidores, cero cuentas, cero recolección de datos") y Términos + Aviso Legal Médico, accesible desde `PaywallScreen.tsx` y `SettingsScreen.tsx`.

### 4.6 Gate de Verificación — Fase 4 (Obligatorio con Playwright MCP)
- `npx tsc --noEmit` = 0 errores.
- Validar en `http://localhost:8081` con **`playwright` MCP** (`390×844`, Claro y Oscuro): catálogo rápido (autocompletado 1 toque), detector de conflictos/sinergias, diferencia horaria en Modo Viaje y `LegalModal`. Auditar capturas y corregir antes de Fase 5.

---

## 6. FASE 5 — VERIFICACIÓN FINAL Y CHECKLIST DE ENTREGA (DEFINITION OF DONE)

El agente **NO puede declararse terminado** hasta ejecutar y confirmar TODOS los puntos siguientes:

### Comandos obligatorios de validación
```powershell
cd "C:\Users\H E R O\Documents\auravital"
npx tsc --noEmit
npx expo export --platform web
```
Ambos comandos deben salir con **código `0`**.

### Verificación visual en navegador real (Playwright / Edge Headless)
Levantar `npx expo start --web --port 8081` y capturar/inspeccionar:
1. `Hoy` en **Modo Oscuro Medianoche (C — Predeterminado)** (`390×844`) — verificar que NO haya verde fangoso, que el contraste de pills y botones sea impecable, y que se vea `WeekStrip`.
2. `Hoy` en **Modo Oscuro Obsidiana OLED (A)** y **Titanium (B)** tras cambiarlos en `Ajustes → Apariencia`.
3. `Hoy` en **Modo Claro** — verificar cero regresiones respecto al diseño aprobado.
4. `Ajustes` con selector de **6 idiomas** (`ES, EN, FR, IT, PT, DE`) — cambiar a **English** y **Deutsch** y verificar que **ninguna** pantalla nueva tenga textos sin traducir en español.
5. `Botiquín` (buscador) + `Crear Suplemento` (catálogo rápido) + `Detalle` (interacciones) + `Modo Viaje` (diferencia horaria) + `Progreso` (heatmap calculado desde logs reales).
6. Responsividad: `340×700` (cero texto cortado o solapado) y `1024×900` (barra inferior flotante y contenido perfectamente centrados).
7. Cero `pageerror` y cero `console.error` (incluyendo el fix de `transformOrigin`).

### Checklist Final
- [ ] Paleta C (`midnight`) es el Modo Oscuro predeterminado; Paletas A (`obsidian`) y B (`titanium`) elegibles en `Ajustes → Apariencia`.
- [ ] Historial real por fecha (`YYYY-MM-DD`), tira semanal navegable en `Hoy`, racha y heatmap reales.
- [ ] SQLite nativo con migración automática y fallback web transparente.
- [ ] Respaldo cifrado real con contraseña (`.auravital`) e importación con selector de archivos.
- [ ] Notificaciones locales con acciones rápidas (`Marcar tomada` / `+15 min`), alerta de Ventana de Espera y Modo Discreto.
- [ ] Sincronización con Calendario nativo (`expo-calendar`) + descarga `.ics` en web.
- [ ] Catálogo rápido (40+ suplementos) + Escáner de código de barras (`expo-camera`).
- [ ] Motor offline de Interacciones y Sinergias activo en `Hoy`, `Detalle` y `Editor`.
- [ ] Perfiles Familiares / Mascotas funcionales con aislamiento de datos por perfil.
- [ ] Ajuste de Zona Horaria en `Modo Viaje`, `LegalModal` offline y `billingService.ts` listo para tiendas.
- [ ] 100% de cadenas traducidas en los **6 idiomas** (`es, en, fr, it, pt, de`).
- [ ] **Stack 100% nativo respetado:** cero `tailwindcss`, `motion`, `gsap`, `lenis` o `lucide-react`; `react-native-reanimated` + `react-native-gesture-handler` + `expo-blur` + `expo-haptics` activos y consultados vía `context7` MCP.
- [ ] **Revisión visual automática ejecutada con `playwright` MCP** en `390×844` (más `340×700` y `1024×900`) en Modo Claro y los 3 Modos Oscuros, sin desbordamientos.
- [ ] `npx tsc --noEmit` = 0 errores y `npx expo export --platform web` exitoso.
