# Implementation Plan

## Phase map

### Phase 0: setup and planning

- Read the PRD and extract a visible implementation checklist.
- Create the root project structure and documentation set.
- Prepare Truffle config, migrations layout, and frontend workspace placeholders.

Exit criteria:
- Docs exist and map directly to PRD scope.
- Repository layout is ready for contract and frontend work.

### Phase 1: contract core storage and registration

- Implement contract enum, constants, content storage, errors, events, and registration.
- Implement read functions needed by early tests and later UI integration.
- Add and run registration-focused tests.

Exit criteria:
- Contract compiles.
- Registration and read-path tests pass.

### Phase 2: support flow

- Implement `supportContent`.
- Enforce fixed ETH amount, duplicate prevention, strict ordering, and 20-wallet cap.
- Expose any missing support-related read helpers required by UI and tests.

Exit criteria:
- Support tests pass for happy path and all required failure cases.

### Phase 3: viral settlement

- Implement creator-only `markViral`.
- Add deterministic payout calculation with remainder-to-earliest logic.
- Record settlement data and payout amounts.

Exit criteria:
- Viral settlement tests pass, including one-time settlement and full-pool distribution.

### Phase 4: contract hardening

- Consolidate complete Truffle coverage for all PRD acceptance criteria.
- Improve test readability and fixture helpers for demo explanation.

Exit criteria:
- Full contract test suite passes cleanly on Ganache.

### Phase 5: frontend skeleton

- Initialize Vite React app with `ethers`.
- Add wallet connect, network handling, layout shell, and contract config integration.
- Add global loading/success/error messaging patterns.

Exit criteria:
- Frontend boots locally and connects to MetaMask safely on Ganache.

### Phase 6: content creation and listing UI

- Implement create-content form and dashboard listing.
- Read all content items from the contract and refresh after writes.

Exit criteria:
- Content creation and listing work end-to-end from the UI.

### Phase 7: support flow UI

- Implement support action and exact ETH payment flow.
- Show supporter count, pool size, supporter order, current user status, and rank.

Exit criteria:
- Support flow works and contract order is reflected in the UI.

### Phase 8: viral UI and demo polish

- Implement creator-only viral action and settlement summary.
- Add event timeline, demo panel, earlyness badges, and fairness/payout preview if stable.

Exit criteria:
- Full creator/supporter demo works cleanly from the UI.

### Phase 9: final documentation and demo guide

- Finalize README, architecture, test plan, and Ubuntu/Linux demo instructions.
- Verify the documented end-to-end flow using Ganache, Truffle, MetaMask, and the frontend.

Exit criteria:
- A reviewer can reproduce the demo from docs alone.

## Dependencies between phases

- Phase 1 must be stable before support logic.
- Phase 2 must be stable before settlement logic.
- Phase 4 must be complete before frontend work starts.
- Frontend polish cannot block mandatory smart contract acceptance criteria.

## Current notes

- `PRD.md` is the available source document in the repo and is treated as authoritative.
- The contract will use a single-contract architecture exactly as recommended by the PRD.
- The frontend will remain deferred until Phase 5 to preserve the contract-first workflow required by the PRD.
- Truffle is pinned to the local `solc` package to keep compilation reproducible without remote compiler fetches.
