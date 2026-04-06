const EarlySupporterReward = artifacts.require("EarlySupporterReward");

module.exports = function (deployer) {
  deployer.deploy(EarlySupporterReward);
};

