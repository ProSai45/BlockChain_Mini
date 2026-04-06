# Early Supporter Reward DApp

Local prototype for the PRD-defined creator/supporter flow built with Solidity, Truffle, Ganache, MetaMask, and a React frontend.

## Current status

- Phase 0 complete: PRD checklist, architecture notes, plan, and repo scaffolding are in place.
- Phase 1 complete: contract core storage, content registration, and read functions are implemented and verified with Truffle tests.
- Phase 2 complete: support flow, duplicate prevention, strict ordering, and the 20-wallet cap are implemented and verified with Truffle tests.
- Phase 3 complete: creator-only viral settlement, payout tracking, and deterministic payout calculation are implemented and verified with Truffle tests.
- Phase 4 complete: the full contract acceptance suite is passing.
- Phases 5-8 complete: the React/Vite frontend supports wallet connection, content creation, support flow, viral settlement, payout summary, event timeline, and a demo panel.
- Phase 9 complete: the repository documentation and demo guide are updated for an Ubuntu/Linux local demo.

## Stack

- Solidity `^0.8.20`
- Truffle
- Ganache
- MetaMask
- React + Vite + `ethers`

## Prerequisites

- Node.js 20+
- npm 10+
- Ganache CLI
- Truffle CLI or local Truffle via `npx`
- MetaMask browser extension

Ubuntu-friendly setup commands are tracked in [docs/DEMO_GUIDE.md](/Users/sudharshan/Desktop/PES/SEM 6/Blockchain/Project/docs/DEMO_GUIDE.md) and [docs/IMPLEMENTATION_PLAN.md](/Users/sudharshan/Desktop/PES/SEM 6/Blockchain/Project/docs/IMPLEMENTATION_PLAN.md).

## Project structure

- `contracts/`: Solidity contracts
- `migrations/`: Truffle deployment scripts
- `test/`: Truffle contract tests
- `client/`: React frontend workspace for later phases
- `docs/`: implementation, testing, demo, and architecture docs

## Root commands

After installing dependencies:

```bash
npm install
npm run compile
npm run migrate
npm test
```

Notes:

- Truffle is configured to use a local `solc@0.8.20` package for reproducible offline compilation.
- Ganache is scripted with a fixed mnemonic, `chainId = 1337`, and `networkId = 1337` for deterministic demos.
- The current passing contract suite covers registration, support, settlement, remainder handling, post-settlement support rejection, and double-trigger rejection.

## Quick start

### 1. Install dependencies

```bash
npm install
cd client
npm install
cd ..
```

### 2. Start Ganache

```bash
npm run ganache
```

Mnemonic used by the demo:

```text
test test test test test test test test test test test junk
```

### 3. Deploy and sync the contract artifact

```bash
npm run migrate:reset
npm run sync:abi
```

### 4. Start the frontend

```bash
npm run client:dev -- --host 127.0.0.1 --port 5173
```

### 5. Run the contract tests

```bash
npm test
```

## Ganache target

- RPC URL: `http://127.0.0.1:8545`
- Chain ID: `1337`
- Required demo account count: at least `22`

## Quick demo target flow

1. Start Ganache with `npm run ganache`.
2. Migrate the contract and sync the ABI.
3. Start the frontend with `npm run client:dev`.
4. Connect creator wallet in MetaMask.
5. Register content.
6. Support from multiple wallets.
7. Show duplicate rejection and 21st rejection.
8. Trigger viral and show settlement summary.

Detailed reproducible steps will be finalized in [docs/DEMO_GUIDE.md](/Users/sudharshan/Desktop/PES/SEM 6/Blockchain/Project/docs/DEMO_GUIDE.md).
