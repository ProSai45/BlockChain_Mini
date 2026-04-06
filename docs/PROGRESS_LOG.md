# Progress Log

## 2026-04-05

### Phase 0 completed

- Read and extracted the PRD from [PRD.md](/Users/sudharshan/Desktop/PES/SEM 6/Blockchain/Project/PRD.md).
- Confirmed the alternate filename mentioned in the task is not present; documented `PRD.md` as the sole source of truth.
- Created the required repository structure for contracts, migrations, tests, docs, and the future frontend workspace.
- Added:
  - [README.md](/Users/sudharshan/Desktop/PES/SEM 6/Blockchain/Project/README.md)
  - [docs/PRD_CHECKLIST.md](/Users/sudharshan/Desktop/PES/SEM 6/Blockchain/Project/docs/PRD_CHECKLIST.md)
  - [docs/IMPLEMENTATION_PLAN.md](/Users/sudharshan/Desktop/PES/SEM 6/Blockchain/Project/docs/IMPLEMENTATION_PLAN.md)
  - [docs/ARCHITECTURE.md](/Users/sudharshan/Desktop/PES/SEM 6/Blockchain/Project/docs/ARCHITECTURE.md)
  - [docs/TEST_PLAN.md](/Users/sudharshan/Desktop/PES/SEM 6/Blockchain/Project/docs/TEST_PLAN.md)
  - [docs/DEMO_GUIDE.md](/Users/sudharshan/Desktop/PES/SEM 6/Blockchain/Project/docs/DEMO_GUIDE.md)

### Phase 1 completed scope

- Added [contracts/EarlySupporterReward.sol](/Users/sudharshan/Desktop/PES/SEM 6/Blockchain/Project/contracts/EarlySupporterReward.sol) with:
  - content enum, constants, storage, events, and custom errors
  - content registration
  - read functions for content details, supporters, support status, positions, payouts, and content count
- Added initial Truffle test coverage in [test/EarlySupporterReward.registration.test.js](/Users/sudharshan/Desktop/PES/SEM 6/Blockchain/Project/test/EarlySupporterReward.registration.test.js).

### Decisions recorded

- Content IDs start at `1` rather than `0`.
- `getContent` returns a `settled` boolean because Section 8.6 requires it even though the sample interface omits it.
- `getSupporterPosition` returns `0` when a wallet has not supported.

### Pending validation

- None for Phase 1.

### Validation completed

- Installed local project dependencies with `npm install`.
- Added a pinned local `solc@0.8.20` package and updated [truffle-config.js](/Users/sudharshan/Desktop/PES/SEM 6/Blockchain/Project/truffle-config.js) to compile offline with optimizer + `viaIR`.
- Ran `npm run compile` successfully.
- Ran `npm test` successfully against local Ganache.
- Current automated result: `5 passing` in the Phase 1 registration suite.

### Remaining phases

- Phase 2: support flow and 20-wallet cap
- Phase 3: viral trigger and settlement
- Phase 4: contract hardening
- Phases 5-9: frontend, demo polish, and final documentation

## 2026-04-05

### Phase 2 completed

- Implemented `supportContent` in [contracts/EarlySupporterReward.sol](/Users/sudharshan/Desktop/PES/SEM 6/Blockchain/Project/contracts/EarlySupporterReward.sol).
- Enforced:
  - exact `0.01 ETH`
  - duplicate prevention per content item
  - strict supporter arrival order
  - `MAX_SUPPORTERS = 20`
- Added support-flow tests in [test/EarlySupporterReward.support.test.js](/Users/sudharshan/Desktop/PES/SEM 6/Blockchain/Project/test/EarlySupporterReward.support.test.js).

### Validation completed

- Ran `npm run compile` successfully after the Phase 2 contract edit.
- Ran `npm test` successfully against local Ganache.
- Current automated result: `11 passing` across Phase 1 and Phase 2 suites.

### Remaining scope

- Phase 3: creator-only viral trigger, settlement tracking, and deterministic payout distribution
- Phase 4: contract hardening
- Phases 5-9: frontend, demo polish, and final documentation

### Phase 3 completed

- Added `markViral` with:
  - creator-only access
  - zero-supporter rejection
  - one-time settlement enforcement
  - payout tracking
  - deterministic payout calculation with earliest-supporter remainder preference
- Added [contracts/EarlySupporterRewardHarness.sol](/Users/sudharshan/Desktop/PES/SEM 6/Blockchain/Project/contracts/EarlySupporterRewardHarness.sol) to verify the PRD remainder branch in tests.
- Added settlement coverage in [test/EarlySupporterReward.viral.test.js](/Users/sudharshan/Desktop/PES/SEM 6/Blockchain/Project/test/EarlySupporterReward.viral.test.js).

### Phase 4 completed

- Contract acceptance coverage now includes:
  - registration success/failure
  - support success/failure
  - duplicate protection
  - supporter ordering
  - 20-wallet cap
  - 21st rejection
  - creator-only settlement
  - zero-supporter rejection
  - payout totals
  - remainder rule
  - post-settlement support rejection
  - double viral rejection
- Current automated result: `17 passing`.

### Phases 5-8 completed

- Added a Vite + React + `ethers` frontend in `client/`.
- Added wallet connect, wrong-network handling, content registration UI, content dashboard, detail page, support flow, supporter ordering, rank badges, settlement summary, event timeline, and demo panel.
- Synced the deployed contract artifact into `client/src/abi/EarlySupporterReward.json`.
- Verified the frontend builds successfully and the Vite dev server boots on `127.0.0.1:5173`.

### Phase 9 completed

- Added deterministic startup scripts:
  - `npm run ganache`
  - `npm run sync:abi`
  - `npm run client:dev`
  - `npm run client:build`
- Updated README and demo documentation for Ubuntu/Linux and MetaMask setup.
- Revalidated the final scripted flow with:
  - `npm run ganache`
  - `npm run migrate:reset`
  - `npm test`
  - `npm run sync:abi`
  - `npm run client:build`
