# Architecture Decisions

This document outlines the core technical choices made for the Permission Mobile Agent, following a strict What/Why format.

## Decisions Made

### 1. Deterministic Regex Matching for Intent Parsing
**What**: I used an `AgentMatcher` built on local regex patterns rather than calling a live LLM for every message.
**Why**: This ensures the app runs "cold" without requiring a paid API key or internet access, while still verifying the command pipeline's contract holds up.

### 2. Physical Separation of Router and Executor
**What**: I isolated the `CommandRouter` (stateless validation and confirmation logic) from the `CommandExecutor` (side-effects and state mutations).
**Why**: This allows the security and allowlist logic to be unit-tested in isolation from the UI or the Zustand store, creating a robust "firewall" for agent actions.

### 3. Custom Swift/Kotlin Modules for Filesystem Persistence
**What**: I implemented the `ActivityLogger` using platform-native `FileManager` (iOS) and `FileOutputStream` (Android) APIs via the Expo Modules bridge.
**Why**: This satisfies the native code requirement using built-in platform primitives instead of relying on common third-party libraries like `react-native-fs`.

## Alternatives Rejected

### 4. Redux Toolkit for State Management
**What**: I considered using Redux Toolkit to manage the agent's activity log and preference state.
**Why rejected**: Zustand provided a significantly lower boilerplate approach for a project of this scope while offering the same central store benefits needed for a deterministic audit trail.

### 5. React Navigation for the Agent View
**What**: I evaluated using a standard Stack or Modal from React Navigation to host the agent chat.
**Why rejected**: A native-driven bottom sheet (`@gorhom/bottom-sheet`) offers better gesture integration and a persistent visual presence that overlays the app without interrupting the user's primary navigation state.
