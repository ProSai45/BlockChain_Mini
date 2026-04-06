// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract EarlySupporterReward is ReentrancyGuard {
    enum ContentState {
        OPEN,
        VIRAL_SETTLED
    }

    uint256 public constant MAX_SUPPORTERS = 20;
    uint256 public constant SUPPORT_AMOUNT = 0.01 ether;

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

    uint256 private nextContentId = 1;
    uint256 private contentCount;

    mapping(uint256 => Content) private contents;
    mapping(uint256 => address[]) private supportersByContent;
    mapping(uint256 => mapping(address => bool)) private hasSupportedByContent;
    mapping(uint256 => mapping(address => uint256)) private payoutByContent;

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

    function registerContent(string calldata title, string calldata descriptionHash) external {
        if (bytes(title).length == 0) {
            revert EmptyTitle();
        }
        if (bytes(descriptionHash).length == 0) {
            revert EmptyDescriptionHash();
        }

        uint256 contentId = nextContentId;
        nextContentId += 1;
        contentCount += 1;

        contents[contentId] = Content({
            id: contentId,
            creator: msg.sender,
            title: title,
            descriptionHash: descriptionHash,
            state: ContentState.OPEN,
            totalPool: 0,
            createdAt: block.timestamp,
            viralAt: 0
        });

        emit ContentRegistered(contentId, msg.sender, title, descriptionHash);
    }

    function supportContent(uint256 contentId) external payable {
        Content storage content = _getExistingContent(contentId);

        if (content.state != ContentState.OPEN) {
            revert AlreadyViral(contentId);
        }
        if (msg.value != SUPPORT_AMOUNT) {
            revert IncorrectSupportAmount(SUPPORT_AMOUNT, msg.value);
        }
        if (hasSupportedByContent[contentId][msg.sender]) {
            revert AlreadySupported(contentId, msg.sender);
        }

        address[] storage supporters = supportersByContent[contentId];
        if (supporters.length >= MAX_SUPPORTERS) {
            revert SupportLimitReached(contentId);
        }

        hasSupportedByContent[contentId][msg.sender] = true;
        supporters.push(msg.sender);
        content.totalPool += msg.value;

        emit ContentSupported(contentId, msg.sender, supporters.length, msg.value);
    }

    function markViral(uint256 contentId) external nonReentrant {
        Content storage content = _getExistingContent(contentId);

        if (content.creator != msg.sender) {
            revert NotContentCreator(contentId, msg.sender);
        }
        if (content.state != ContentState.OPEN) {
            revert AlreadyViral(contentId);
        }

        address[] storage supporters = supportersByContent[contentId];
        uint256 supporterCount = supporters.length;
        if (supporterCount == 0) {
            revert NoSupporters(contentId);
        }

        uint256 pool = content.totalPool;
        content.state = ContentState.VIRAL_SETTLED;
        content.viralAt = block.timestamp;

        emit ContentMarkedViral(contentId, msg.sender, pool, supporterCount);

        for (uint256 index = 0; index < supporterCount; index += 1) {
            address supporter = supporters[index];
            uint256 payoutAmount = _calculatePayoutAmount(pool, supporterCount, index);

            payoutByContent[contentId][supporter] = payoutAmount;

            (bool sent, ) = payable(supporter).call{value: payoutAmount}("");
            if (!sent) {
                revert TransferFailed(supporter, payoutAmount);
            }

            emit PayoutExecuted(contentId, supporter, payoutAmount);
        }
    }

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
            uint256 supporterCount,
            bool settled
        )
    {
        Content storage content = _getExistingContent(contentId);

        return (
            content.id,
            content.creator,
            content.title,
            content.descriptionHash,
            uint8(content.state),
            content.totalPool,
            content.createdAt,
            content.viralAt,
            supportersByContent[contentId].length,
            content.state == ContentState.VIRAL_SETTLED
        );
    }

    function getSupporters(uint256 contentId) external view returns (address[] memory) {
        _requireContentExists(contentId);
        return supportersByContent[contentId];
    }

    function hasSupported(uint256 contentId, address wallet) external view returns (bool) {
        _requireContentExists(contentId);
        return hasSupportedByContent[contentId][wallet];
    }

    function getSupporterPosition(uint256 contentId, address wallet) external view returns (uint256) {
        _requireContentExists(contentId);

        if (!hasSupportedByContent[contentId][wallet]) {
            return 0;
        }

        address[] storage supporters = supportersByContent[contentId];
        for (uint256 index = 0; index < supporters.length; index += 1) {
            if (supporters[index] == wallet) {
                return index + 1;
            }
        }

        return 0;
    }

    function getPayout(uint256 contentId, address wallet) external view returns (uint256) {
        _requireContentExists(contentId);
        return payoutByContent[contentId][wallet];
    }

    function getContentCount() external view returns (uint256) {
        return contentCount;
    }

    function _calculatePayoutAmount(
        uint256 pool,
        uint256 supporterCount,
        uint256 supporterIndex
    ) internal pure returns (uint256) {
        uint256 baseShare = pool / supporterCount;
        uint256 remainder = pool % supporterCount;

        if (supporterIndex < remainder) {
            return baseShare + 1;
        }

        return baseShare;
    }

    function _getExistingContent(uint256 contentId) internal view returns (Content storage content) {
        content = contents[contentId];
        if (content.id == 0) {
            revert ContentNotFound(contentId);
        }
    }

    function _requireContentExists(uint256 contentId) internal view {
        if (contents[contentId].id == 0) {
            revert ContentNotFound(contentId);
        }
    }
}
