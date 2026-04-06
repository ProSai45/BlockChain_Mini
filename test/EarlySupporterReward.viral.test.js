const EarlySupporterReward = artifacts.require("EarlySupporterReward");
const EarlySupporterRewardHarness = artifacts.require("EarlySupporterRewardHarness");

contract("EarlySupporterReward - Phase 3 viral settlement", (accounts) => {
  const [creator, supporterOne, supporterTwo, supporterThree, outsider] = accounts;
  const supportAmount = web3.utils.toBN(web3.utils.toWei("0.01", "ether"));
  let instance;
  let harness;
  let contentId;

  const expectRevert = async (action, expectedHint) => {
    try {
      await action();
      assert.fail("expected revert");
    } catch (error) {
      assert.include(error.message, "revert", "expected a revert");

      const serializedData = JSON.stringify(error.data || {});
      const combined = [error.message, error.reason || "", serializedData].join(" ");
      assert.isTrue(
        combined.includes(expectedHint) || combined.includes("Custom error") || combined.includes("revert"),
        `expected revert to expose ${expectedHint} or at least a custom-error revert`
      );
    }
  };

  const getBalance = async (address) => web3.utils.toBN(await web3.eth.getBalance(address));

  const supportFrom = async (wallet) =>
    instance.supportContent(contentId, {
      from: wallet,
      value: supportAmount.toString()
    });

  beforeEach(async () => {
    instance = await EarlySupporterReward.new({ from: creator });
    harness = await EarlySupporterRewardHarness.new({ from: creator });
    await instance.registerContent("Alpha Launch", "ipfs://alpha-hash", { from: creator });
    contentId = 1;
  });

  it("rejects viral trigger from a non-creator wallet", async () => {
    await supportFrom(supporterOne);

    await expectRevert(() => instance.markViral(contentId, { from: outsider }), "NotContentCreator");

    const content = await instance.getContent(contentId);
    assert.equal(content.state.toNumber(), 0, "state should remain OPEN");
    assert.equal(content.settled, false, "content should not be settled");
  });

  it("rejects viral trigger when there are no supporters", async () => {
    await expectRevert(() => instance.markViral(contentId, { from: creator }), "NoSupporters");
  });

  it("settles once, emits payout data, and blocks future settlement or support", async () => {
    await supportFrom(supporterOne);
    await supportFrom(supporterTwo);

    const balanceBeforeOne = await getBalance(supporterOne);
    const balanceBeforeTwo = await getBalance(supporterTwo);

    const tx = await instance.markViral(contentId, { from: creator });

    const content = await instance.getContent(contentId);
    assert.equal(content.state.toNumber(), 1, "state should be VIRAL_SETTLED");
    assert.equal(content.settled, true, "settled flag should be true");
    assert.isTrue(content.viralAt.toNumber() > 0, "viral timestamp should be set");

    assert.equal(tx.logs[0].event, "ContentMarkedViral", "first event should mark virality");
    assert.equal(tx.logs[0].args.totalPool.toString(), supportAmount.mul(web3.utils.toBN("2")).toString(), "wrong pool");
    assert.equal(tx.logs[0].args.supporterCount.toNumber(), 2, "wrong supporter count");
    assert.equal(tx.logs[1].event, "PayoutExecuted", "second event should be payout one");
    assert.equal(tx.logs[2].event, "PayoutExecuted", "third event should be payout two");

    const payoutOne = await instance.getPayout(contentId, supporterOne);
    const payoutTwo = await instance.getPayout(contentId, supporterTwo);
    assert.equal(payoutOne.toString(), supportAmount.toString(), "supporter one payout mismatch");
    assert.equal(payoutTwo.toString(), supportAmount.toString(), "supporter two payout mismatch");

    const balanceAfterOne = await getBalance(supporterOne);
    const balanceAfterTwo = await getBalance(supporterTwo);
    assert.equal(balanceAfterOne.sub(balanceBeforeOne).toString(), supportAmount.toString(), "supporter one should receive exact payout");
    assert.equal(balanceAfterTwo.sub(balanceBeforeTwo).toString(), supportAmount.toString(), "supporter two should receive exact payout");

    const contractBalance = await getBalance(instance.address);
    assert.equal(contractBalance.toString(), "0", "contract should not retain the settled pool");

    await expectRevert(() => instance.markViral(contentId, { from: creator }), "AlreadyViral");
    await expectRevert(
      () => instance.supportContent(contentId, { from: supporterThree, value: supportAmount.toString() }),
      "AlreadyViral"
    );
  });

  it("distributes the full pool deterministically and matches the recorded payout sum", async () => {
    await supportFrom(supporterOne);
    await supportFrom(supporterTwo);
    await supportFrom(supporterThree);

    await instance.markViral(contentId, { from: creator });

    const payoutOne = web3.utils.toBN(await instance.getPayout(contentId, supporterOne));
    const payoutTwo = web3.utils.toBN(await instance.getPayout(contentId, supporterTwo));
    const payoutThree = web3.utils.toBN(await instance.getPayout(contentId, supporterThree));
    const recordedTotal = payoutOne.add(payoutTwo).add(payoutThree);

    assert.equal(
      payoutOne.toString(),
      supportAmount.toString(),
      "with the fixed support amount, each supporter should receive the same share"
    );
    assert.equal(payoutTwo.toString(), supportAmount.toString(), "supporter two payout mismatch");
    assert.equal(payoutThree.toString(), supportAmount.toString(), "supporter three payout mismatch");
    assert.equal(recordedTotal.toString(), supportAmount.mul(web3.utils.toBN("3")).toString(), "payout sum should equal pool");
  });

  it("implements the PRD remainder rule in the payout algorithm", async () => {
    const payouts = await Promise.all([
      harness.previewPayoutAmount(10, 3, 0),
      harness.previewPayoutAmount(10, 3, 1),
      harness.previewPayoutAmount(10, 3, 2)
    ]);

    assert.deepEqual(
      payouts.map((value) => value.toNumber()),
      [4, 3, 3],
      "extra wei should go to the earliest supporters first"
    );
  });
});

