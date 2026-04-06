# Test Plan

## Contract tests

### Phase 1

- [x] Register valid content
- [x] Reject empty title
- [x] Reject empty description hash
- [x] Reject read calls for non-existent content
- [x] Verify default read values after registration
- [x] Verify sequential content IDs and content count
- [x] Execute the Phase 1 Truffle suite successfully on Ganache

### Phase 2

- [x] Accept exact `0.01 ETH`
- [x] Reject too little ETH
- [x] Reject too much ETH
- [x] Reject duplicate support
- [x] Preserve supporter ordering
- [x] Enforce the first-20-only cap
- [x] Reject the 21st wallet

### Phase 3

- [x] Reject non-creator viral trigger
- [x] Reject viral trigger for zero supporters
- [x] Reject second viral trigger
- [x] Reject support after settlement
- [x] Verify equal payout for divisible totals
- [x] Verify deterministic remainder handling for non-divisible totals
- [x] Verify total payouts equal total pool

### Phase 4 hardening

- [x] Re-run all acceptance criteria together on Ganache
- [x] Ensure test names are demo-readable
- [x] Verify no ETH remains trapped after standard settlement

## Manual frontend verification

- [x] Boot Vite frontend successfully
- [ ] Connect MetaMask
- [ ] Detect wrong network and block actions safely
- [ ] Register content from the UI
- [ ] Show content list updates after creation
- [ ] Support content from the UI with exact ETH
- [ ] Show duplicate rejection clearly
- [ ] Show supporter count, pool size, and ordered wallet list
- [ ] Show creator-only viral control
- [ ] Show settlement summary after viral trigger
- [ ] Show event timeline and demo panel updates

## Demo edge cases

- [x] Duplicate support rejection
- [x] 21st supporter rejection
- [x] Non-creator viral rejection
- [x] Zero-supporter viral rejection
- [x] Post-settlement support rejection
- [x] Double viral trigger rejection
