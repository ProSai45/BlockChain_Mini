# PRD Implementation Checklist

Source of truth: [PRD.md](/Users/sudharshan/Desktop/PES/SEM 6/Blockchain/Project/PRD.md)

## Phase 0

- [x] Extract functional requirements, constraints, constants, states, events, errors, view functions, and demo requirements from the PRD.
- [x] Scaffold repository structure for contracts, migrations, tests, client, docs, and root config.
- [x] Initialize the required documentation set.
- [x] Create a phased implementation plan tied to PRD requirements.

## Phase 1

- [x] Add `EarlySupporterReward.sol` with Solidity `^0.8.20`.
- [x] Define `ContentState`, constants, storage, events, and custom errors.
- [x] Implement content registration with sequential IDs.
- [x] Implement Phase 1 read functions: `getContent`, `getSupporters`, `hasSupported`, `getSupporterPosition`, `getPayout`, `getContentCount`.
- [x] Add registration and read-path tests.
- [x] Compile contract successfully.
- [x] Run Phase 1 tests successfully.

## Phase 2

- [x] Enforce exact `SUPPORT_AMOUNT`.
- [x] Record supporters in strict arrival order.
- [x] Prevent duplicate support.
- [x] Enforce `MAX_SUPPORTERS = 20`.
- [ ] Reject support for missing content and settled content.
- [x] Add tests for exact amount, wrong amount, duplicate support, order, and 21st rejection.

## Phase 3

- [x] Add creator-only viral trigger.
- [x] Reject viral trigger for missing content, settled content, and zero supporters.
- [x] Implement deterministic payout with remainder-to-earliest rule.
- [x] Record payout amounts and settlement timestamp.
- [x] Emit settlement events and ensure no ETH remains trapped in the normal flow.
- [x] Add payout and settlement tests.

## Phase 4

- [x] Harden the full Truffle test suite for all smart contract acceptance criteria.
- [x] Make test descriptions readable for demo use.

## Phase 5

- [x] Create React + Vite frontend workspace.
- [x] Add MetaMask connection flow.
- [x] Add wrong-network detection for chain ID `1337`.
- [x] Add global status/loading/error handling.

## Phase 6

- [x] Implement content registration UI.
- [x] Implement content listing/dashboard UI.
- [x] Refresh data after content creation.

## Phase 7

- [x] Implement support flow UI with exact ETH value.
- [x] Show supporter count, pool size, wallet order, and current wallet support status.
- [x] Show support rank / earlyness badge.
- [x] Surface duplicate support and 21st rejection clearly.

## Phase 8

- [x] Implement creator-only viral trigger UI.
- [x] Show settlement summary and payout receipt details.
- [x] Add event timeline and demo panel.
- [x] Add payout preview / fairness panel if it does not destabilize the core flow.

## Phase 9

- [x] Finalize Ubuntu/Linux setup instructions.
- [x] Finalize Ganache, Truffle, frontend, and MetaMask demo steps.
- [x] Validate full end-to-end reviewer flow from zero to demo.

## Explicit PRD decisions

- [x] `PRD.md` is used as the sole source of truth because `Early_Supporter_Reward_DApp_PRD.md` is not present in the workspace.
- [x] Content IDs are `1`-based to make existence checks explicit and demo output easier to read.
- [x] `getContent` returns an explicit `settled` boolean in addition to the recommended tuple so Section 8.6 is satisfied directly.
- [x] Supporter positions are `1`-based; `0` means the wallet has not supported that content.
- [x] Truffle uses a pinned local `solc@0.8.20` path plus optimizer/`viaIR` because the PRD-required `getContent` tuple is wide and remote compiler downloads are unreliable in this environment.
- [x] The PRD remainder branch is implemented in production code and validated through a harness because fixed `0.01 ETH` supports make non-zero remainders unreachable in the normal settlement path.
