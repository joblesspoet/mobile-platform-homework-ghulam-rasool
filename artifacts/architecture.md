# Architecture Overview

The app is built around a secure, tri-stage command pipeline designed to make the agent's actions predictable and auditable.

```mermaid
graph TD
    User([User Input]) --> Matcher[AgentMatcher]
    Matcher -->|Intent + Params| Router[CommandRouter]
    Router -->|Allowlist/Schema| Policy{Policy Check}
    
    Policy -- Invalid --> Failed[Activity Log: FAILED]
    
    Policy -- Sensitive --> UI[ProposedActionCard]
    UI -- Deny --> Rejected[Activity Log: REJECTED]
    UI -- Allow --> Executor[CommandExecutor]
    
    Policy -- Safe --> Executor
    Executor -->|Action| Store[Zustand Store]
    Executor -->|Persist| Native[ActivityLogger Native Module]
```

## Core Components

- **AgentMatcher**: A deterministic regex-based parser. I chose this over a live LLM to ensure the app works out-of-the-box without API keys.
- **CommandRouter**: A pure security layer. It uses **Valibot** for schema validation and determines if an action requires explicit user confirmation.
- **CommandExecutor**: The single point of entry for side-effects. It handles navigation via `expo-router` and coordinates with the native logging module.
- **ActivityLogger**: A custom Expo module. I wrote the Swift and Kotlin logic to handle direct filesystem persistence for the activity logs.
