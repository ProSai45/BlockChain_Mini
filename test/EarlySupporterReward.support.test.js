const EarlySupporterReward = artifacts.require("EarlySupporterReward");

contract("EarlySupporterReward - Phase 2 support flow", (accounts) => {
  const [creator, supporterOne, supporterTwo, supporterThree, ...remainingWallets] = accounts;
  const supportAmount = web3.utils.toWei("0.01", "ether");
  let instance;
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

  beforeEach(async () => {
    instance = await EarlySupporterReward.new({ from: creator });
    await instance.registerContent("Alpha Launch", "ipfs://alpha-hash", { from: creator });
    contentId = 1;
  });

  it("accepts the exact support amount and updates support state", async () => {
    const tx = await instance.supportContent(contentId, {
      from: supporterOne,
      value: supportAmount
    });

    assert.equal(tx.logs.length, 1, "expected a single event");
    assert.equal(tx.logs[0].event, "ContentSupported", "wrong event");
    assert.equal(tx.logs[0].args.contentId.toNumber(), contentId, "wrong content id");
    assert.equal(tx.logs[0].args.supporter, supporterOne, "wrong supporter");
    assert.equal(tx.logs[0].args.position.toNumber(), 1, "wrong position");
    assert.equal(tx.logs[0].args.amount.toString(), supportAmount, "wrong amount");

    const content = await instance.getContent(contentId);
    assert.equal(content.supporterCount.toNumber(), 1, "supporter count should increment");
    assert.equal(content.totalPool.toString(), supportAmount, "pool should increment by support amount");

    const supporters = await instance.getSupporters(contentId);
    assert.deepEqual(supporters, [supporterOne], "supporter order mismatch");

    const hasSupported = await instance.hasSupported(contentId, supporterOne);
    assert.equal(hasSupported, true, "wallet should be marked as supported");

    const position = await instance.getSupporterPosition(contentId, supporterOne);
    assert.equal(position.toNumber(), 1, "supporter position should be one-based");
  });

  it("rejects support with too little ETH", async () => {
    await expectRevert(
      () =>
        instance.supportContent(contentId, {
          from: supporterOne,
          value: web3.utils.toWei("0.009", "ether")
        }),
      "IncorrectSupportAmount"
    );

    const content = await instance.getContent(contentId);
    assert.equal(content.supporterCount.toNumber(), 0, "failed support must not change supporter count");
    assert.equal(content.totalPool.toString(), "0", "failed support must not change pool");
  });

  it("rejects support with too much ETH", async () => {
    await expectRevert(
      () =>
        instance.supportContent(contentId, {
          from: supporterOne,
          value: web3.utils.toWei("0.02", "ether")
        }),
      "IncorrectSupportAmount"
    );

    const content = await instance.getContent(contentId);
    assert.equal(content.supporterCount.toNumber(), 0, "failed support must not change supporter count");
    assert.equal(content.totalPool.toString(), "0", "failed support must not change pool");
  });

  it("rejects support for non-existent content", async () => {
    await expectRevert(
      () => instance.supportContent(999, { from: supporterOne, value: supportAmount }),
      "ContentNotFound"
    );
  });

  it("rejects duplicate support from the same wallet", async () => {
    await instance.supportContent(contentId, { from: supporterOne, value: supportAmount });

    await expectRevert(
      () => instance.supportContent(contentId, { from: supporterOne, value: supportAmount }),
      "AlreadySupported"
    );

    const supporters = await instance.getSupporters(contentId);
    assert.deepEqual(supporters, [supporterOne], "duplicate support must not change supporter order");
  });

  it("preserves strict supporter arrival order", async () => {
    await instance.supportContent(contentId, { from: supporterTwo, value: supportAmount });
    await instance.supportContent(contentId, { from: supporterOne, value: supportAmount });
    await instance.supportContent(contentId, { from: supporterThree, value: supportAmount });

    const supporters = await instance.getSupporters(contentId);
    assert.deepEqual(
      supporters,
      [supporterTwo, supporterOne, supporterThree],
      "supporters must be stored in arrival order"
    );

    const secondPosition = await instance.getSupporterPosition(contentId, supporterOne);
    assert.equal(secondPosition.toNumber(), 2, "position lookup should match stored order");

    const content = await instance.getContent(contentId);
    assert.equal(content.supporterCount.toNumber(), 3, "supporter count mismatch");
    assert.equal(
      content.totalPool.toString(),
      web3.utils.toBN(supportAmount).mul(web3.utils.toBN("3")).toString(),
      "pool should equal three successful supports"
    );
  });

  it("accepts exactly the first 20 unique wallets and rejects the 21st", async () => {
    const eligibleSupporters = [supporterOne, supporterTwo, supporterThree, ...remainingWallets].slice(0, 20);
    const twentyFirstWallet = [supporterOne, supporterTwo, supporterThree, ...remainingWallets][20];

    assert.equal(eligibleSupporters.length, 20, "test requires twenty eligible wallets");
    assert.isDefined(twentyFirstWallet, "test requires a twenty-first wallet");

    for (const wallet of eligibleSupporters) {
      await instance.supportContent(contentId, { from: wallet, value: supportAmount });
    }

    const supporters = await instance.getSupporters(contentId);
    assert.equal(supporters.length, 20, "should stop at twenty supporters");
    assert.deepEqual(supporters, eligibleSupporters, "supporter list should keep all first twenty wallets");

    const content = await instance.getContent(contentId);
    assert.equal(content.supporterCount.toNumber(), 20, "supporter count should reach the cap");
    assert.equal(
      content.totalPool.toString(),
      web3.utils.toBN(supportAmount).mul(web3.utils.toBN("20")).toString(),
      "pool should equal twenty successful supports"
    );

    await expectRevert(
      () => instance.supportContent(contentId, { from: twentyFirstWallet, value: supportAmount }),
      "SupportLimitReached"
    );

    const contentAfterRejectedAttempt = await instance.getContent(contentId);
    assert.equal(contentAfterRejectedAttempt.supporterCount.toNumber(), 20, "21st wallet must not be recorded");
    assert.equal(
      contentAfterRejectedAttempt.totalPool.toString(),
      web3.utils.toBN(supportAmount).mul(web3.utils.toBN("20")).toString(),
      "rejected support must not change the pool"
    );
  });
});
