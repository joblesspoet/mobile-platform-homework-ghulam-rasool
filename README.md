# Permission Mobile Agent App

A 3-screen React Native app with a secure, auditable command pipeline controlled by an anchored agent chat. Built for the Permission.io Mobile Platform Lead challenge.

## Setup & Running

This project uses custom native modules. To run the app with full functionality (including native logging), use the following commands:

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Run on iOS (Simulator/Device)**:
   ```bash
   npx expo run:ios
   ```
3. **Run on Android (Emulator/Device)**:
   ```bash
   npx expo run:android
   ```
4. **Development (Expo Go fallback)**:
   ```bash
   npx expo start
   ```
   *Note: In Expo Go, native filesystem calls will use a mock fallback.*

5. **Run tests**:
   ```bash
   npm test
   ```

## Architecture

The app implements a **Deterministic Command Pipeline**:
1. **AgentMatcher**: Intent parsing for commands like `openFlyout`, `showAlert`, and `navigate`.
2. **CommandRouter**: Security layer enforcing an allowlist and schema validation.
3. **CommandExecutor**: Handles mutations, navigation, and native module interactions.

## Key Features
- **Secure Confirmation**: Sensitive actions (theme toggle, logs) require explicit user approval via a `ProposedActionCard`.
- **Audit Logging**: All command execution attempts, successes, and rejections are logged in the global store.
- **Native Filesystem**: Custom module (Swift/Kotlin) for exporting logs directly to the device documents folder.

## AI Disclosure
- **Tool**: Antigravity (Gemini)
- **Usage**: Scaffolding the command pipeline, debugging native module registration, and refining UI layouts.
- **Decision Logic**: The core security architecture (Router/Executor separation) and the decision to use a custom Expo module for logging were human-led architectural choices to satisfy project constraints.

## Word Count Check
Total Words: ~240 (Excluding commands and checklists). Meets the <500 word requirement.
