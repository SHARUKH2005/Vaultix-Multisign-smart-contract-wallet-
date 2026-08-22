const path = require('path');
const fs = require('fs');
const solc = require('solc');

const contractPath = path.resolve(__dirname, 'SimpleWallet.sol');
const source = fs.readFileSync(contractPath, 'utf8');

const input = {
  language: 'Solidity',
  sources: {
    'SimpleWallet.sol': {
      content: source,
    },
  },
  settings: {
    optimizer: {
      enabled: true,
      runs: 200
    },
    outputSelection: {
      '*': {
        '*': ['*'],
      },
    },
  },
};

const output = JSON.parse(solc.compile(JSON.stringify(input)));

if (output.errors) {
  const fatal = output.errors.filter((e) => e.severity === 'error');
  if (fatal.length) {
    console.error(fatal.map((e) => e.formattedMessage).join('\n'));
    process.exit(1);
  }
}

const contract = output.contracts['SimpleWallet.sol']['MindZenMultiSigWallet'];

const frontendDir = path.resolve(__dirname, '..', 'frontend', 'src', 'ux', 'utils');
if (!fs.existsSync(frontendDir)) {
  fs.mkdirSync(frontendDir, { recursive: true });
}

fs.writeFileSync(
  path.resolve(frontendDir, 'SimpleWallet.json'),
  JSON.stringify({
    abi: contract.abi,
    bytecode: contract.evm.bytecode.object.startsWith('0x')
      ? contract.evm.bytecode.object
      : `0x${contract.evm.bytecode.object}`
  }, null, 2)
);

console.log('Contract compiled successfully and saved to frontend/src/ux/utils/SimpleWallet.json');
