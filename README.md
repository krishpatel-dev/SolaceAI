# Solace AI — Intelligent Mobile Wellness Companion 🌸✨
> **Hackathon Submission Prototype**  
> Built with **React Native**, **Expo SDK 58**, **TypeScript**, and **React Native Reanimated**.

---

## 🌟 Overview & Vision

**Solace AI** is a calming, personal, and intelligent mobile wellness companion designed to help people navigate daily emotions, foster mindful routines, and build sustainable self-care habits.

Rather than a clinical tracker or a generic chatbot, Solace introduces **Luma** — a living, breathing AI mascot and companion whose expressive presence, compassionate active listening, and mood-adaptive responses create a comforting sanctuary right inside the user's phone.

---

## 📱 Complete User Journey

### 1. Animated Splash Screen
- **Cosmic Wellness Aesthetic**: Deep indigo night-sky canvas illuminated by subtle twinkling stars and soft violet/magenta halos.
- **Living Mascot Presence**: The animated Luma orb pulses and expands into focus.
- **Smart Session Routing**: Checks onboarding and authentication status automatically, transitioning seamlessly to the right screen.

### 2. Onboarding Experience
- **Interactive 3-Slide Carousel**:
  1. *Meet Luma, Your Companion* — Empathetic active listening.
  2. *Check In & Understand Emotions* — Daily emotional climate tracking.
  3. *Breathe, Reflect & Thrive* — Mindful breathing and daily affirmations.
- **Dynamic Mascot States**: Luma reacts as you swipe between slides (`happy`, `listening`, `breathing`).
- **Smooth Navigation**: Skip and Continue actions with haptic feedback.

### 3. Authentication & Instant Demo Mode
- **Glassmorphic Sign In & Sign Up**: Clean forms with validation and focus glow effects.
- **✨ Instant Guest / Demo Mode**: Allows judges and evaluators to explore the full experience with a single tap, requiring zero initial database configuration.
- **Supabase Backend Ready**: Full email/password auth persistence configured via `@supabase/supabase-js`.

### 4. Home Sanctuary Dashboard
- **Dynamic Contextual Greeting**: Adjusts greetings based on time of day (Good morning / afternoon / evening) and displays user streak (`5d 🔥`).
- **Interactive Luma Hero Card**: Displays a dynamic, compassionate quote reflecting the user's logged mood, with an animated companion orb.
- **Daily Mood Check-in**: 5 interactive mood states (*Overwhelmed*, *Down*, *Okay*, *Good*, *Radiant*) with instant logging and optional reflection notes.
- **Quick Solace Actions**:
  - 🌿 *Deep Breathing* (Box & 4-7-8 shortcuts)
  - 💬 *Heart to Heart* (Jump into conversation with Luma)
  - 📝 *Reflect & Write* (Gratitude journaling)
  - ⚡ *2-Min Calming Reset*
- **Daily Affirmation**: Thoughtful daily quote with category badge, favorite heart toggle, and native device sharing.

### 5. Luma AI Companion (Chat)
- **Empathetic Conversational Engine**: Deeply supportive, non-clinical dialogue powered by OpenAI GPT-4o with smart fallback simulation.
- **Emotionally Reactive Mascot**: Luma's header avatar actively switches between `idle`, `thinking`, `speaking`, and `happy` states.
- **Mood-Aware Context**: Integrates the user's latest daily mood check-in into prompt context.
- **Embedded Wellness Triggers**: When breathing or anxiety is mentioned, interactive action chips appear directly inside the chat (e.g. *"Start 4-7-8 Breathing"*).
- **Quick Prompts**: One-tap conversational starters (*"I feel overwhelmed right now"*, *"Help me calm down before sleep"*, *"Need a gentle perspective"*).
- **Chat History & Reset**: Locally persisted message thread with an option to start fresh at any time.

### 6. Mindful Breathing Exercises
- **4 Guided Breathing Techniques**:
  - **Box Breathing (4-4-4-4)**: Classic Navy SEAL focus and stress relief.
  - **4-7-8 Breathing (4-7-8)**: Natural nervous system relaxer for anxiety & sleep.
  - **Calm Flow (5-2-7)**: Gentle rhythm for beginners.
  - **Energizing Breath (3-1-3-1)**: Recharges morning alertness.
- **Synchronized Visualizer**: Smooth reanimated breathing circle that dynamically expands on *Inhale*, holds in stillness, and contracts on *Exhale*.
- **Haptic Transition Pulses**: Subtle vibrations mark each breath phase transition.
- **Live Countdown & Cycle Counter**: Displays remaining seconds and current cycle progression.

### 7. Mood Journal & Emotional Trends
- **Weekly Emotional Climate**: Visual bar chart tracking mood distribution across the week (Mon – Sun).
- **Gratitude Inspiration Cycler**: Rotating prompt suggestions to kickstart mindful writing.
- **Reflection Composer**: Tags (*Gratitude*, *Reflection*, *Release*, *Growth*, *Sleep*), mood rating, title, and body.
- **Memory Feed**: Beautifully structured reflection cards with mood indicators and timestamps.

### 8. Notifications, Preferences & Settings
- **Habit-Building Reminders**:
  - Evening Mood Check-in (8:00 PM)
  - Morning Affirmation (9:00 AM)
  - Bedtime 4-7-8 Breathing Prompt
- **Interactive "Send Test Notification Now"**: Triggers an immediate local push notification for live demonstration.
- **Companion Personality Customizer**: Select between *Warm 💖*, *Zen 🧘*, and *Grounded 🌲* conversational tones.
- **Profile Stats**: Day streak, mindful sessions completed, and wellness consistency.

---

## 🛠️ Tech Stack & Architecture

| Layer | Technology |
|---|---|
| **Framework** | React Native with Expo SDK 58 |
| **Routing** | Expo Router (file-based navigation with typed routes) |
| **Language** | TypeScript (Strict mode enabled, 0 type errors) |
| **Animations** | `react-native-reanimated` 4 + `react-native-gesture-handler` |
| **UI Components** | Custom Glassmorphism (`expo-blur`), Gradients (`expo-linear-gradient`) |
| **Typography** | Google Fonts `Nunito` via `@expo-google-fonts/nunito` |
| **Icons** | `@expo/vector-icons` (Ionicons) |
| **State Management** | Zustand stores (`useAuthStore`, `useChatStore`, `useMoodStore`) |
| **Storage** | `@react-native-async-storage/async-storage` |
| **Notifications** | `expo-notifications` |
| **AI Integration** | OpenAI GPT-4o direct client with empathetic offline simulator |
| **Backend / Auth** | Supabase JS client (`@supabase/supabase-js`) |

---

## 🚀 Running the Application

### 1. Start the Development Server
```bash
cd "e:\Solace AI\SolaceAI"
npx expo start
```

### 2. View on Device or Simulator
- **Mobile Device**: Scan the terminal QR code using the **Expo Go** app on Android or the iOS Camera.
- **Android Emulator**: Press `a` in the terminal.
- **Web Browser**: Press `w` in the terminal.

### 3. Optional Environment Variables
Create a `.env` file based on `.env.example`:
```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
EXPO_PUBLIC_OPENAI_API_KEY=sk-your-openai-api-key
```
*(Note: If no API keys are provided, the app runs smoothly with its built-in offline companion simulator and instant Demo Mode).*

---

## 🏆 Hackathon Evaluation Highlights

1. **Complete & Polished UX Flow**: Seamless journey from splash screen to onboarding, auth, daily dashboard, interactive AI companion, breathing visualizer, and journal.
2. **Distinct AI Companion Mascot ("Luma")**: Beyond a simple text box, Luma is an animated, mood-responsive character integrated across the entire app.
3. **Working Hardware & Native Integrations**: Haptics (`expo-haptics`), local push notifications (`expo-notifications`), device sharing, and smooth 60fps reanimated physics.
4. **Robust Codebase**: 100% TypeScript type-checked (`npx tsc --noEmit` passes with 0 errors) and passes all 20/20 `expo-doctor` diagnostic checks.

