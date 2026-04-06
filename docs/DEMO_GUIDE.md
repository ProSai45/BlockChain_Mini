# Demo Guide

## 1. Install prerequisites

Ubuntu/Linux:

```bash
sudo apt update
sudo apt install -y curl git build-essential
```

Install Node.js 20 using `nvm`, then install root and client dependencies:

```bash
npm install
cd client
npm install
cd ..
```

## 2. Start Ganache

```bash
npm run ganache
```

Ganache is configured with:

- 30 accounts
- 1000 ETH each
- chain ID `1337`
- network ID `1337`
- RPC `http://127.0.0.1:8545`
- mnemonic:

```text
test test test test test test test test test test test junk
```

## 3. Deploy the contract and sync the ABI

```bash
npm run migrate:reset
npm run sync:abi
```

## 4. Start the frontend

```bash
npm run client:dev -- --host 127.0.0.1 --port 5173
```

Open `http://127.0.0.1:5173/`.

## 5. Configure MetaMask

- Network name: `Ganache Local`
- RPC URL: `http://127.0.0.1:8545`
- Chain ID: `1337`
- Currency symbol: `ETH`

### Import accounts

Use the fixed mnemonic above, or import private keys from Ganache.

Recommended wallet roles:

1. Account 0: creator
2. Accounts 1-20: first 20 supporters
3. Account 21: 21st rejection demo

## 6. End-to-end demo sequence

1. Start Ganache with `npm run ganache`.
2. Deploy with `npm run migrate:reset`.
3. Sync the contract artifact with `npm run sync:abi`.
4. Start the frontend with `npm run client:dev -- --host 127.0.0.1 --port 5173`.
5. Connect MetaMask using account 0.
6. On the dashboard, register one content item using a title and description hash.
7. Verify the content card appears with state `Open`, pool `0 ETH`, and `0/20` supporters.
8. Switch to account 1 and click `Support`.
9. Verify the success message, supporter count `1/20`, pool `0.01 ETH`, and supporter rank `#1`.
10. Retry `Support` again with account 1.
11. Verify the duplicate rejection message: `You have already supported this content.`
12. Switch across accounts 2 through 20 and keep supporting the same content.
13. Verify the supporter list is in exact wallet arrival order.
14. Switch to account 21 and attempt support.
15. Verify the `Early supporter limit reached.` message and confirm the supporter count remains `20/20`.
16. Switch back to account 0.
17. Click `Mark viral`.
18. Verify:
    - state changes to `Viral Settled`
    - settlement summary becomes visible
    - payout executed message appears
    - payout receipt lists the supporters and their payouts
    - event timeline shows registration, support joins, viral mark, and payout events

## 7. Validation commands

Contract suite:

```bash
npm test
```

Frontend build:

```bash
npm run client:build
```
