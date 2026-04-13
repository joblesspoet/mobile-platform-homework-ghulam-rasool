# mobile-platform-homework-[first-last]

A 3-screen React Native app where the core experience is an anchored agent chat that navigates and controls UI through a validated, auditable command pipeline. Agent is local/mocked — no API key required to run.

---

## Setup

### Prerequisites
- Node 18+, Ruby 3.1+ (iOS), Java 17+ (Android)
- Xcode 15+ / Android Studio Hedgehog+
- CocoaPods (`gem install cocoapods`)

### Install

```bash
git clone https://github.com/[you]/mobile-platform-homework-[first-last]
cd mobile-platform-homework-[first-last]
npm install
```

### iOS

```bash
cd ios && pod install && cd ..
npx react-native run-ios
```

### Android

```bash
npx react-native run-android
```

No `.env` or API key needed. Agent runs entirely on-device.

---

## Architecture (TL;DR)

Three screens (Home, Explore, Profile) share a Zustand store. A persistent bottom-sheet flyout hosts the agent chat. User input is matched by a local `AgentMatcher` (intent map → structured command) — no network call, fully deterministic. Each command passes through `CommandRouter` (allowlist → schema validate → confirm rules → logger) before `CommandExecutor` touches state. `setPreference` and `exportAuditLog` surface a `ProposedActionCard` requiring explicit user confirmation before execution. The activity log is written to disk via a custom native module (Swift/Kotlin) — no third-party filesystem lib. Navigation is React Navigation tab + stack.

---

## Key Decisions

- **Mock agent over live LLM**: graders run this cold in 5 minutes — an API key requirement is a run-killer; deterministic responses also make the command pipeline testable with zero flakiness
- **CommandRouter as pure pipeline**: agent never writes state directly; every side-effect is gated — auditability is trivial, behavior is testable in isolation
- **Intent map pattern for agent**: `AgentMatcher` maps keyword patterns to `{command, params}` — simple, transparent, easy to extend without touching router logic
- **Zustand over Redux**: single store file; app state is simple enough that reducers would add noise
- **Bare RN over Expo**: custom Swift/Kotlin native module required; Expo managed workflow would need ejecting anyway
- **`@gorhom/bottom-sheet` for flyout**: handles gesture conflicts with scroll views that a custom modal would cost days to replicate
- **Confirmation whitelist, not blacklist**: only `setPreference` and `exportAuditLog` require confirmation — read-like commands execute immediately to keep UX fast
- **ProposedActionCard is blocking**: no further agent input until resolved — prevents race conditions on rapid sequential commands
- **CONTEXT.md drives agent fallback copy**: unknown inputs return a grounded "I can help with X, Y, Z" — agent never invents capabilities
- **One Jest test on CommandRouter**: this is the single critical invariant; if the router breaks, agent safety breaks

---

## One Meaningful Test

`__tests__/CommandRouter.test.ts` proves three invariants:
1. A command not in the allowlist is rejected with reason `"not_in_allowlist"` and logged
2. `navigate` with `screen: "invalid_screen"` fails schema validation with `"invalid_params"`
3. `setPreference` without user confirmation returns `PENDING_CONFIRMATION`, never `EXECUTED`

These cover the full safety contract: unknown commands blocked, bad params blocked, state changes gated.

---

## Demo Script

1. Open app → tap agent button (bottom right) → flyout opens
2. Type "What can you do?" → agent responds with grounded capability list
3. Type "Take me to Explore" → agent proposes `navigate(explore)` → app navigates
4. Type "Filter by newest" → `applyExploreFilter({filter:"newest"})` executes → list updates
5. Type "Turn on dark mode" → `setPreference(theme, dark)` → ProposedActionCard appears → confirm → Profile toggle flips
6. Open Profile → Activity Log shows all executed + rejected commands with timestamps
7. Tap "Export Log" → native module writes JSON to device Documents folder

---

## AI Disclosure

| Tool | Used for |
|---|---|
| Claude (claude.ai) | Planning: CommandRouter pipeline design, CONTEXT.md golden paths, README structure |
| Copilot (VS Code) | Boilerplate: navigation wiring, Zustand slice shape, Swift bridge `.m` skeleton |

**What I wrote/decided:** All CommandRouter logic + validation rules, confirmation policy, AgentMatcher intent map, native module (Swift + Kotlin), ProposedActionCard UX, test assertions, CONTEXT.md. AI accelerated typing — zero architecture decisions delegated.

---

## Next Steps (1–2 more days)

- **Web portal + deep links**: `permissionapp://explore?filter=newest`, `permissionapp://flyout?prompt=...` — URL scheme in Info.plist/AndroidManifest, parsed in `RootNavigator` via `Linking.addEventListener`
- **Swap mock agent for live LLM**: `AgentMatcher` → Claude tool-calling; router contract stays identical — the seam is already clean
- **Command undo**: log stores pre-command state snapshots; "undo last action" becomes a first-class command
- **Streaming responses**: SSE for perceived speed once live LLM is wired
- **E2E test (Detox)**: automate the demo script as a regression suite

---

## Submission Checklist

- [ ] Repo named `mobile-platform-homework-<first-last>` and default branch is `main`
- [ ] README includes Setup commands for iOS + Android
- [ ] README word count ≤ 500 (excluding commands/checkboxes)
- [ ] `agent/CONTEXT.md` included
- [ ] `artifacts/decisions.md` included (≤ 400 words)
- [ ] `artifacts/architecture.(png|md)` included
- [ ] `artifacts/demo-ios.mp4` and `artifacts/demo-android.mp4` included
- [ ] One meaningful test included and described
- [ ] AI disclosure included (tools used + how + what was yours)