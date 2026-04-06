# Early Supporter Reward DApp — Product Requirements Document (PRD)

**Version:** 1.0  
**Status:** Approved for implementation  
**Primary stack:** Ganache + Truffle + Solidity + React + MetaMask  
**Target OS:** Ubuntu Linux  
**Document purpose:** This PRD is the single source of truth for building the project end-to-end in Codex or manually.

---

## 1. Product Summary

The **Early Supporter Reward DApp** is a decentralized application that rewards users who support content early, before it becomes “viral.”

A creator registers a piece of content on-chain using a title and a description hash. Users can support that content by sending a **fixed ETH amount** through the smart contract. The contract records supporters in **strict order of arrival**, accepts only the **first 20 unique wallets**, rejects duplicate support attempts, and rejects any support attempt after the 20th supporter.

When the creator decides the content has crossed a virality threshold, the creator triggers a **mark viral** action. At that point, the contract distributes the collected ETH pool among the recorded early supporters.

This project must run locally on **Ganache**, be deployed and tested using **Truffle**, and be accessible through a **React frontend** connected via **MetaMask**.

---

## 2. Why this product exists

Traditional social platforms reward creators and platform algorithms, but not the users who identified and supported quality content early.

This DApp introduces a simple mechanism to:
- prove who supported first,
- preserve arrival order transparently on-chain,
- reward early discovery behavior,
- reject bandwagon participation after the early window closes.

This makes the project a strong academic demo because it combines:
- on-chain business logic,
- wallet-based identity,
- strict rule enforcement through smart contracts,
- a usable frontend for interaction and demonstrations,
- deterministic handling of edge cases.

---

## 3. Project goals

### 3.1 Primary goals
1. Build a working smart contract for creator registration, early support, supporter ordering, duplicate prevention, and viral payout.
2. Deploy and test the contract locally using Ganache and Truffle.
3. Build a React frontend connected through MetaMask.
4. Demonstrate all required edge cases:
   - duplicate support rejection,
   - 21st supporter rejection,
   - only creator can mark viral,
   - correct ETH distribution across supporters.

### 3.2 Secondary goals
1. Make the project presentation-ready with a polished dashboard.
2. Add differentiating features that make the prototype stand out.
3. Keep the architecture simple enough for a student project while still feeling complete.

---

## 4. Non-goals

The following are explicitly **out of scope for MVP**:
- deployment to a public testnet or mainnet,
- creator royalties after virality,
- secondary trading or NFT marketplaces,
- moderation, reporting, or content ownership disputes,
- real social media API integrations,
- tokenomics beyond ETH-based support,
- gas optimization beyond reasonable student-project standards,
- DAO governance.

These may be listed as future work, but they must not distract from the core deliverable.

---

## 5. Users and personas

### 5.1 Creator
A wallet owner who registers content and later triggers the viral event.

**Needs**
- register content with title and description hash,
- see supporter count and pool size,
- see supporter order,
- trigger viral state,
- view payout confirmation.

### 5.2 Early supporter
A wallet owner who supports content by paying a fixed ETH amount.

**Needs**
- discover open content,
- support once and only once,
- see their position in the supporter list,
- know whether support succeeded or failed,
- know when virality was triggered,
- see payout result.

### 5.3 Project evaluator/demo reviewer
The person grading the project.

**Needs**
- easy setup,
- deterministic demo flow,
- visible handling of all edge cases,
- clear separation of smart contract logic and frontend behavior,
- confidence that the system matches the specification.

---

## 6. Product principles

1. **Deterministic rules**  
   Every core rule must be enforced on-chain, not just in the UI.

2. **Transparent order**  
   Arrival order is a first-class feature and must be queryable and visible in the frontend.

3. **Simple ETH economics**  
   The support amount is fixed for predictability and easy testing.

4. **Demo-friendly behavior**  
   Error messages, events, and UI states must make it obvious what is happening.

5. **Strict requirement compliance first, differentiating features second**  
   The base assignment must work perfectly before any advanced ideas are added.

---

## 7. Core product scope

### 7.1 Mandatory scope from assignment
The product must support all of the following:
1. Local deployment on Ganache.
2. Truffle-based smart contract project.
3. MetaMask-connected React frontend.
4. Creator registers content with:
   - title,
   - description hash.
5. User supports content by sending a fixed ETH amount.
6. Supporters recorded in strict order.
7. Maximum 20 supporters.
8. Duplicate support blocked.
9. Only creator can trigger viral state.
10. Contract distributes ETH pool to early supporters.
11. Frontend shows:
   - supporter count,
   - current pool size,
   - supporter wallet list in order,
   - payout confirmation after viral trigger.
12. Edge cases fully tested.

### 7.2 Recommended differentiating features
These are intentionally chosen to be useful, realistic, and not too risky to implement.

#### Feature A — Position-based “earlyness” identity
Display the user’s exact support rank:
- #1 supporter,
- Top 5,
- Top 10,
- Final early slot (#20).

This makes the product feel more social and improves the demo.

#### Feature B — Full settlement receipt
After viral trigger, show:
- total pool,
- supporter count,
- payout per supporter,
- any remainder handling,
- settlement timestamp,
- transaction hash.

This improves evaluator confidence.

#### Feature C — Deterministic remainder handling
Because ETH division can leave a remainder in wei, the payout algorithm must define how every wei is distributed.

**Chosen rule:**  
Split equally across all recorded supporters. If there is a remainder, distribute one extra wei to the earliest supporters in arrival order until the remainder is exhausted.

This is:
- deterministic,
- fair,
- aligned with the theme of rewarding early arrival,
- easy to explain in presentation.

#### Feature D — Built-in demo panel
A frontend section specifically for project demonstration:
- current wallet role,
- whether the wallet is creator or supporter,
- support status,
- position if supported,
- reason if action is blocked.

This reduces confusion during live demos.

#### Feature E — Event timeline
Display contract events in a readable timeline:
- content registered,
- supporter joined,
- support rejected,
- viral marked,
- settlement completed.

This makes the app feel more professional without changing core logic.

---

## 8. Functional requirements

## 8.1 Content registration

### Description
A creator registers a new content item on-chain.

### Inputs
- `title` (string, required)
- `descriptionHash` (string, required)

### Rules
1. Title must not be empty.
2. Description hash must not be empty.
3. The caller becomes the creator of that content.
4. A new content ID is generated sequentially.
5. Newly created content starts in `OPEN` state.
6. The support pool starts at zero.
7. The supporter list starts empty.

### Outputs
- Content registration success event.
- New content card visible in frontend.

### Smart contract event
`ContentRegistered(uint256 indexed contentId, address indexed creator, string title, string descriptionHash)`

---

## 8.2 Early support

### Description
A user supports a content item by sending the exact fixed ETH amount.

### Rules
1. The content must exist.
2. The content must be in `OPEN` state.
3. The sender must send exactly `SUPPORT_AMOUNT`.
4. The sender must not have already supported this content.
5. The number of supporters must be less than 20.
6. On success:
   - sender is appended to supporter list,
   - duplicate prevention mapping is updated,
   - pool balance increases,
   - supporter count increases by 1,
   - event emitted.

### Required failure cases
1. Wrong ETH amount.
2. Duplicate support by same wallet.
3. Support attempt after 20 supporters.
4. Support attempt after content is viral/settled.
5. Support attempt for non-existent content.

### Smart contract event
`ContentSupported(uint256 indexed contentId, address indexed supporter, uint256 position, uint256 amount)`

---

## 8.3 Duplicate support prevention

### Description
The same wallet must not support the same content twice.

### Rules
- Per content ID, the contract stores whether a given wallet has already supported.
- Second attempt from same wallet must revert with a clear error.

### Expected revert
Custom error or require message:
- `AlreadySupported(contentId, supporter)`  
or  
- `"Wallet already supported this content"`

Custom errors are preferred in Solidity for cleaner structure.

---

## 8.4 Support cap

### Description
Only the first 20 unique wallets may support a content item.

### Rules
1. If supporter count is already 20, every later attempt must revert.
2. The 21st wallet must not be recorded.
3. No ETH should remain stuck from rejected attempts because the transaction reverts completely.

### Expected revert
- `SupportLimitReached(contentId)`  
or  
- `"Early support limit reached"`

---

## 8.5 Viral trigger and payout

### Description
The original creator marks the content as viral, which finalizes the content and distributes the collected ETH pool to supporters.

### Rules
1. Only the original creator wallet may call this.
2. The content must exist.
3. The content must still be `OPEN`.
4. The content must have at least 1 supporter.
5. On trigger:
   - content state changes to `VIRAL_SETTLED`,
   - collected pool is distributed among supporters,
   - settlement data is recorded,
   - success event emitted.
6. After settlement:
   - no more support allowed,
   - viral trigger cannot be called again.

### Payout algorithm
Let:
- `pool = total ETH collected`
- `n = supporterCount`
- `baseShare = pool / n`
- `remainder = pool % n`

Each supporter receives:
- `baseShare`,
- plus **1 extra wei** for the earliest `remainder` supporters.

This guarantees:
- the full pool is distributed,
- no ETH remains locked,
- deterministic behavior.

### Smart contract event
`ContentMarkedViral(uint256 indexed contentId, address indexed creator, uint256 totalPool, uint256 supporterCount)`

### Optional settlement event
`PayoutExecuted(uint256 indexed contentId, address indexed supporter, uint256 amount)`

---

## 8.6 Read/view functions

The contract must expose read functions for frontend display.

### Required view functions
1. `getContent(uint256 contentId)`
2. `getSupporters(uint256 contentId)`
3. `hasSupported(uint256 contentId, address wallet)`
4. `getSupporterPosition(uint256 contentId, address wallet)`
5. `getContentCount()`

### `getContent` should return
- contentId
- creator
- title
- descriptionHash
- state
- supporterCount
- totalPool
- createdAt
- viralAt
- settled flag

### `getSupporters` should return
- ordered array of supporter addresses

---

## 8.7 Frontend behavior

### Content list screen
Show all registered content with:
- title,
- description hash,
- creator address,
- current state,
- supporter count out of 20,
- pool size in ETH,
- buttons for:
  - Support,
  - View details,
  - Mark Viral (creator only).

### Content detail screen
Show:
- content metadata,
- ordered supporter list,
- user’s support status,
- user’s rank if supported,
- support button,
- viral button for creator,
- payout summary if settled.

### Wallet state
Show:
- connected wallet address,
- current network,
- whether MetaMask is connected,
- account mismatch warnings.

### Required frontend validations
1. Disable Support button if:
   - wrong network,
   - wallet already supported,
   - content is already viral,
   - supporter count is already 20.
2. Disable Mark Viral button if:
   - connected wallet is not creator,
   - content already settled,
   - supporter count is 0.

### Required frontend success/error messages
- “Content registered successfully”
- “Support successful — your position is #X”
- “You have already supported this content”
- “Early supporter limit reached”
- “Only the creator can mark content as viral”
- “Payout executed successfully”

---

## 9. Smart contract design

## 9.1 Solidity version
Use:
- `pragma solidity ^0.8.20;`

## 9.2 Contract choice
Use a single main contract for MVP:
- `EarlySupporterReward.sol`

This keeps deployment and explanation simpler.

## 9.3 State model
Use an enum:

```solidity
enum ContentState {
    OPEN,
    VIRAL_SETTLED
}
```

A more complex `OPEN -> VIRAL -> SETTLED` flow is possible, but unnecessary for MVP because payout happens immediately in the same transaction.

## 9.4 Constants
```solidity
uint256 public constant MAX_SUPPORTERS = 20;
uint256 public constant SUPPORT_AMOUNT = 0.01 ether;
```

## 9.5 Storage design

Because Solidity has limitations around returning structs with nested mappings, the storage should be split cleanly.

### Suggested metadata struct
```solidity
struct Content {
    uint256 id;
    address creator;
    string title;
    string descriptionHash;
    ContentState state;
    uint256 totalPool;
    uint256 createdAt;
    uint256 viralAt;
}
```

### Suggested storage mappings
```solidity
uint256 private nextContentId;

mapping(uint256 => Content) private contents;
mapping(uint256 => address[]) private supportersByContent;
mapping(uint256 => mapping(address => bool)) private hasSupportedByContent;
mapping(uint256 => mapping(address => uint256)) private payoutByContent;
```

### Why this design
- easier to query,
- easier to test,
- ordered supporters are naturally stored in an array,
- duplicate prevention is O(1),
- payout data can be shown after settlement.

## 9.6 Security considerations
1. Use **checks-effects-interactions** pattern.
2. Use **OpenZeppelin ReentrancyGuard** for payout function.
3. Update state before external ETH transfers.
4. Revert if any payout transfer fails.
5. Since Ganache test wallets are EOAs, the payout push model is acceptable for this project.

### Note on push vs pull payments
A pull-payment model is often safer in production, but the assignment explicitly expects automatic distribution on viral trigger. Therefore, MVP uses immediate payout in `markViral()`.

---

## 10. Recommended smart contract interface

```solidity
function registerContent(string calldata title, string calldata descriptionHash) external;

function supportContent(uint256 contentId) external payable;

function markViral(uint256 contentId) external;

function getContent(uint256 contentId)
    external
    view
    returns (
        uint256 id,
        address creator,
        string memory title,
        string memory descriptionHash,
        uint8 state,
        uint256 totalPool,
        uint256 createdAt,
        uint256 viralAt,
        uint256 supporterCount
    );

function getSupporters(uint256 contentId) external view returns (address[] memory);

function hasSupported(uint256 contentId, address wallet) external view returns (bool);

function getSupporterPosition(uint256 contentId, address wallet) external view returns (uint256);

function getPayout(uint256 contentId, address wallet) external view returns (uint256);

function getContentCount() external view returns (uint256);
```

---

## 11. Custom errors

Use custom errors for clarity and gas-efficient reverts.

```solidity
error ContentNotFound(uint256 contentId);
error EmptyTitle();
error EmptyDescriptionHash();
error IncorrectSupportAmount(uint256 expected, uint256 received);
error AlreadySupported(uint256 contentId, address supporter);
error SupportLimitReached(uint256 contentId);
error NotContentCreator(uint256 contentId, address caller);
error AlreadyViral(uint256 contentId);
error NoSupporters(uint256 contentId);
error TransferFailed(address recipient, uint256 amount);
```

---

## 12. Event design

Events are very useful for the frontend timeline and for demo visibility.

```solidity
event ContentRegistered(
    uint256 indexed contentId,
    address indexed creator,
    string title,
    string descriptionHash
);

event ContentSupported(
    uint256 indexed contentId,
    address indexed supporter,
    uint256 position,
    uint256 amount
);

event ContentMarkedViral(
    uint256 indexed contentId,
    address indexed creator,
    uint256 totalPool,
    uint256 supporterCount
);

event PayoutExecuted(
    uint256 indexed contentId,
    address indexed supporter,
    uint256 amount
);
```

---

## 13. Frontend product requirements

## 13.1 Frontend framework
Use:
- React
- Vite
- ethers.js
- plain CSS modules or Tailwind CSS

### Recommendation
Use **React + Vite + ethers.js + Tailwind CSS** for best developer experience.

## 13.2 Frontend pages

### Page 1 — Home / Dashboard
Purpose:
- list all content items,
- show system summary,
- allow navigation.

Sections:
- app header,
- wallet connection section,
- network status banner,
- create content form,
- content cards,
- event timeline.

### Page 2 — Content detail page
Purpose:
- show complete content information,
- allow support or viral trigger,
- show ordered supporter list,
- show settlement data.

## 13.3 Component breakdown

### Core components
- `Navbar`
- `WalletConnector`
- `NetworkBanner`
- `CreateContentForm`
- `ContentCard`
- `ContentGrid`
- `ContentDetails`
- `SupporterList`
- `SettlementSummary`
- `EventTimeline`
- `DemoPanel`

## 13.4 UI states
The frontend must clearly handle:
- loading,
- no wallet connected,
- wrong network,
- transaction pending,
- transaction succeeded,
- transaction failed,
- no content yet,
- content already settled.

## 13.5 Frontend data refresh strategy
After every write transaction:
1. wait for transaction confirmation,
2. refetch relevant content data,
3. refetch supporter list,
4. refresh current wallet support status,
5. refresh event timeline.

This prevents stale UI behavior.

---

## 14. Unique differentiating product ideas

These features are selected because they make the project stand out without making it too risky.

## 14.1 Earlyness badge system
Display badges in UI:
- `First Finder` for position #1
- `Top 5 Early`
- `Top 10 Early`
- `Final Early Slot` for position #20

These are UI-only badges based on on-chain order.

## 14.2 Transparent fairness panel
For each content item, show:
- fixed support amount,
- max slots,
- current slots filled,
- exact payout formula,
- estimated payout if viral happened now.

This makes the rules easy to understand.

## 14.3 Live payout preview
Before viral trigger, the UI can estimate:
- current pool,
- estimated payout per current supporter,
- how remainder would be allocated.

This is a strong differentiator and easy to implement using current contract state.

## 14.4 Event-based demo mode
A special demo section that logs:
- contract events,
- transaction hashes,
- support rank changes.

This makes evaluation smoother and proves the app is actually connected to the blockchain.

## 14.5 Optional stretch feature — shareable support receipt
After supporting, generate a frontend receipt card:
- wallet address,
- content title,
- support rank,
- amount paid,
- timestamp.

This is off-chain UI only and low risk.

---

## 15. User flows

## 15.1 Creator flow
1. Connect MetaMask.
2. Ensure the wallet is on Ganache local network.
3. Open create content form.
4. Enter title and description hash.
5. Submit registration.
6. Wait for transaction confirmation.
7. View newly created content card.
8. Monitor supporter count and pool.
9. Trigger viral when desired.
10. View settlement summary.

## 15.2 Supporter flow
1. Connect MetaMask.
2. Open content list.
3. Choose a content item.
4. Click Support.
5. Confirm sending exact support amount.
6. Wait for transaction confirmation.
7. See assigned support position.
8. Later revisit and see whether content became viral and how much was paid.

## 15.3 Evaluator/demo flow
1. Start Ganache.
2. Import Ganache accounts into MetaMask.
3. Register content with creator account.
4. Support content from multiple accounts.
5. Attempt duplicate support from same wallet.
6. Fill all 20 supporter slots.
7. Attempt 21st support.
8. Trigger viral using creator wallet.
9. Show payouts and settlement logs.

---

## 16. System architecture

## 16.1 High-level architecture

```text
React Frontend
    |
    | ethers.js + MetaMask
    v
Ganache Local Blockchain
    |
    v
Truffle-compiled Solidity Contract
```

## 16.2 Development artifacts
- Solidity contract source
- Truffle migrations
- Truffle tests
- React frontend
- ABI + deployed contract address integration
- README + demo instructions

---

## 17. Ubuntu Linux setup requirements

This section is intentionally detailed so the project can be built from scratch on Ubuntu without ambiguity.

## 17.1 Base system packages

```bash
sudo apt update
sudo apt install -y curl git build-essential
```

## 17.2 Install Node.js using NVM
Using NVM is better than using Ubuntu’s default Node package.

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
source ~/.bashrc
nvm install 20
nvm use 20
node -v
npm -v
```

### Why
- avoids version issues,
- keeps the environment reproducible,
- makes it easier to switch Node versions if needed.

## 17.3 Install Truffle
```bash
npm install -g truffle
truffle version
```

## 17.4 Install Ganache
Use the npm CLI version for reproducibility:

```bash
npm install -g ganache
ganache --version
```

### Start Ganache
```bash
ganache --wallet.totalAccounts 30 --wallet.defaultBalance 1000 --chain.chainId 1337 --server.host 127.0.0.1 --server.port 8545
```

This gives:
- 30 test accounts,
- lots of fake ETH,
- local RPC at `http://127.0.0.1:8545`.

## 17.5 Install MetaMask
- Install MetaMask browser extension in Chrome/Brave/Firefox.
- Add a custom local network:
  - Network name: `Ganache Local`
  - RPC URL: `http://127.0.0.1:8545`
  - Chain ID: `1337`
  - Currency symbol: `ETH`

### Import Ganache accounts
Copy private keys from Ganache terminal output or use a saved mnemonic if configured. Import at least:
- 1 creator account,
- 20 supporter accounts,
- 1 extra account for 21st supporter rejection demo.

---

## 18. Project repository structure

Use this structure:

```text
early-supporter-reward-dapp/
├── contracts/
│   └── EarlySupporterReward.sol
├── migrations/
│   ├── 1_initial_migration.js
│   └── 2_deploy_early_supporter_reward.js
├── test/
│   └── EarlySupporterReward.test.js
├── truffle-config.js
├── client/
│   ├── src/
│   │   ├── abi/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── package.json
├── README.md
└── docs/
    └── PRD.md
```

---

## 19. Truffle project initialization steps

## 19.1 Create root project
```bash
mkdir early-supporter-reward-dapp
cd early-supporter-reward-dapp
truffle init
```

## 19.2 Install Solidity dependencies
```bash
npm init -y
npm install @openzeppelin/contracts
```

## 19.3 Configure Truffle
In `truffle-config.js`, define development network:

```javascript
module.exports = {
  networks: {
    development: {
      host: "127.0.0.1",
      port: 8545,
      network_id: "*",
    },
  },
  compilers: {
    solc: {
      version: "0.8.20",
    },
  },
};
```

## 19.4 Compile and migrate
```bash
truffle compile
truffle migrate --network development --reset
```

---

## 20. React frontend setup steps

## 20.1 Create frontend
```bash
npm create vite@latest client -- --template react
cd client
npm install
npm install ethers react-router-dom
```

Optional styling:
```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

## 20.2 ABI integration
After deploying the contract with Truffle:
- copy the contract ABI JSON into `client/src/abi/`,
- store the deployed contract address in a config file.

Suggested files:
- `client/src/abi/EarlySupporterReward.json`
- `client/src/utils/contractConfig.js`

## 20.3 Run frontend
```bash
npm run dev
```

---

## 21. Environment configuration standards

Use these values across the app:

### Blockchain
- RPC URL: `http://127.0.0.1:8545`
- Chain ID: `1337`

### Contract constants
- `SUPPORT_AMOUNT = 0.01 ETH`
- `MAX_SUPPORTERS = 20`

### Why fixed values matter
They make testing simpler and reduce UI ambiguity.

---

## 22. Smart contract acceptance criteria

The smart contract is complete only if all of the following pass:

1. A creator can register content.
2. Registered content can be fetched correctly.
3. A wallet can support a content item by sending exactly 0.01 ETH.
4. Supporter order is preserved.
5. Duplicate support reverts.
6. 21st support reverts.
7. Only creator can mark viral.
8. Viral trigger fails if there are zero supporters.
9. Viral trigger distributes entire pool correctly.
10. No ETH remains trapped in the contract after settlement for normal cases.
11. Support is blocked after settlement.
12. Viral trigger cannot run twice.

---

## 23. Frontend acceptance criteria

The frontend is complete only if:

1. MetaMask connect works.
2. Wrong-network detection works.
3. Create content form works.
4. Content list refreshes after creation.
5. Support action works and shows rank.
6. Duplicate support error is shown clearly.
7. Full supporter list is visible in order.
8. Pool size updates after every successful support.
9. Mark Viral is visible only to creator or clearly disabled for others.
10. Settlement summary is shown after viral trigger.
11. Transaction pending states are visible.
12. Event timeline updates correctly.

---

## 24. Detailed test plan

## 24.1 Contract unit tests
Write Truffle tests covering:

### Registration
- registers valid content,
- rejects empty title,
- rejects empty description hash.

### Support
- accepts exact support amount,
- rejects too little ETH,
- rejects too much ETH,
- records supporter order,
- updates pool correctly,
- updates `hasSupported`,
- returns correct supporter position.

### Duplicate protection
- same wallet cannot support twice.

### Cap behavior
- first 20 wallets succeed,
- 21st wallet fails.

### Viral logic
- only creator can call,
- cannot call with zero supporters,
- cannot call twice,
- updates state to settled.

### Payout logic
- equal distribution for divisible totals,
- correct remainder handling for non-divisible totals,
- total payout equals total pool.

## 24.2 Frontend manual test checklist
1. Connect creator wallet.
2. Register content.
3. Refresh UI.
4. Connect supporter wallet 1 and support.
5. Verify rank is #1.
6. Connect same wallet and try again.
7. Verify duplicate rejection.
8. Fill supporters to 20 wallets.
9. Attempt 21st wallet.
10. Verify rejection.
11. Switch back to creator.
12. Mark viral.
13. Verify settlement summary.
14. Verify no further support is allowed.

---

## 25. Demo script requirements

The final implementation must support a clean demo in this order:

1. Start Ganache.
2. Show Truffle migration success.
3. Open frontend.
4. Connect MetaMask as creator.
5. Register one content item.
6. Show content card.
7. Support from a few accounts and show ordering.
8. Attempt duplicate support.
9. Fill to 20 supporters.
10. Attempt 21st support.
11. Trigger viral from creator wallet.
12. Show payout summary and event timeline.

This sequence should work without code edits during the demo.

---

## 26. Risks and mitigation

## Risk 1 — MetaMask network mismatch
**Mitigation:**  
Show a clear banner with expected chain ID and disable actions when wrong network is selected.

## Risk 2 — ABI/address mismatch after redeploy
**Mitigation:**  
Maintain a single frontend config file for contract address and ABI. Update it immediately after migration.

## Risk 3 — ETH transfer failure during payout
**Mitigation:**  
Use EOA accounts in Ganache for demos. Use nonReentrant guard and revert on failed transfer.

## Risk 4 — UI stale state after transactions
**Mitigation:**  
Refetch contract state after every confirmed transaction.

## Risk 5 — Overengineering
**Mitigation:**  
Finish all mandatory features first. Advanced features are optional until MVP is stable.

---

## 27. Phased implementation plan

## Phase 1 — Contract-first core
Deliverables:
- storage design,
- registration,
- support,
- duplicate prevention,
- supporter ordering,
- 20-cap enforcement.

Exit criteria:
- all core contract tests pass.

## Phase 2 — Viral settlement
Deliverables:
- creator-only viral trigger,
- payout logic,
- settlement events,
- payout tests.

Exit criteria:
- full settlement logic tested and passing.

## Phase 3 — Frontend MVP
Deliverables:
- wallet connection,
- content creation,
- content listing,
- support flow,
- mark viral flow.

Exit criteria:
- full user flow works through UI.

## Phase 4 — Demo polish
Deliverables:
- event timeline,
- rank badges,
- payout summary,
- demo panel,
- improved error messages.

Exit criteria:
- evaluator can follow everything visually.

## Phase 5 — Final packaging
Deliverables:
- README,
- setup guide,
- screenshots,
- final bug pass.

Exit criteria:
- one-command local startup instructions are clear.

---

## 28. Implementation rules for Codex

When this PRD is used in Codex, the implementation should follow these rules strictly:

1. Build incrementally.
2. Do not start frontend before core contract tests pass.
3. Commit after every completed milestone.
4. Keep file names stable and predictable.
5. Avoid unnecessary abstractions.
6. Use clear revert reasons or custom errors.
7. Keep the UI readable and demo-friendly.
8. Do not introduce stretch features until all mandatory test cases pass.

---

## 29. Git and version control requirements

Use Git from day one.

### Branching recommendation
- `main` — stable working state
- `feature/contract-core`
- `feature/payout-logic`
- `feature/frontend-mvp`
- `feature/demo-polish`

### Commit style
Use clear commits such as:
- `feat(contract): add content registration`
- `feat(contract): enforce 20 supporter cap`
- `test(contract): add duplicate support rejection tests`
- `feat(frontend): connect metamask and list content`
- `feat(frontend): add viral settlement summary`

---

## 30. Final definition of done

The project is done when:
1. Ganache runs locally.
2. Contract compiles with Truffle.
3. Contract deploys successfully.
4. All Truffle tests pass.
5. React frontend connects through MetaMask.
6. A creator can register content.
7. 20 unique wallets can support.
8. Duplicate support is rejected.
9. 21st supporter is rejected.
10. Only creator can trigger viral.
11. ETH pool is distributed correctly.
12. Supporter order is visible in UI.
13. Settlement summary is visible in UI.
14. Demo can be run cleanly from start to finish on Ubuntu.

---

## 31. Suggested future work

These ideas should not be part of MVP, but they are good to mention in presentation:
- ERC-721 or soulbound “early supporter proof” badge,
- IPFS integration for actual metadata storage,
- public testnet deployment,
- creator-configurable support amount,
- time-based support windows,
- multiple payout strategies,
- analytics dashboard for creator content performance.

---

## 32. Final recommendation

For this project, the best balance of correctness, simplicity, and presentation value is:

- **Single main contract**
- **Fixed support amount**
- **Strict max of 20 supporters**
- **Immediate payout on viral trigger**
- **Equal share with deterministic remainder allocation to earliest supporters**
- **React dashboard with strong visibility into on-chain state**

That design fully satisfies the assignment while adding enough novelty to make the project stand out.

---

# Appendix A — Minimal implementation checklist

## Smart contract
- [ ] register content
- [ ] support content
- [ ] track ordered supporters
- [ ] prevent duplicate support
- [ ] limit to 20 supporters
- [ ] creator-only viral trigger
- [ ] distribute ETH
- [ ] emit events
- [ ] expose read functions

## Testing
- [ ] registration tests
- [ ] support tests
- [ ] duplicate tests
- [ ] 20-cap tests
- [ ] creator-only tests
- [ ] payout tests

## Frontend
- [ ] MetaMask connect
- [ ] create content form
- [ ] content list
- [ ] content details
- [ ] support action
- [ ] mark viral action
- [ ] supporter list
- [ ] settlement summary
- [ ] event timeline

## Demo
- [ ] duplicate rejection
- [ ] 21st rejection
- [ ] payout confirmation
- [ ] ordered supporters visible

---

# Appendix B — Recommended first build order

1. Contract storage and registration
2. Support function
3. Duplicate and cap enforcement
4. View functions
5. Viral settlement
6. Unit tests
7. Frontend wallet connection
8. Content list and details
9. Support UI
10. Viral UI
11. Event timeline
12. Demo polishing

---

# Appendix C — Suggested README startup commands

```bash
# terminal 1
ganache --wallet.totalAccounts 30 --wallet.defaultBalance 1000 --chain.chainId 1337 --server.host 127.0.0.1 --server.port 8545

# terminal 2
truffle compile
truffle migrate --network development --reset

# terminal 3
cd client
npm install
npm run dev
```

