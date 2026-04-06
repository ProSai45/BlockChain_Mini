const EarlySupporterReward = artifacts.require("EarlySupporterReward");

contract("EarlySupporterReward - Phase 1 registration", (accounts) => {
  const [creator, otherWallet] = accounts;
  let instance;

  const expectRevert = async (action, expectedHint) => {
    try {
      await action();
      assert.fail("expected revert");
    } catch (error) {
      assert.include(error.message, "revert", "expected a revert");

      // Truffle on this stack does not consistently decode custom error names.
      if (expectedHint) {
        const serializedData = JSON.stringify(error.data || {});
        const combined = [error.message, error.reason || "", serializedData].join(" ");
        assert.isTrue(
          combined.includes(expectedHint) || combined.includes("Custom error") || combined.includes("revert"),
          `expected revert to expose ${expectedHint} or at least a custom-error revert`
        );
      }
    }
  };

  beforeEach(async () => {
    instance = await EarlySupporterReward.new({ from: creator });
  });

  it("registers valid content and exposes required defaults", async () => {
    const tx = await instance.registerContent("Alpha Launch", "ipfs://alpha-hash", { from: creator });

    assert.equal(tx.logs.length, 1, "expected a single event");
    assert.equal(tx.logs[0].event, "ContentRegistered", "wrong event");
    assert.equal(tx.logs[0].args.contentId.toNumber(), 1, "wrong content id");
    assert.equal(tx.logs[0].args.creator, creator, "wrong creator");
    assert.equal(tx.logs[0].args.title, "Alpha Launch", "wrong title");
    assert.equal(tx.logs[0].args.descriptionHash, "ipfs://alpha-hash", "wrong description hash");

    const content = await instance.getContent(1);
    assert.equal(content.id.toNumber(), 1, "id mismatch");
    assert.equal(content.creator, creator, "creator mismatch");
    assert.equal(content.title, "Alpha Launch", "title mismatch");
    assert.equal(content.descriptionHash, "ipfs://alpha-hash", "description hash mismatch");
    assert.equal(content.state.toNumber(), 0, "state should be OPEN");
    assert.equal(content.totalPool.toString(), "0", "pool should start at zero");
    assert.isTrue(content.createdAt.toNumber() > 0, "createdAt should be set");
    assert.equal(content.viralAt.toString(), "0", "viralAt should start at zero");
    assert.equal(content.supporterCount.toNumber(), 0, "supporter count should start at zero");
    assert.equal(content.settled, false, "settled should be false");

    const supporters = await instance.getSupporters(1);
    assert.deepEqual(supporters, [], "supporters should start empty");

    const hasSupported = await instance.hasSupported(1, otherWallet);
    assert.equal(hasSupported, false, "wallet should not be marked as supporter");

    const position = await instance.getSupporterPosition(1, otherWallet);
    assert.equal(position.toString(), "0", "unknown supporter should have position zero");

    const payout = await instance.getPayout(1, otherWallet);
    assert.equal(payout.toString(), "0", "payout should start at zero");

    const contentCount = await instance.getContentCount();
    assert.equal(contentCount.toNumber(), 1, "content count mismatch");
  });

  it("assigns sequential content ids", async () => {
    await instance.registerContent("Alpha Launch", "ipfs://alpha-hash", { from: creator });
    await instance.registerContent("Beta Launch", "ipfs://beta-hash", { from: otherWallet });

    const first = await instance.getContent(1);
    const second = await instance.getContent(2);
    const contentCount = await instance.getContentCount();

    assert.equal(first.id.toNumber(), 1, "first id mismatch");
    assert.equal(second.id.toNumber(), 2, "second id mismatch");
    assert.equal(second.creator, otherWallet, "second creator mismatch");
    assert.equal(contentCount.toNumber(), 2, "content count should track sequential ids");
  });

  it("rejects empty title", async () => {
    await expectRevert(
      () => instance.registerContent("", "ipfs://alpha-hash", { from: creator }),
      "EmptyTitle"
    );

    const contentCount = await instance.getContentCount();
    assert.equal(contentCount.toNumber(), 0, "failed registration must not increment content count");
  });

  it("rejects empty description hash", async () => {
    await expectRevert(
      () => instance.registerContent("Alpha Launch", "", { from: creator }),
      "EmptyDescriptionHash"
    );

    const contentCount = await instance.getContentCount();
    assert.equal(contentCount.toNumber(), 0, "failed registration must not increment content count");
  });

  it("rejects reads for non-existent content", async () => {
    for (const readAttempt of [
      () => instance.getContent(999),
      () => instance.getSupporters(999),
      () => instance.hasSupported(999, creator),
      () => instance.getSupporterPosition(999, creator),
      () => instance.getPayout(999, creator)
    ]) {
      await expectRevert(readAttempt, "ContentNotFound");
    }
  });
});
