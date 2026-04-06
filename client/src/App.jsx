import { ethers } from "ethers";
import { useEffect, useState } from "react";
import { Route, Routes } from "react-router-dom";
import NetworkBanner from "./components/NetworkBanner";
import Navbar from "./components/Navbar";
import WalletConnector from "./components/WalletConnector";
import DashboardPage from "./pages/DashboardPage";
import ContentDetailsPage from "./pages/ContentDetailsPage";
import { useWallet } from "./hooks/useWallet";
import contractArtifact from "./abi/EarlySupporterReward.json";
import { EXPECTED_CHAIN_ID, SUPPORT_AMOUNT_ETH, getContractAddress } from "./utils/contractConfig";
import { decodeAppError } from "./utils/errorUtils";
import { buildPayoutPreview, formatEth } from "./utils/formatters";

const contractAddress = getContractAddress(contractArtifact);
const contractInterface = new ethers.Interface(contractArtifact.abi);

export default function App() {
  const wallet = useWallet();
  const [contents, setContents] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [txStatus, setTxStatus] = useState({ type: "idle", message: "" });
  const [pendingActionId, setPendingActionId] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);

  const canWrite = wallet.hasMetaMask && wallet.isConnected && wallet.isCorrectNetwork && Boolean(contractAddress);

  useEffect(() => {
    if (!wallet.walletReady) {
      return;
    }

    if (!wallet.provider || !contractAddress || !wallet.isCorrectNetwork) {
      setContents([]);
      setEvents([]);
      setLoading(false);
      return;
    }

    refreshAppData().catch((error) => {
      setTxStatus({ type: "error", message: decodeAppError(error, contractInterface) });
      setLoading(false);
    });
  }, [wallet.walletReady, wallet.provider, wallet.chainId, wallet.account]);

  const getReadContract = () => new ethers.Contract(contractAddress, contractArtifact.abi, wallet.provider);

  const getWriteContract = async () => {
    if (!wallet.signer) {
      throw new Error("Connect MetaMask before sending transactions.");
    }
    return new ethers.Contract(contractAddress, contractArtifact.abi, wallet.signer);
  };

  const refreshAppData = async () => {
    setLoading(true);

    const readContract = getReadContract();
    const contentCount = Number(await readContract.getContentCount());

    const allContents = await Promise.all(
      Array.from({ length: contentCount }, async (_, index) => {
        const id = index + 1;
        const rawContent = await readContract.getContent(id);
        const supporters = await readContract.getSupporters(id);
        const hasSupported = wallet.account ? await readContract.hasSupported(id, wallet.account) : false;
        const position = wallet.account ? Number(await readContract.getSupporterPosition(id, wallet.account)) : 0;
        const currentWalletPayout = wallet.account ? await readContract.getPayout(id, wallet.account) : 0n;

        const payouts = {};
        if (rawContent.settled && supporters.length > 0) {
          const payoutValues = await Promise.all(supporters.map((supporter) => readContract.getPayout(id, supporter)));
          supporters.forEach((supporter, payoutIndex) => {
            payouts[supporter] = formatEth(payoutValues[payoutIndex]);
          });
        }

        return {
          id: Number(rawContent.id),
          creator: rawContent.creator,
          title: rawContent.title,
          descriptionHash: rawContent.descriptionHash,
          state: Number(rawContent.state),
          totalPool: rawContent.totalPool,
          createdAt: Number(rawContent.createdAt),
          viralAt: Number(rawContent.viralAt),
          supporterCount: Number(rawContent.supporterCount),
          settled: rawContent.settled,
          supporters,
          hasSupported,
          position,
          isCreator: wallet.account ? rawContent.creator.toLowerCase() === wallet.account.toLowerCase() : false,
          currentWalletPayout,
          formattedPayouts: payouts,
          payoutPreview: buildPayoutPreview({
            supporterCount: Number(rawContent.supporterCount),
            totalPool: rawContent.totalPool
          }),
          walletSnapshot: wallet
        };
      })
    );

    const timeline = await loadEvents(readContract);

    setContents(allContents.reverse());
    setEvents(timeline);
    setLoading(false);
  };

  const loadEvents = async (readContract) => {
    const [registered, supported, markedViral, payouts] = await Promise.all([
      readContract.queryFilter(readContract.filters.ContentRegistered()),
      readContract.queryFilter(readContract.filters.ContentSupported()),
      readContract.queryFilter(readContract.filters.ContentMarkedViral()),
      readContract.queryFilter(readContract.filters.PayoutExecuted())
    ]);

    const blockCache = new Map();
    const withTimestamp = async (log, label, description, actor, contentId) => {
      if (!blockCache.has(log.blockNumber)) {
        blockCache.set(log.blockNumber, await readContract.runner.provider.getBlock(log.blockNumber));
      }
      return {
        id: `${log.transactionHash}-${log.index}`,
        label,
        description,
        actor,
        contentId,
        timestamp: blockCache.get(log.blockNumber).timestamp
      };
    };

    const items = await Promise.all([
      ...registered.map((log) =>
        withTimestamp(
          log,
          "Content registered",
          `${log.args.title} was registered on-chain.`,
          log.args.creator,
          Number(log.args.contentId)
        )
      ),
      ...supported.map((log) =>
        withTimestamp(
          log,
          "Support joined",
          `Wallet joined position #${log.args.position.toString()} with ${formatEth(log.args.amount)}.`,
          log.args.supporter,
          Number(log.args.contentId)
        )
      ),
      ...markedViral.map((log) =>
        withTimestamp(
          log,
          "Content marked viral",
          `Creator settled ${formatEth(log.args.totalPool)} across ${log.args.supporterCount.toString()} supporters.`,
          log.args.creator,
          Number(log.args.contentId)
        )
      ),
      ...payouts.map((log) =>
        withTimestamp(
          log,
          "Payout executed",
          `Supporter received ${formatEth(log.args.amount)}.`,
          log.args.supporter,
          Number(log.args.contentId)
        )
      )
    ]);

    return items.sort((left, right) => right.timestamp - left.timestamp);
  };

  const runTransaction = async (action, successMessage, pendingMessage, actionId = null) => {
    try {
      setPendingActionId(actionId);
      setTxStatus({ type: "pending", message: pendingMessage });
      const writeContract = await getWriteContract();
      const tx = await action(writeContract);
      await tx.wait();
      setTxStatus({
        type: "success",
        message: `${successMessage} Transaction hash: ${tx.hash}`
      });
      await refreshAppData();
    } catch (error) {
      setTxStatus({ type: "error", message: decodeAppError(error, contractInterface) });
    } finally {
      setPendingActionId(null);
    }
  };

  const handleConnect = async () => {
    try {
      setIsConnecting(true);
      await wallet.connectWallet();
    } catch (error) {
      setTxStatus({ type: "error", message: decodeAppError(error, contractInterface) });
    } finally {
      setIsConnecting(false);
    }
  };

  const handleSwitchNetwork = async () => {
    try {
      await wallet.switchToGanache();
    } catch (error) {
      setTxStatus({ type: "error", message: decodeAppError(error, contractInterface) });
    }
  };

  const handleCreateContent = async ({ title, descriptionHash }) => {
    await runTransaction(
      (writeContract) => writeContract.registerContent(title.trim(), descriptionHash.trim()),
      "Content registered successfully.",
      "Waiting for content registration confirmation..."
    );
  };

  const handleSupport = async (contentId) => {
    await runTransaction(
      (writeContract) =>
        writeContract.supportContent(contentId, {
          value: ethers.parseEther(SUPPORT_AMOUNT_ETH)
        }),
      "Support successful.",
      "Waiting for support transaction confirmation...",
      contentId
    );
  };

  const handleMarkViral = async (contentId) => {
    await runTransaction(
      (writeContract) => writeContract.markViral(contentId),
      "Payout executed successfully.",
      "Waiting for viral settlement confirmation...",
      contentId
    );
  };

  return (
    <div className="app-shell">
      <Navbar />
      <NetworkBanner wallet={wallet} onSwitch={handleSwitchNetwork} busy={isConnecting} />
      <WalletConnector
        wallet={wallet}
        contractAddress={contractAddress}
        onConnect={handleConnect}
        isConnecting={isConnecting}
      />

      <section className={`banner banner-${txStatus.type === "error" ? "warning" : txStatus.type || "info"}`}>
        {txStatus.message || `Expected chain ID ${EXPECTED_CHAIN_ID}. Support amount is ${SUPPORT_AMOUNT_ETH} ETH.`}
      </section>

      {loading ? (
        <section className="panel empty-state">Loading on-chain content...</section>
      ) : (
        <Routes>
          <Route
            path="/"
            element={
              <DashboardPage
                canWrite={canWrite}
                contents={contents}
                events={events}
                onCreateContent={handleCreateContent}
                onMarkViral={handleMarkViral}
                onSupport={handleSupport}
                pendingActionId={pendingActionId}
                txPending={txStatus.type === "pending"}
              />
            }
          />
          <Route
            path="/content/:contentId"
            element={
              <ContentDetailsPage
                canWrite={canWrite}
                contents={contents}
                events={events}
                onMarkViral={handleMarkViral}
                onSupport={handleSupport}
                pendingActionId={pendingActionId}
              />
            }
          />
        </Routes>
      )}
    </div>
  );
}

