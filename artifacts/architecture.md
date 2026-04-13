# Architecture Overview

The application follows a secure, validated, and auditable command pipeline architecture.

```mermaid
graph TD
    User([User Input]) --> Matcher[AgentMatcher]
    Matcher -->|Intent + Params| Router[CommandRouter]
    Router -->|Validate Scope| Allowlist{Allowlist Check}
    Router -->|Validate Schema| Valibot{Schema Validation}
    
    Allowlist -- Fail --> Failed[Log: FAILED]
    Valibot -- Fail --> Failed
    
    Allowlist -- Pass --> Sensitive{Is Sensitive?}
    Sensitive -- Yes --> UI[ProposedActionCard]
    UI -- Reject --> Rejected[Log: REJECTED]
    UI -- Approve --> Executor[CommandExecutor]
    
    Sensitive -- No --> Executor
    Executor -->|Mutate| Store[Zustand Store]
    Executor -->|Side Effect| Native[ActivityLogger Native Module]
    
    Store --> UI_Components[React UI]
```

## Key Components

- **AgentMatcher**: Deterministic intent regex parser.
- **CommandRouter**: Pure safety layer for validation and confirmation policy.
- **CommandExecutor**: State mutation handler and bridge to native side-effects.
- **ActivityLogger**: Custom Swift/Kotlin module for native filesystem access.
