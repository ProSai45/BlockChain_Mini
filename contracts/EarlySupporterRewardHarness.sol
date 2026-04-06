// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./EarlySupporterReward.sol";

contract EarlySupporterRewardHarness is EarlySupporterReward {
    function previewPayoutAmount(
        uint256 pool,
        uint256 supporterCount,
        uint256 supporterIndex
    ) external pure returns (uint256) {
        return _calculatePayoutAmount(pool, supporterCount, supporterIndex);
    }
}

