# Architecture

## High-level overview

```text
React frontend
  -> ethers.js + MetaMask
  -> Ganache local blockchain (chain ID 1337)
  -> Truffle-managed EarlySupporterReward contract
```

## Contract design

- Single-contract architecture as required by the PRD.
- Core contract: `EarlySupporterReward`.
- Content IDs are sequential and `1`-based.
- Core constants:
  - `SUPPORT_AMOUNT = 0.01 ether`
  - `MAX_SUPPORTERS = 20`
- State enum:
  - `OPEN`
  - `VIRAL_SETTLED`

## Storage model

- `contents[contentId]` stores metadata and settlement timestamps.
- `supportersByContent[contentId]` stores supporter wallets in strict arrival order.
- `hasSupportedByContent[contentId][wallet]` supports O(1) duplicate checks.
- `payoutByContent[contentId][wallet]` records settled payout amounts for the receipt UI.

## On-chain business rules

- Only non-empty title and description hash values can be registered.
- Support must later be enforced on-chain with exact ETH amount, uniqueness, and a strict 20-wallet cap.
- Viral settlement must later be creator-only and one-time.
- Payout remainder handling must follow the PRD rule: earliest supporters receive the extra wei first.

## Frontend interaction plan

- The frontend will read contract state through the required view functions.
- After every successful write transaction, the UI must refetch:
  - content list
  - content detail
  - supporters
  - current wallet support status
  - event timeline

## Notable decisions

- `getContent` returns a `settled` boolean directly because the PRD requires it for frontend display, even though the example interface omits it.
- `getSupporterPosition` is `1`-based, and `0` means the wallet has not supported that content.
- No off-chain backend or indexing service will be introduced unless the PRD later requires it, which it does not.
- Truffle is configured to use a local `solc@0.8.20` build with optimizer + `viaIR` because the PRD-required `getContent` tuple is wide enough to trigger stack-depth limits under the default pipeline.

## Frontend module summary

- `hooks/useWallet.js`: MetaMask connection, chain tracking, and network switching helper.
- `components/CreateContentForm.jsx`: creator registration form.
- `components/ContentGrid.jsx` and `components/ContentCard.jsx`: dashboard listing and action controls.
- `pages/ContentDetailsPage.jsx`: detail view with supporter ordering, settlement summary, and timeline.
- `components/DemoPanel.jsx`: current wallet role, support status, and position.
- `components/EventTimeline.jsx`: readable event list sourced from on-chain logs.
