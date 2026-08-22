require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { ethers } = require('ethers');

async function main() {
  const artifactPath = path.resolve(__dirname, '..', 'frontend', 'src', 'ux', 'utils', 'SimpleWallet.json');
  if (!fs.existsSync(artifactPath)) {
    console.error('Missing SimpleWallet.json. Run: npm run compile');
    process.exit(1);
  }

  const rpc = process.env.SEPOLIA_RPC_URL || process.env.RPC_URL;
  const key = process.env.PRIVATE_KEY;
  if (!rpc || !key) {
    console.error('Create a .env file with:');
    console.error('  SEPOLIA_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com');
    console.error('  PRIVATE_KEY=0xyour_metamask_private_key');
    process.exit(1);
  }

  const artifact = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));
  const bytecode = artifact.bytecode.startsWith('0x') ? artifact.bytecode : `0x${artifact.bytecode}`;

  const provider = new ethers.JsonRpcProvider(rpc);
  const wallet = new ethers.Wallet(key, provider);
  const network = await provider.getNetwork();

  console.log(`Deployer: ${wallet.address}`);
  console.log(`Network:  ${network.name} (chainId ${network.chainId})`);

  const balance = await provider.getBalance(wallet.address);
  console.log(`Balance:  ${ethers.formatEther(balance)} ETH`);
  if (balance === 0n) {
    console.error('Deployer has 0 ETH. Get Sepolia ETH from a faucet, then retry.');
    process.exit(1);
  }

  const factory = new ethers.ContractFactory(artifact.abi, bytecode, wallet);
  console.log('Deploying SimpleWallet...');
  const contract = await factory.deploy([wallet.address], 1);
  await contract.waitForDeployment();
  const address = await contract.getAddress();

  const tx = contract.deploymentTransaction();

  const outDir = path.resolve(__dirname, 'deployments');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  const record = {
    contract: 'SimpleWallet',
    address,
    deployer: wallet.address,
    chainId: Number(network.chainId),
    network: network.name,
    txHash: tx ? tx.hash : null,
    deployedAt: new Date().toISOString(),
  };
  const outFile = path.join(outDir, `${Number(network.chainId)}.json`);
  fs.writeFileSync(outFile, JSON.stringify(record, null, 2));

  console.log(`SimpleWallet deployed at ${address}`);
  console.log(`Saved ${outFile}`);
  if (Number(network.chainId) === 11155111) {
    console.log(`Explorer: https://sepolia.etherscan.io/address/${address}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
