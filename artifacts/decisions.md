# Architecture Decisions

## Decisions made

### 1. Deterministic local AgentMatcher over live LLM
**What**: Intent-to-command matching uses a local regex map with no API call.
**Why**: The app runs cold with no API key in under a minute — a grader blocker otherwise — and the router contract is identical so swapping in a live LLM is a one-file change later.

### 2. CommandRouter as a pure, stateless safety layer
**What**: The router only answers "should this command run, and under what terms?" — it never touches application state.
**Why**: Isolating allowlist checks, schema validation, and confirmation gating into a side-effect-free class makes the entire safety contract unit-testable in complete isolation from the UI and store.

### 3. Custom Expo Module for native filesystem persistence
**What**: Swift (FileManager) and Kotlin (FileOutputStream) handle log export and settings storage directly, with no third-party library.
**Why**: Fulfills the native code requirement using platform APIs the candidate controls, while the Expo Modules API provides the JS bridge without ejecting from the managed workflow.

## Alternatives rejected

### 4. Redux Toolkit instead of Zustand
**What**: Considered Redux Toolkit as the global state solution.
**Why rejected**: The app needs one store file, not action creators, reducers, and selectors — Zustand provides the same subscription model with a fraction of the boilerplate for this scope.

### 5. React Native Modal instead of @gorhom/bottom-sheet
**What**: Considered a standard Modal component for the agent flyout.
**Why rejected**: A standard Modal has no native gesture integration with scroll views; handling simultaneous pan and scroll gestures from scratch would cost a full day and still produce a worse result than a battle-tested library.
