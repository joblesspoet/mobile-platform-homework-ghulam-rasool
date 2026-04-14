# Permission Mobile Agent App

A secure, agent-driven mobile interface for the Permission.io Lead challenge. This app features a deterministic command pipeline, audit logging, and custom native modules for secure data persistence.

## Setup & Running

This project uses **custom native modules**. To access native logging and filesystem features, follow these steps:

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Run on iOS**:
   ```bash
   npx expo run:ios
   ```
3. **Run on Android**:
   ```bash
   npx expo run:android
   ```
4. **Development (Expo Go)**:
   ```bash
   npx expo start
   ```
   *Note: Native filesystem calls default to dummy mock behavior in Expo Go.*

5. **Run tests**:
   ```bash
   npm test
   ```

## Architecture

I built a **Deterministic Command Pipeline** to ensure the agent never performs unvalidated actions:
- **AgentMatcher**: A regex-based intent parser that maps natural language to a strictly defined command schema.
- **CommandRouter**: A pure security layer using **Valibot** for schema validation and an allowlist to block unauthorized execution.
- **CommandExecutor**: The single bottleneck where validated commands trigger store mutations, navigation, or native side-effects.

## Security & Persistence

- **ProposedActionCard**: Sensitive actions (like theme changes or log exports) require explicit user confirmation before the executor is triggered.
- **ActivityLogger Module**: I implemented a custom Expo module in **Swift** and **Kotlin** to handle direct filesystem writes, bypassing the need for third-party file libraries and satisfying the native code requirement.

## Deep Linking (Stretch Goal)

The app supports the `mobileplatformhomework://` scheme to trigger internal states externally.

- **Formats**: 
  - **Dev Build**: `mobileplatformhomework://<path>?<params>`
  - **Expo Go**: `exp://<your-ip>:8081/--/<path>?<params>`
- **Internal Handling**:
  - `/explore?filter=popular`: Uses `useGlobalSearchParams` in `explore.tsx` to sync with the Zustand store.
  - `/agent?prompt=...`: Handled by `app/agent.tsx`, which opens the `AgentFlyout` via the global store and pre-fills the input message.
- **Testing**: Use `npx uri-scheme open "..."` for Dev Builds or `xcrun simctl openurl booted "..."` for Expo Go. A standalone [portal.html](file:///Users/joblesspoet/mobile-platform-homework/portal.html) is also included for browser-based testing.

## One Meaningful Test

The test in `agent/__tests__/CommandRouter.test.ts` is the project's safety baseline. It verifies that the router correctly catches malformed parameters, blocks unauthorized commands, and identifies sensitive operations that require a confirmation UI.

## Submission Checklist

- [x] Repo named mobile-platform-homework-jobless-poet and default branch is main
- [x] README includes Setup commands for iOS + Android
- [x] README word count ≤ 500 (excluding commands/checkboxes)
- [x] agent/CONTEXT.md included
- [x] artifacts/decisions.md included (≤ 400 words)
- [x] artifacts/architecture.md included
- [ ] artifacts/demo-ios.mp4 and artifacts/demo-android.mp4 included (user will add)
- [x] One meaningful test included and described
- [x] AI disclosure included

## AI Disclosure

- **Tools**: Antigravity (Gemini Flash3) and Claude Sonnet 4.6, Opus 4.6.
- **Usage**: Scaffolding basic component structure and debugging native module bridge registration.
- **Workflow**: I designed the core pipeline architecture (Router/Executor/Matcher) and manually implemented the Swift/Kotlin filesystem logic. AI was used primarily for boilerplate generation and refining the bottom-sheet scrolling logic.
- **Human Decisions**: I decided on a stateless router to make safety logic independently testable and chose a local regex matcher to avoid external API dependencies during the evaluation. I also decided to use a bottom sheet for the agent flyout to provide a more native feel. Main thing I wants to highlight is I used free version of Antigravity and Cluade reason behind i to let you know when you work on free version you cand face lot of issues o each single file code reviewed be myself and I also covered the lot of issue while in actionshett scroll to index issue and many more. Paid version have capbility to complete these tasks in one go. Also the native moudles written and integrated by I I also reviewed and tested each single file code.
