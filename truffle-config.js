const path = require("path");

module.exports = {
  networks: {
    development: {
      host: "127.0.0.1",
      port: 8545,
      network_id: "*"
    }
  },
  mocha: {
    timeout: 10000
  },
  compilers: {
    solc: {
      version: path.resolve(__dirname, "node_modules/solc/soljson.js"),
      settings: {
        optimizer: {
          enabled: true,
          runs: 200
        },
        viaIR: true
      }
    }
  }
};
