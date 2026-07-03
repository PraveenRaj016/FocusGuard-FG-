 FocusGuard: Personal Timetable & Screen Time Alert App
FocusGuard is a privacy-respecting, offline-first Android application designed to help final-year students manage their schedules, audit screen time, and maintain focus while preparing for academic and career milestones. 
The application integrates customizable weekly timetables with Android's system-level usage statistics to monitor distractions, enforce schedule discipline, and provide automated daily coaching.
---
## 🚀 Key Features
- **Real-Time Timetable Monitoring**: Detects current scheduled tasks (e.g., SSC CGL, Cybersecurity, NXT Wave, College) and updates live progress count.
- **System-Level Screen Time Audit**: Polls app usage stats from Android's `UsageStatsManager` and highlights distracting vs. productive screen time.
- **Enforced Study Blocks**: Warns you with high-priority notifications if you access blacklisted/distraction apps (e.g., Instagram, YouTube) during active study blocks.
- **Exam Week Mode**: Toggles alternative routines, scaling back study targets to focus 70% on college exams, 20% on light SSC revision, and 10% on backup technical courses.
- **Sleep & Task Reminders**: Reminds you to wrap up technical assignments by 9:30 PM and triggers bedtime winding-down alerts after 10:30 PM.
- **Coaching & Analytics**: Computes daily consistency percentages, scores distraction categories (Low, Medium, High), and drafts suggestions to optimize tomorrow's routine.
---
## 🛠️ Tech Stack & Architecture
- **Language**: Kotlin
- **UI Toolkit**: Jetpack Compose (Declarative Material 3 Dark Obsidian Theme)
- **Local DB**: Room Database (SQLite) with pre-populated schedules
- **Configurations Cache**: Jetpack Preferences DataStore
- **Background Engine**: WorkManager (15-min periodic coroutine worker)
- **Service Integration**: Android OS `UsageStatsManager` API
- **Design Pattern**: MVVM (Model-View-ViewModel) with repository separation
---
## 📁 Project Structure
```text
FocusGuard/
├── app/
│   ├── src/
│   │   └── main/
│   │       ├── AndroidManifest.xml (Permissions & Services registration)
│   │       ├── java/com/focusguard/app/
│   │       │   ├── MainActivity.kt (Runtime checks & UI Host)
│   │       │   ├── FocusGuardApp.kt (Notification channels & WorkManager setup)
│   │       │   ├── data/
│   │       │   │   ├── model/Models.kt (Room Entity classes)
│   │       │   │   ├── db/
│   │       │   │   │   ├── Daos.kt (Room DAO interfaces)
│   │       │   │   │   └── AppDatabase.kt (Room DB & Pre-populate Routine Callback)
│   │       │   │   ├── pref/UserPreferences.kt (DataStore Manager)
│   │       │   │   └── repository/FocusRepository.kt (Data Source Hub)
│   │       │   ├── receiver/BootReceiver.kt (Re-schedule on boot receiver)
│   │       │   ├── worker/FocusMonitorWorker.kt (Periodic usage limits evaluator)
│   │       │   ├── util/NotificationHelper.kt (Dispatches system notifications)
│   │       │   └── ui/
│   │       │       ├── Navigation.kt (App routing and bottom navigation bar)
│   │       │       ├── theme/ (Color palette, typography, and styling)
│   │       │       └── screens/ (Dashboard, Screen Time, Timetable, Alerts, Reports)
│   │       └── res/ (Strings, Backup XML configs, styling resources)
│   └── build.gradle.kts (App build rules & dependencies)
├── gradle/
│   ├── libs.versions.toml (Version catalog file)
│   └── wrapper/gradle-wrapper.properties (Gradle distribution rules)
├── build.gradle.kts (Project-level configuration)
├── settings.gradle.kts (Gradle project hierarchy)
└── gradle.properties (JVM heap & compiler flags)
```
---
## 📥 Setup and Installation
### Prerequisites
- **Android Studio** (Hedgehog 2023.1.1 or higher recommended).
- **JDK 17** configured in Android Studio.
- **Android SDK 26+** (Oreo or later) on your test device or emulator.
### Import Instructions
1. Clone or download this project directory.
2. Launch Android Studio and click **Open**.
3. Choose the project root directory `FocusGuard`.
4. Wait for Android Studio to initialize Gradle dependencies (this will download Gradle `8.5` automatically based on the wrapper settings).
5. Click the green **Run** button to launch it on your emulator or physical device.
### Granting Permissions
To enable app usage tracking, FocusGuard needs system permission:
1. Upon first startup, the app will show a **Usage Access Required** screen.
2. Click **Grant Permission in Settings**.
3. Locate **FocusGuard** in the list, click it, and toggle **Allow usage tracking** to ON.
4. Return to the app; it will automatically load your dashboard!
---
## 🔒 Privacy & Offline First
FocusGuard respects user privacy. The application is completely **offline-first**:
- No network requests are made.
- No analytics or telemetry is transmitted.
- All screen-time stats remain sandbox-isolated within your local Room Database and Preferences DataStore.
