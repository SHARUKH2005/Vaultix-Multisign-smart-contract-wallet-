import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import SimpleWalletData from '../utils/SimpleWallet.json';
import {
  encodeEthTransfer,
  encodeTokenTransfer,
  packSignature,
  signSafeTransaction,
  packSignatures,
  encodeWithdraw,
  encodeWithdrawAll,
  encodeAddOwner,
  encodeRemoveOwner,
  encodeChangeThreshold,
  encodeLockWallet,
  encodeUnlockWallet,
  encodeAddGuardian,
  encodeRemoveGuardian,
  encodeSwapETHForToken,
  buildSafeTxMessage,
} from '../utils/safeTx';

const WalletContext = createContext();

const TRANSLATIONS = {
  English: {
    // Nav
    dashboard: "Dashboard",
    deposit: "Deposit",
    send: "Send",
    receive: "Receive",
    settings: "Settings",
    supportHelp: "Support",
    disconnect: "Disconnect",
    connected: "Connected",
    readOnly: "Read-Only",
    
    // Home
    totalBalance: "Total Balance",
    activeSigner: "Active Signer",
    deployer: "Deployer",
    policy: "Policy",
    signatures: "Signatures",
    pendingTxs: "Pending Transactions",
    assets: "Assets",
    activity: "Activity",
    tokens: "Tokens",
    noPendingTxs: "No pending transactions.",
    noActivity: "No activity recorded.",
    locked: "Locked",
    unlocked: "Unlocked",
    importToken: "Import Token",
    add: "Add",
    
    // Settings
    general: "General",
    preferences: "Preferences",
    securityGuardians: "Security & Guardians",
    ownersPolicy: "Owners & Policy",
    tokensAssets: "Tokens & Assets",
    accountsKeys: "Accounts & Keys",
    developerTools: "Developer Tools",
    aboutWallet: "About Wallet",
    theme: "Theme",
    language: "Language",
    localCurrency: "Local currency",
    accountIcon: "Account icon",
    showDefaultAddr: "Show default address",
    showDefaultAddrDesc: "Set a default address that's always visible on your home screen and account list.",
    showFullSizeView: "Show extension in full-size view",
    showFullSizeViewDesc: "Turn this on to make full-size view your default when you click the extension icon.",
    manageInstWallets: "Manage institutional wallets",
    manageInstWalletsDesc: "Turn this on to enable institutional wallets.",
    contractNotFound: "Smart Contract Not Found",
    contractNotDeployedDesc: "Your smart wallet contract has not been deployed on this network yet.",
    deployWallet: "Deploy Wallet",
  },
  Tamil: {
    // Nav
    dashboard: "முகப்புப்பலகை",
    deposit: "வைப்பு",
    send: "அனுப்பு",
    receive: "பெறு",
    settings: "அமைப்புகள்",
    supportHelp: "ஆதரவு",
    disconnect: "துண்டிக்குமாறு",
    connected: "இணைக்கப்பட்டது ✓",
    readOnly: "வாசிக்க மட்டும் ✗",
    
    // Home
    totalBalance: "மொத்த இருப்பு",
    activeSigner: "செயலில் உள்ள கையொப்பமிட்டவர்",
    deployer: "நிறுவியவர்",
    policy: "கொள்கை",
    signatures: "கையொப்பங்கள்",
    pendingTxs: "நிலுவையில் உள்ள பரிவர்த்தனைகள்",
    assets: "சொத்துக்கள்",
    activity: "செயல்பாடுகள்",
    tokens: "டோக்கன்கள்",
    noPendingTxs: "நிலுவையில் உள்ள பரிவர்த்தனைகள் எதுவும் இல்லை.",
    noActivity: "பதிவு செய்யப்பட்ட செயல்பாடுகள் எதுவும் இல்லை.",
    locked: "பூட்டப்பட்டது",
    unlocked: "திறக்கப்பட்டது",
    importToken: "டோக்கனை இறக்குமதி செய்",
    add: "சேர்",
    
    // Settings
    general: "பொது",
    preferences: "விருப்பத்தேர்வுகள்",
    securityGuardians: "பாதுகாப்பு மற்றும் பாதுகாவலர்கள்",
    ownersPolicy: "உரிமையாளர்கள் மற்றும் கொள்கை",
    tokensAssets: "டோக்கன்கள் மற்றும் சொத்துக்கள்",
    accountsKeys: "கணக்குகள் மற்றும் விசைகள்",
    developerTools: "டெவலப்பர் கருவிகள்",
    aboutWallet: "வாலட் பற்றி",
    theme: "தீம்",
    language: "மொழி",
    localCurrency: "உள்ளூர் நாணயம்",
    accountIcon: "கணக்கு ஐகான்",
    showDefaultAddr: "இயல்புநிலை முகவரியைக் காட்டு",
    showDefaultAddrDesc: "உங்கள் முகப்புத் திரை மற்றும் கணக்குப் பட்டியலில் எப்போதும் தெரியும்படி இயல்புநிலை முகவரியை அமைக்கவும்.",
    showFullSizeView: "நீட்டிப்பை முழு அளவில் காட்டு",
    showFullSizeViewDesc: "நீட்டிப்பு ஐகானைக் கிளிக் செய்யும் போது முழு அளவிலான காட்சியை இயல்பாக்க இதை இயக்கவும்.",
    manageInstWallets: "நிறுவன வாலட்களை நிர்வகி",
    manageInstWalletsDesc: "நிறுவன வாலட்களை இயக்க இதை இயக்கவும்.",
    contractNotFound: "ஸ்மார்ட் ஒப்பந்தம் கண்டறியப்படவில்லை",
    contractNotDeployedDesc: "உங்கள் ஸ்மார்ட் வாலட் ஒப்பந்தம் இன்னும் இந்த நெட்வொர்க்கில் நிறுவப்படவில்லை.",
    deployWallet: "வாலட்டை நிறுவு",
  }
};

export const useWallet = () => useContext(WalletContext);

const ERC20_ABI = [
  'function symbol() view returns (string)',
  'function decimals() view returns (uint8)',
  'function balanceOf(address) view returns (uint256)',
];

const DEX_BY_CHAIN = {
  1: {
    router: '0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D',
    weth: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
  },
  11155111: {
    router: '0xeE567Fe1712Faf6149d80dA1E6934E354124CfE3',
    weth: '0xfFf9976782d46CC05630D1f6eBAb18b2324d6B14',
  },
  8453: {
    router: '0x4752ba5DBc23f44D87826276BF6Fd6b1C372aD24',
    weth: '0x4200000000000000000000000000000000000006',
  },
  42161: {
    router: '0x4752ba5DBc23f44D87826276BF6Fd6b1C372aD24',
    weth: '0x82aF49447D8a07e3bd95BD0d56f35241523fBab1',
  },
  10: {
    router: '0x4A7b5Da61326A6379179b40d00F57E5bbDC962c2',
    weth: '0x4200000000000000000000000000000000000006',
  },
};

const storageKey = (address, chain) => `mz_wallet_${chain}_${String(address).toLowerCase()}`;

const networkLabel = (network) => {
  const names = {
    1: 'Ethereum',
    11155111: 'Sepolia',
    137: 'Polygon',
    42161: 'Arbitrum',
    10: 'Optimism',
    8453: 'Base',
    31337: 'Localhost',
  };
  return names[Number(network.chainId)] || network.name || 'Unknown';
};

const getNetworkDetails = (chainId) => {
  const cid = Number(chainId);
  if (cid === 11155111) {
    return { name: 'Sepolia', nativeSymbol: 'SepoliaETH', shortName: 'Sepolia', iconLetter: 'S' };
  } else if (cid === 1) {
    return { name: 'Ethereum', nativeSymbol: 'ETH', shortName: 'Ethereum', iconLetter: 'E' };
  } else if (cid === 8453) {
    return { name: 'Base', nativeSymbol: 'ETH', shortName: 'Base', iconLetter: 'B' };
  } else if (cid === 42161) {
    return { name: 'Arbitrum', nativeSymbol: 'ETH', shortName: 'Arbitrum', iconLetter: 'A' };
  } else if (cid === 10) {
    return { name: 'Optimism', nativeSymbol: 'ETH', shortName: 'Optimism', iconLetter: 'O' };
  } else if (cid === 31337) {
    return { name: 'Localhost', nativeSymbol: 'ETH', shortName: 'Localhost', iconLetter: 'L' };
  }
  return { name: 'Unknown', nativeSymbol: 'ETH', shortName: 'Unknown', iconLetter: 'U' };
};

const shortAddr = (addr) => {
  if (!addr) return '';
  return `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}`;
};

const formatError = (err) => {
  const reason = err?.reason || err?.shortMessage || err?.message;
  if (!reason) return 'Transaction failed';
  if (reason.includes('user rejected') || reason.includes('ACTION_REJECTED')) {
    return 'Transaction rejected in MetaMask';
  }
  return reason;
};

export const WalletProvider = ({ children }) => {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [userAddress, setUserAddress] = useState('');
  const [userBalance, setUserBalance] = useState('0');
  const [contractAddress, setContractAddress] = useState('');
  const [contractOwner, setContractOwner] = useState('');
  const [contractDeployer, setContractDeployer] = useState('');
  const [contractBalance, setContractBalance] = useState('0');
  const [currentNetwork, setCurrentNetwork] = useState('Ethereum');
  const [chainId, setChainId] = useState(1);
  const [isContractReady, setIsContractReady] = useState(false);
  const [isOwnerConnected, setIsOwnerConnected] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [isLocked, setIsLocked] = useState(false);

  // Settings States
  const [theme, setTheme] = useState(() => localStorage.getItem('vx_theme') || 'System');
  const [language, setLanguage] = useState(() => localStorage.getItem('vx_language') || 'English');
  const [localCurrency, setLocalCurrency] = useState(() => localStorage.getItem('vx_localCurrency') || 'USD');
  const [accountIcon, setAccountIcon] = useState(() => localStorage.getItem('vx_accountIcon') || 'Polycons');
  const [showDefaultAddress, setShowDefaultAddress] = useState(() => {
    const cached = localStorage.getItem('vx_showDefaultAddress');
    return cached === null ? true : cached === 'true';
  });
  const [defaultAddressNetwork, setDefaultAddressNetwork] = useState(() => localStorage.getItem('vx_defaultAddressNetwork') || 'Ethereum and EVMs');
  const [fullSizeView, setFullSizeView] = useState(() => localStorage.getItem('vx_fullSizeView') === 'true');
  const [institutionalWallets, setInstitutionalWallets] = useState(() => localStorage.getItem('vx_institutionalWallets') === 'true');

  useEffect(() => {
    localStorage.setItem('vx_theme', theme);
    // Apply body theme class
    const root = document.documentElement;
    root.setAttribute('data-theme', theme.toLowerCase());
    document.body.className = ''; // Reset body classes
    if (theme === 'Dark') {
      document.body.classList.add('dark-theme');
    } else if (theme === 'Light') {
      document.body.classList.add('light-theme');
    } else if (theme === 'Cyberpunk') {
      document.body.classList.add('cyberpunk-theme');
    } else if (theme === 'System') {
      const isDarkSystem = window.matchMedia('(prefers-color-scheme: dark)').matches;
      document.body.classList.add(isDarkSystem ? 'dark-theme' : 'light-theme');
    }
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('vx_language', language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem('vx_localCurrency', localCurrency);
  }, [localCurrency]);

  useEffect(() => {
    localStorage.setItem('vx_accountIcon', accountIcon);
  }, [accountIcon]);

  useEffect(() => {
    localStorage.setItem('vx_showDefaultAddress', String(showDefaultAddress));
  }, [showDefaultAddress]);

  useEffect(() => {
    localStorage.setItem('vx_defaultAddressNetwork', defaultAddressNetwork);
  }, [defaultAddressNetwork]);

  useEffect(() => {
    localStorage.setItem('vx_fullSizeView', String(fullSizeView));
  }, [fullSizeView]);

  useEffect(() => {
    localStorage.setItem('vx_institutionalWallets', String(institutionalWallets));
  }, [institutionalWallets]);

  const t = useCallback((key) => {
    const langDict = TRANSLATIONS[language] || TRANSLATIONS['English'];
    return langDict[key] || TRANSLATIONS['English'][key] || key;
  }, [language]);
  // activity storage key — set once contractAddress + chainId are known
  const activityKey = (addr, cid) => `mz_activity_${cid}_${addr.toLowerCase()}`;

  const saveActivities = useCallback((addr, cid, list) => {
    if (!addr || !cid) return;
    try {
      localStorage.setItem(activityKey(addr, cid), JSON.stringify(list));
    } catch (e) { /* storage full — ignore */ }
  }, []);

  const loadSavedActivities = useCallback((addr, cid) => {
    if (!addr || !cid) return [];
    try {
      const raw = localStorage.getItem(activityKey(addr, cid));
      return raw ? JSON.parse(raw) : [];
    } catch (e) { return []; }
  }, []);

  const [activities, setActivities] = useState([]);
  const [tokens, setTokens] = useState([]);
  const [untrackedTokens, setUntrackedTokens] = useState(() => {
    const saved = localStorage.getItem("mz_untracked_tokens");
    return saved ? JSON.parse(saved) : [];
  });
  const [guardians, setGuardians] = useState([]);
  const [owners, setOwners] = useState([]);
  const [threshold, setThreshold] = useState(1);
  const [nonce, setNonce] = useState(0);
  const [walletType, setWalletType] = useState(null);
  const [pendingTxs, setPendingTxs] = useState([]);

  const [localAccounts, setLocalAccounts] = useState(() => {
    const saved = localStorage.getItem("mz_local_accounts");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return [
      { name: "Account 1", address: "", privateKey: "", type: "metamask" },
      { name: "Account 2", address: "", privateKey: "", type: "local" },
      { name: "Account 3", address: "", privateKey: "", type: "local" }
    ];
  });
  const [activeAccountIndex, setActiveAccountIndex] = useState(0);

  useEffect(() => {
    if (userAddress && activeAccountIndex === 0) {
      setLocalAccounts(prev => {
        const next = [...prev];
        next[0].address = userAddress;
        localStorage.setItem("mz_local_accounts", JSON.stringify(next));
        return next;
      });
    }
  }, [userAddress, activeAccountIndex]);

  const loadPendingTxs = useCallback((addr, cid) => {
    if (!addr) {
      setPendingTxs([]);
      return;
    }
    const key = `mz_pending_${cid}_${addr.toLowerCase()}`;
    const stored = localStorage.getItem(key);
    if (stored) {
      try {
        setPendingTxs(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to parse pending transactions', e);
        setPendingTxs([]);
      }
    } else {
      setPendingTxs([]);
    }
  }, []);

  const savePendingTxs = (addr, cid, txs) => {
    const key = `mz_pending_${cid}_${addr.toLowerCase()}`;
    localStorage.setItem(key, JSON.stringify(txs));
    setPendingTxs(txs);
  };

  const getContract = useCallback((address, signerOrProvider) => {
    if (!address || !signerOrProvider) return null;
    return new ethers.Contract(address, SimpleWalletData.abi, signerOrProvider);
  }, []);

  const addActivity = useCallback((activity) => {
    const netDetails = getNetworkDetails(chainId);
    const resolvedActivity = {
      fromAddr: activity.fromAddr || contractAddress || userAddress,
      toAddr: activity.toAddr || contractAddress || userAddress,
      rawAmount: activity.rawAmount || (activity.amount ? activity.amount.replace(/[+\-\sA-Za-z]/g, '') : '0'),
      tokenSymbol: activity.tokenSymbol || netDetails.nativeSymbol,
      networkName: activity.networkName || netDetails.shortName,
      networkId: activity.networkId || chainId,
      status: activity.status || 'Confirmed',
      ...activity
    };
    setActivities((prev) => {
      const next = [{ id: Date.now() + Math.random(), ...resolvedActivity }, ...prev];
      // Persist immediately using refs to avoid stale closure on contractAddress/chainId
      try {
        const key = localStorage.getItem('mz_last_contract_key');
        if (key) localStorage.setItem(key, JSON.stringify(next));
      } catch (e) {}
      return next;
    });
  }, [contractAddress, userAddress, chainId]);

  const refreshBalances = useCallback(async (walletAddress, contractAddr, web3Provider) => {
    if (!web3Provider) return;
    try {
      if (walletAddress) {
        const eoa = await web3Provider.getBalance(walletAddress);
        setUserBalance(ethers.formatEther(eoa).substring(0, 8));
      }
      if (contractAddr) {
        const contract = getContract(contractAddr, web3Provider);
        try {
          const bal = await contract.getBalance();
          setContractBalance(ethers.formatEther(bal).substring(0, 8));
        } catch {
          const bal = await web3Provider.getBalance(contractAddr);
          setContractBalance(ethers.formatEther(bal).substring(0, 8));
        }
      }
    } catch (err) {
      console.error('Failed to refresh balances', err);
    }
  }, [getContract]);

  const refreshWalletState = useCallback(async (contractAddr, web3Provider, activeUserAddress) => {
    if (!contractAddr || !web3Provider) return;
    const contract = getContract(contractAddr, web3Provider);
    try {
      const [locked, guardianAddrs, tokenAddrs, ownerAddrs, ownerThreshold, txNonce, deployer] = await Promise.all([
        contract.locked(),
        contract.getGuardians(),
        contract.getTrackedTokens(),
        contract.getOwners(),
        contract.threshold(),
        contract.nonce(),
        contract.deployer().catch(() => ''),
      ]);
      setIsLocked(Boolean(locked));
      setGuardians(guardianAddrs);
      setOwners(ownerAddrs);
      setThreshold(Number(ownerThreshold));
      setNonce(Number(txNonce));
      setContractDeployer(deployer);
      if (ownerAddrs.length > 0) {
        setContractOwner(ownerAddrs[0]);
      }

      const checkAddr = activeUserAddress || userAddress;
      if (checkAddr) {
        const isUserOwner = ownerAddrs.some(o => o.toLowerCase() === checkAddr.toLowerCase());
        setIsOwnerConnected(isUserOwner);
      } else {
        setIsOwnerConnected(false);
      }

      const tokenDetails = await Promise.all(
        tokenAddrs
          .filter(addr => !untrackedTokens.includes(addr.toLowerCase()))
          .map(async (tokenAddr) => {
            const token = new ethers.Contract(tokenAddr, ERC20_ABI, web3Provider);
            let symbol = 'TKN';
            let decimals = 18;
            let raw = 0n;
            try { symbol = await token.symbol(); } catch { /* nonstandard ERC20 */ }
            try { decimals = Number(await token.decimals()); } catch { /* nonstandard ERC20 */ }
            try { raw = await token.balanceOf(contractAddr); } catch { /* ignore */ }
            return {
              address: tokenAddr,
              symbol,
              decimals,
              balance: ethers.formatUnits(raw, decimals),
            };
          })
      );
      setTokens(tokenDetails);
    } catch (err) {
      console.error('Failed to refresh wallet state', err);
    }
  }, [getContract, userAddress, untrackedTokens]);

  const loadOnChainActivity = useCallback(async (contractAddr, web3Provider) => {
    if (!contractAddr || !web3Provider) return;
    try {
      const contract = getContract(contractAddr, web3Provider);
      const currentBlock = await web3Provider.getBlockNumber();
      const fromBlock = Math.max(0, currentBlock - 9000);

      const [deposits, withdrawals, swaps, sent, tokenSent, executions] = await Promise.all([
        contract.queryFilter(contract.filters.Deposited(), fromBlock, 'latest'),
        contract.queryFilter(contract.filters.Withdrawn(), fromBlock, 'latest'),
        contract.queryFilter(contract.filters.Swapped(), fromBlock, 'latest'),
        contract.queryFilter(contract.filters.Sent(), fromBlock, 'latest'),
        contract.queryFilter(contract.filters.TokenSent(), fromBlock, 'latest'),
        contract.queryFilter(contract.filters.ExecutionSuccess(), fromBlock, 'latest'),
      ]);

      const network = await web3Provider.getNetwork();
      const cid = Number(network.chainId);
      const netDetails = getNetworkDetails(cid);

      const getDecimalsAndSymbol = async (tokenAddr) => {
        try {
          const tokenContract = new ethers.Contract(tokenAddr, ERC20_ABI, web3Provider);
          const [sym, dec] = await Promise.all([
            tokenContract.symbol().catch(() => 'TKN'),
            tokenContract.decimals().catch(() => 18),
          ]);
          return { symbol: sym, decimals: Number(dec) };
        } catch {
          return { symbol: 'TKN', decimals: 18 };
        }
      };

      const rawLogs = [];

      for (const log of deposits) {
        const val = ethers.formatEther(log.args.amount);
        rawLogs.push({
          log,
          type: 'receive',
          title: `Received ${netDetails.nativeSymbol}`,
          subtitle: `From: ${shortAddr(log.args.from)}`,
          amount: `+${val} ${netDetails.nativeSymbol}`,
          isUserOp: false,
          fromAddr: log.args.from,
          toAddr: contractAddr,
          rawAmount: val,
          tokenSymbol: netDetails.nativeSymbol,
          networkName: netDetails.shortName,
          networkId: cid,
        });
      }

      for (const log of withdrawals) {
        const val = ethers.formatEther(log.args.amount);
        rawLogs.push({
          log,
          type: 'send',
          title: `Withdrew ${netDetails.nativeSymbol}`,
          subtitle: `To: ${shortAddr(log.args.to)}`,
          amount: `-${val} ${netDetails.nativeSymbol}`,
          isUserOp: false,
          fromAddr: contractAddr,
          toAddr: log.args.to,
          rawAmount: val,
          tokenSymbol: netDetails.nativeSymbol,
          networkName: netDetails.shortName,
          networkId: cid,
        });
      }

      for (const log of sent) {
        const val = ethers.formatEther(log.args.amount);
        rawLogs.push({
          log,
          type: 'send',
          title: `Sent ${netDetails.nativeSymbol}`,
          subtitle: `To: ${shortAddr(log.args.to)}`,
          amount: `-${val} ${netDetails.nativeSymbol}`,
          isUserOp: true,
          fromAddr: contractAddr,
          toAddr: log.args.to,
          rawAmount: val,
          tokenSymbol: netDetails.nativeSymbol,
          networkName: netDetails.shortName,
          networkId: cid,
        });
      }

      const tokenSentMapped = await Promise.all(tokenSent.map(async (log) => {
        const info = await getDecimalsAndSymbol(log.args.token);
        const val = ethers.formatUnits(log.args.amount, info.decimals);
        return {
          log,
          type: 'send',
          title: `Sent ${info.symbol}`,
          subtitle: `To: ${shortAddr(log.args.to)}`,
          amount: `-${val} ${info.symbol}`,
          isUserOp: true,
          fromAddr: contractAddr,
          toAddr: log.args.to,
          rawAmount: val,
          tokenSymbol: info.symbol,
          networkName: netDetails.shortName,
          networkId: cid,
        };
      }));
      rawLogs.push(...tokenSentMapped);

      for (const log of executions) {
        rawLogs.push({
          log,
          type: 'send',
          title: 'Safe transaction',
          subtitle: `Tx: ${shortAddr(log.transactionHash)}`,
          amount: '',
          isUserOp: true,
          fromAddr: contractAddr,
          toAddr: contractAddr,
          rawAmount: '0',
          tokenSymbol: netDetails.nativeSymbol,
          networkName: netDetails.shortName,
          networkId: cid,
        });
      }

      for (const log of swaps) {
        const val = Number(log.args.value) > 0 ? ethers.formatEther(log.args.value) : '0';
        rawLogs.push({
          log,
          type: 'swap',
          title: 'Swap',
          subtitle: `Router: ${shortAddr(log.args.router)}`,
          amount: Number(log.args.value) > 0 ? `-${val} ${netDetails.nativeSymbol}` : '',
          isUserOp: true,
          fromAddr: contractAddr,
          toAddr: log.args.router,
          rawAmount: val,
          tokenSymbol: netDetails.nativeSymbol,
          networkName: netDetails.shortName,
          networkId: cid,
        });
      }

      // Sort logs descending by block number
      rawLogs.sort((a, b) => b.log.blockNumber - a.log.blockNumber);

      // Slice to keep only the 25 most recent on-chain items
      const recentLogs = rawLogs.slice(0, 25);

      const blockCache = {};
      const getBlockDate = async (blockNumber) => {
        if (blockCache[blockNumber]) return blockCache[blockNumber];
        try {
          const block = await web3Provider.getBlock(blockNumber);
          const dateStr = new Date(Number(block.timestamp) * 1000).toLocaleString();
          blockCache[blockNumber] = dateStr;
          return dateStr;
        } catch {
          return `Block ${blockNumber}`;
        }
      };

      const mapped = await Promise.all(recentLogs.map(async ({ log, ...item }) => {
        const date = await getBlockDate(log.blockNumber);
        return {
          id: `${log.transactionHash}-${log.index}`,
          blockNumber: log.blockNumber,
          date,
          status: 'Confirmed',
          txHash: log.transactionHash,
          ...item
        };
      }));

      // Merge with locally-saved activities so nothing is lost across refreshes.
      const saved = loadSavedActivities(contractAddr, cid);
      const onChainIds = new Set(mapped.map((a) => a.id));
      const localOnly = saved.filter((a) => !onChainIds.has(a.id));
      const merged = [...mapped, ...localOnly].sort(
        (a, b) => (b.blockNumber || 0) - (a.blockNumber || 0)
      );
      setActivities(merged);
      saveActivities(contractAddr, cid, merged);
    } catch (err) {
      console.error('Failed to load on-chain activity', err);
    }
  }, [getContract, loadSavedActivities, saveActivities]);

  const attachContract = useCallback(async (address, web3Signer, web3Provider, account) => {
    const contract = getContract(address, web3Signer || web3Provider);
    const code = await web3Provider.getCode(address);
    if (!code || code === '0x') {
      throw new Error('No contract found at that address. Please make sure MetaMask is connected to the correct network (e.g. Sepolia Testnet) where the contract was deployed.');
    }
    const ownerThreshold = await contract.threshold();
    if (ownerThreshold >= ethers.MaxUint256) {
      throw new Error('Contract deployed but not initialized. Run setup() or redeploy from the app.');
    }
    let owner;
    try {
      owner = await contract.owner();
    } catch {
      const list = await contract.getOwners();
      owner = list[0] || '';
    }
    let deployer = '';
    try {
      deployer = await contract.deployer();
    } catch {}
    setContractAddress(address);
    setContractOwner(owner);
    setContractDeployer(deployer);
    setIsContractReady(true);

    const network = await web3Provider.getNetwork();
    const cid = Number(network.chainId);

    // Track current storage key so addActivity can persist immediately
    const key = `mz_activity_${cid}_${address.toLowerCase()}`;
    localStorage.setItem('mz_last_contract_key', key);

    // Restore saved history immediately (before the async chain fetch completes)
    const saved = loadSavedActivities(address, cid);
    if (saved.length > 0) setActivities(saved);

    if (account) {
      localStorage.setItem(storageKey(account, cid), address);
    }
    await refreshBalances(account, address, web3Provider);
    await refreshWalletState(address, web3Provider, account);
    await loadOnChainActivity(address, web3Provider);
    loadPendingTxs(address, cid);
    return owner;
  }, [getContract, refreshBalances, refreshWalletState, loadOnChainActivity, loadPendingTxs, loadSavedActivities]);

  const afterTx = useCallback(async () => {
    await refreshBalances(userAddress, contractAddress, provider);
    await refreshWalletState(contractAddress, provider, userAddress);
  }, [userAddress, contractAddress, provider, refreshBalances, refreshWalletState]);

  const [localPrivateKey, setLocalPrivateKey] = useState("");
  const [eoaBalance, setEoaBalance] = useState("0");

  const disconnectWallet = () => {
    setProvider(null);
    setSigner(null);
    setUserAddress("");
    setContractAddress("");
    setContractOwner("");
    setContractDeployer("");
    setContractBalance("0");
    setIsContractReady(false);
    setIsOwnerConnected(false);
    setWalletType(null);
    setOwners([]);
    setGuardians([]);
    setTokens([]);
    setActivities([]);
    setPendingTxs([]);
    localStorage.removeItem('mz_last_contract_key');
    localStorage.removeItem("mz_wallet_type");
  };

  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.request({ method: 'eth_accounts' }).then((accounts) => {
        if (accounts?.length) {
          connectWallet();
        }
      }).catch(() => {});

      const handleAccounts = (accounts) => {
        if (accounts.length > 0) {
          connectWallet();
        } else {
          disconnectWallet();
        }
      };

      const handleChain = () => {
        window.location.reload();
      };

      window.ethereum.on('accountsChanged', handleAccounts);
      window.ethereum.on('chainChanged', handleChain);

      return () => {
        if (window.ethereum.removeListener) {
          window.ethereum.removeListener('accountsChanged', handleAccounts);
          window.ethereum.removeListener('chainChanged', handleChain);
        }
      };
    }
  }, []);

  const refreshEoaBalance = async () => {
    if (provider && userAddress) {
      try {
        const bal = await provider.getBalance(userAddress);
        setEoaBalance(ethers.formatEther(bal).substring(0, 6));
      } catch (err) {
        console.error("Failed to fetch EOA balance", err);
      }
    }
  };

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert("Please install MetaMask!");
      return null;
    }
    try {
      setIsBusy(true);
      await window.ethereum.request({ method: "eth_requestAccounts" });
      const web3Provider = new ethers.BrowserProvider(window.ethereum);
      const web3Signer = await web3Provider.getSigner();
      const account = await web3Signer.getAddress();
      const network = await web3Provider.getNetwork();
      const cid = Number(network.chainId);

      setProvider(web3Provider);
      setSigner(web3Signer);
      setUserAddress(account);
      setWalletType("metamask");
      localStorage.setItem("mz_wallet_type", "metamask");
      setChainId(cid);

      const netName = network.name === "unknown" ? "Sepolia Testnet" : (network.name.charAt(0).toUpperCase() + network.name.slice(1));
      setCurrentNetwork(cid === 11155111 ? "Sepolia Testnet" : netName);

      const bal = await web3Provider.getBalance(account);
      setEoaBalance(ethers.formatEther(bal).substring(0, 6));

      let attached = false;
      let saved = localStorage.getItem(storageKey(account, cid));
      if (saved) {
        try {
          await attachContract(saved, web3Signer, web3Provider, account);
          attached = true;
        } catch (err) {
          console.warn('Saved contract could not be attached', err);
          if (localStorage.getItem(storageKey(account, cid))) {
            localStorage.removeItem(storageKey(account, cid));
          }
        }
      }

      if (!attached) {
        const fallbackAddr = '0xFa0A0d715979960634D53283AB2cd92780B1Df10';
        try {
          await attachContract(fallbackAddr, web3Signer, web3Provider, account);
          attached = true;
          saved = fallbackAddr;
        } catch (err) {
          console.warn('Fallback contract could not be attached', err);
          await refreshBalances(account, '', web3Provider);
        }
      }

      if (!attached) {
        console.log('No contract found or attached. Automatically deploying...');
        try {
          const deployedAddr = await deployContractWith(web3Signer, web3Provider, account, cid);
          if (deployedAddr) {
            attached = true;
            saved = deployedAddr;
          }
        } catch (err) {
          console.error('Auto-deployment failed', err);
        }
      }

      return {
        provider: web3Provider,
        signer: web3Signer,
        account,
        chainId: cid,
        attached,
        contractAddress: attached ? saved : '',
      };
    } catch (err) {
      console.error(err);
      alert("Failed to connect MetaMask.");
      return null;
    } finally {
      setIsBusy(false);
    }
  };

  function withBytecode(bytecode) {
    return bytecode.startsWith('0x') ? bytecode : `0x${bytecode}`;
  }

  async function deployContractWith(web3Signer, web3Provider, account, cid) {
    if (!web3Signer) {
      alert('Please connect wallet first');
      return null;
    }

    let ownersList = [account];
    let deployThreshold = 1;
    const wantMultisig = window.confirm("Do you want to deploy as a multi-sig wallet with a second owner immediately?");
    if (wantMultisig) {
      const addr = window.prompt("Enter the second owner address:");
      if (addr && ethers.isAddress(addr)) {
        ownersList.push(addr);
        const th = window.prompt("Enter signature threshold (1 or 2):", "2");
        deployThreshold = Number(th) === 2 ? 2 : 1;
      } else {
        alert("Invalid address. Deploying as single owner instead.");
      }
    }

    setIsBusy(true);
    try {
      const factory = new ethers.ContractFactory(
        SimpleWalletData.abi,
        withBytecode(SimpleWalletData.bytecode),
        web3Signer
      );
      const contract = await factory.deploy(ownersList, deployThreshold);
      await contract.waitForDeployment();
      
      const deployedAddress = await contract.getAddress();

      // Wait for RPC node to propagate the contract code
      let code = await web3Provider.getCode(deployedAddress);
      while (!code || code === '0x') {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        code = await web3Provider.getCode(deployedAddress);
      }

      let owner = account;
      try {
        const owners = await contract.getOwners();
        owner = owners[0];
      } catch (e) {}
      setContractAddress(deployedAddress);
      setContractOwner(owner);
      setIsContractReady(true);
      setIsLocked(false);
      setGuardians([]);
      setTokens([]);
      setOwners(ownersList);
      setThreshold(deployThreshold);
      localStorage.setItem(storageKey(account, cid), deployedAddress);
      await refreshBalances(account, deployedAddress, web3Provider);
      await refreshWalletState(deployedAddress, web3Provider);

      addActivity({
        type: 'contract',
        title: 'Deployed Smart Wallet',
        subtitle: `Address: ${shortAddr(deployedAddress)}`,
        amount: '',
        date: new Date().toLocaleTimeString(),
        status: 'Confirmed',
        isUserOp: false,
      });
      return deployedAddress;
    } catch (err) {
      console.error(err);
      alert(formatError(err) || 'Deployment failed. You need Sepolia ETH for gas.');
      return null;
    } finally {
      setIsBusy(false);
    }
  }

  const deployContract = async () => {
    if (!signer) {
      const session = await connectWallet();
      if (!session) return null;
      if (session.attached) return session.contractAddress;
      return deployContractWith(session.signer, session.provider, session.account, session.chainId);
    }
    return deployContractWith(signer, provider, userAddress, chainId);
  };

  const ensureDeployed = async () => {
    if (isContractReady && contractAddress) return contractAddress;

    if (!signer) {
      const session = await connectWallet();
      if (session && session.attached && session.contractAddress) return session.contractAddress;
    }

    alert("Please connect or import a deployed smart contract wallet address first.");
    return null;
  };

  const importContract = async (address) => {
    if (!signer || !provider) return alert('Please connect wallet first');
    if (!ethers.isAddress(address)) return alert('Invalid contract address');
    setIsBusy(true);
    try {
      await attachContract(address, signer, provider, userAddress);
      addActivity({
        type: 'contract',
        title: 'Imported Smart Wallet',
        subtitle: `Address: ${shortAddr(address)}`,
        amount: '',
        date: new Date().toLocaleTimeString(),
        status: 'Confirmed',
        isUserOp: false,
      });
      return true;
    } catch (err) {
      console.error(err);
      alert(formatError(err));
      return false;
    } finally {
      setIsBusy(false);
    }
  };

  const runTx = async (fn, activity) => {
    if (!signer || !contractAddress) return false;
    setIsBusy(true);
    try {
      const contract = getContract(contractAddress, signer);
      const tx = await fn(contract);
      await tx.wait();
      if (activity) {
        addActivity({
          ...activity,
          date: new Date().toLocaleTimeString(),
          status: 'Confirmed',
          txHash: tx.hash,
        });
      }
      await afterTx();
      return true;
    } catch (err) {
      console.error(err);
      alert(formatError(err));
      return false;
    } finally {
      setIsBusy(false);
    }
  };
  const deposit = async (amount) => {
    const netDetails = getNetworkDetails(chainId);
    return runTx(
      (c) => c.deposit({ value: ethers.parseEther(amount) }),
      {
        type: 'receive',
        title: `Deposited ${netDetails.nativeSymbol}`,
        subtitle: `Into: ${shortAddr(contractAddress)}`,
        amount: `+${amount} ${netDetails.nativeSymbol}`,
        isUserOp: false,
        fromAddr: userAddress,
        toAddr: contractAddress,
        rawAmount: amount,
        tokenSymbol: netDetails.nativeSymbol,
      }
    );
  };

  const withdraw = async (amount) => {
    const value = ethers.parseEther(amount);
    const data = encodeWithdraw(value);
    const msg = buildSafeTxMessage({ to: contractAddress, value: 0n, data });
    const netDetails = getNetworkDetails(chainId);
    return proposeOrExecute(
      msg,
      `Withdraw ${amount} ${netDetails.nativeSymbol} to primary owner`,
      'withdraw',
      {
        type: 'send',
        title: `Withdrew ${netDetails.nativeSymbol}`,
        subtitle: `To: ${shortAddr(owners[0] || userAddress)}`,
        amount: `-${amount} ${netDetails.nativeSymbol}`,
        isUserOp: true,
        fromAddr: contractAddress,
        toAddr: owners[0] || userAddress,
        rawAmount: amount,
        tokenSymbol: netDetails.nativeSymbol,
      }
    );
  };

  const withdrawAll = async () => {
    const data = encodeWithdrawAll();
    const msg = buildSafeTxMessage({ to: contractAddress, value: 0n, data });
    const netDetails = getNetworkDetails(chainId);
    return proposeOrExecute(
      msg,
      `Withdraw all ${netDetails.nativeSymbol} to primary owner`,
      'withdraw_all',
      {
        type: 'send',
        title: `Withdrew all ${netDetails.nativeSymbol}`,
        subtitle: `To: ${shortAddr(owners[0] || userAddress)}`,
        amount: `-${contractBalance} ${netDetails.nativeSymbol}`,
        isUserOp: true,
        fromAddr: contractAddress,
        toAddr: owners[0] || userAddress,
        rawAmount: contractBalance,
        tokenSymbol: netDetails.nativeSymbol,
      }
    );
  };
  const changeWalletThreshold = async (newThreshold) => {
    const data = encodeChangeThreshold(newThreshold);
    const msg = buildSafeTxMessage({ to: contractAddress, value: 0n, data });
    return proposeOrExecute(
      msg,
      `Change wallet threshold to ${newThreshold}`,
      'change_threshold',
      {
        type: 'contract',
        title: 'Threshold Changed',
        subtitle: `New threshold: ${newThreshold}`,
        amount: '',
        isUserOp: true,
      }
    );
  };

  const addToken = async (tokenAddress) => {
    if (!signer || !contractAddress) return false;
    if (!ethers.isAddress(tokenAddress)) {
      alert('Invalid token address');
      return false;
    }
    const cleanAddr = tokenAddress.toLowerCase();
    if (untrackedTokens.includes(cleanAddr)) {
      setUntrackedTokens(prev => {
        const next = prev.filter(a => a !== cleanAddr);
        localStorage.setItem("mz_untracked_tokens", JSON.stringify(next));
        return next;
      });
      if (provider) {
        await refreshWalletState(contractAddress, provider, userAddress);
      }
      alert("Token restored successfully!");
      return true;
    }
    const iface = new ethers.Interface(SimpleWalletData.abi);
    const data = iface.encodeFunctionData('trackToken', [tokenAddress]);
    const msg = buildSafeTxMessage({ to: contractAddress, value: 0n, data });
    return proposeOrExecute(
      msg,
      `Track ERC-20 Token: ${shortAddr(tokenAddress)}`,
      'track_token',
      {
        type: 'contract',
        title: 'Tracked Token',
        subtitle: `Address: ${shortAddr(tokenAddress)}`,
        amount: '',
        isUserOp: true,
      }
    );
  };

  const removeToken = async (tokenAddress) => {
    if (!tokenAddress) return;
    const cleanAddr = tokenAddress.toLowerCase();
    setUntrackedTokens(prev => {
      const next = [...prev, cleanAddr];
      localStorage.setItem("mz_untracked_tokens", JSON.stringify(next));
      return next;
    });
    setTokens(prev => prev.filter(t => t.address.toLowerCase() !== cleanAddr));
    alert("Token removed from display.");
  };

  const addOwner = async (ownerAddr, newThreshold) => {
    if (!signer || !contractAddress) return false;
    if (!ethers.isAddress(ownerAddr)) {
      alert('Invalid owner address');
      return false;
    }
    const data = encodeAddOwner(ownerAddr, newThreshold);
    const msg = buildSafeTxMessage({ to: contractAddress, value: 0n, data });
    return proposeOrExecute(
      msg,
      `Add Owner: ${shortAddr(ownerAddr)} (threshold: ${newThreshold})`,
      'add_owner',
      {
        type: 'contract',
        title: 'Add Owner Propose',
        subtitle: `Owner: ${shortAddr(ownerAddr)}`,
        amount: '',
        isUserOp: true,
      }
    );
  };

  const removeOwner = async (ownerAddr, newThreshold) => {
    if (!signer || !contractAddress) return false;
    if (!ethers.isAddress(ownerAddr)) {
      alert('Invalid owner address');
      return false;
    }
    const data = encodeRemoveOwner(ownerAddr, newThreshold);
    const msg = buildSafeTxMessage({ to: contractAddress, value: 0n, data });
    return proposeOrExecute(
      msg,
      `Remove Owner: ${shortAddr(ownerAddr)} (threshold: ${newThreshold})`,
      'remove_owner',
      {
        type: 'contract',
        title: 'Remove Owner Propose',
        subtitle: `Owner: ${shortAddr(ownerAddr)}`,
        amount: '',
        isUserOp: true,
      }
    );
  };

  const addGuardian = async (guardianAddr) => {
    if (!signer || !contractAddress) return false;
    if (!ethers.isAddress(guardianAddr)) {
      alert('Invalid guardian address');
      return false;
    }
    const data = encodeAddGuardian(guardianAddr);
    const msg = buildSafeTxMessage({ to: contractAddress, value: 0n, data });
    return proposeOrExecute(
      msg,
      `Add Guardian: ${shortAddr(guardianAddr)}`,
      'add_guardian',
      {
        type: 'contract',
        title: 'Add Guardian Propose',
        subtitle: `Guardian: ${shortAddr(guardianAddr)}`,
        amount: '',
        isUserOp: true,
      }
    );
  };

  const removeGuardian = async (guardianAddr) => {
    if (!signer || !contractAddress) return false;
    if (!ethers.isAddress(guardianAddr)) {
      alert('Invalid guardian address');
      return false;
    }
    const data = encodeRemoveGuardian(guardianAddr);
    const msg = buildSafeTxMessage({ to: contractAddress, value: 0n, data });
    return proposeOrExecute(
      msg,
      `Remove Guardian: ${shortAddr(guardianAddr)}`,
      'remove_guardian',
      {
        type: 'contract',
        title: 'Remove Guardian Propose',
        subtitle: `Guardian: ${shortAddr(guardianAddr)}`,
        amount: '',
        isUserOp: true,
      }
    );
  };

  const lockWallet = async () => {
    if (!signer || !contractAddress) return false;
    const data = encodeLockWallet();
    const msg = buildSafeTxMessage({ to: contractAddress, value: 0n, data });
    return proposeOrExecute(
      msg,
      `Lock Smart Wallet`,
      'lock_wallet',
      {
        type: 'contract',
        title: 'Lock Wallet Propose',
        subtitle: `Status: Locked`,
        amount: '',
        isUserOp: true,
      }
    );
  };

  const unlockWallet = async () => {
    if (!signer || !contractAddress) return false;
    setIsBusy(true);
    try {
      const contract = getContract(contractAddress, signer);
      const tx = await contract.unlockWallet();
      await tx.wait();
      
      addActivity({
        type: 'contract',
        title: 'Unlocked Smart Wallet',
        subtitle: `Direct contract execution`,
        amount: '',
        date: new Date().toLocaleTimeString(),
        status: 'Confirmed',
        txHash: tx.hash,
        isUserOp: false,
      });
      await afterTx();
      alert('Wallet unlocked successfully!');
      return true;
    } catch (err) {
      console.error(err);
      alert(formatError(err));
      return false;
    } finally {
      setIsBusy(false);
    }
  };


  const proposeOrExecute = async (txMessage, description, txType, activity) => {
    if (!signer || !contractAddress || !provider) {
      alert('Wallet connection missing');
      return false;
    }
    setIsBusy(true);
    try {
      const contract = getContract(contractAddress, signer);
      const currentNonce = Number(await contract.nonce());
      const message = buildSafeTxMessage({ ...txMessage, nonce: BigInt(currentNonce) });

      if (threshold === 1) {
        // Direct execution for threshold = 1
        const tx = await contract.execTransactionFromOwner(
          message.to,
          message.value,
          message.data,
          message.operation
        );
        await tx.wait();
        if (activity) {
          addActivity({
            ...activity,
            date: new Date().toLocaleTimeString(),
            status: 'Confirmed',
            txHash: tx.hash,
            isUserOp: true,
          });
        }
        await afterTx();
        return true;
      } else {
        // Threshold > 1: Propose EIP-712 transaction
        const txHash = await contract.getTransactionHash(
          message.to,
          message.value,
          message.data,
          message.operation,
          message.nonce
        );

        const isUserOwner = owners.some((o) => o.toLowerCase() === userAddress.toLowerCase());
        const isUserDeployer = contractDeployer && userAddress.toLowerCase() === contractDeployer.toLowerCase();

        if (!isUserOwner && !isUserDeployer) {
          alert('Only owners or the deployer can propose transactions');
          return false;
        }

        let signatures = {};
        if (isUserOwner) {
          const signature = await signSafeTransaction(signer, contractAddress, chainId, message);
          signatures[userAddress.toLowerCase()] = signature;
        }

        const newTx = {
          id: txHash,
          to: message.to,
          value: message.value.toString(),
          data: message.data,
          operation: Number(message.operation),
          nonce: currentNonce,
          description,
          txType,
          signatures,
          timestamp: Date.now(),
        };

        const key = `mz_pending_${chainId}_${contractAddress.toLowerCase()}`;
        const stored = localStorage.getItem(key);
        let txs = [];
        if (stored) {
          try { txs = JSON.parse(stored); } catch (e) {}
        }
        txs = txs.filter((t) => t.id !== txHash);
        txs.push(newTx);
        savePendingTxs(contractAddress, chainId, txs);

        if (isUserOwner) {
          alert('Transaction proposed and signed successfully! Use the top-left dropdown to switch accounts and add more signatures in the Pending tab.');
        } else {
          alert('Transaction proposed successfully! Use the top-left dropdown to switch to owner accounts and sign this transaction in the Pending tab.');
        }
        return true;
      }
    } catch (err) {
      console.error(err);
      alert(formatError(err));
      return false;
    } finally {
      setIsBusy(false);
    }
  };

  const signPendingTx = async (txId) => {
    if (!signer || !contractAddress || !provider) return false;
    setIsBusy(true);
    try {
      const key = `mz_pending_${chainId}_${contractAddress.toLowerCase()}`;
      const stored = localStorage.getItem(key);
      if (!stored) return false;
      let txs = JSON.parse(stored);
      const txIndex = txs.findIndex((t) => t.id === txId);
      if (txIndex === -1) {
        alert('Transaction not found');
        return false;
      }

      const pendingTx = txs[txIndex];
      const isUserOwner = owners.some((o) => o.toLowerCase() === userAddress.toLowerCase());
      if (!isUserOwner) {
        alert('Only owners can sign transactions');
        return false;
      }

      if (pendingTx.signatures[userAddress.toLowerCase()]) {
        alert('You have already signed this transaction');
        return false;
      }

      const message = buildSafeTxMessage({
        to:        pendingTx.to,
        value:     BigInt(pendingTx.value),
        data:      pendingTx.data,
        operation: pendingTx.operation,
        nonce:     BigInt(pendingTx.nonce),
      });

      const signature = await signSafeTransaction(signer, contractAddress, chainId, message);
      pendingTx.signatures[userAddress.toLowerCase()] = signature;

      txs[txIndex] = pendingTx;
      savePendingTxs(contractAddress, chainId, txs);
      alert('Signature added successfully!');
      return true;
    } catch (err) {
      console.error(err);
      alert(formatError(err));
      return false;
    } finally {
      setIsBusy(false);
    }
  };

  const executePendingTx = async (txId) => {
    if (!signer || !contractAddress || !provider) return false;
    setIsBusy(true);
    try {
      const key = `mz_pending_${chainId}_${contractAddress.toLowerCase()}`;
      const stored = localStorage.getItem(key);
      if (!stored) return false;
      let txs = JSON.parse(stored);
      const txIndex = txs.findIndex((t) => t.id === txId);
      if (txIndex === -1) {
        alert('Transaction not found');
        return false;
      }

      const pendingTx = txs[txIndex];

      // Any owner can submit once threshold signatures are collected
      const isUserOwner = owners.some((o) => o.toLowerCase() === userAddress.toLowerCase());
      if (!isUserOwner) {
        alert('Only an owner can execute transactions.');
        return false;
      }

      const collectedSigs = Object.keys(pendingTx.signatures).length;
      if (collectedSigs < threshold) {
        alert(`Need at least ${threshold} signatures, but only have ${collectedSigs}. Ask the other owners to sign first.`);
        return false;
      }

      const packed = packSignatures(pendingTx.signatures);
      const contract = getContract(contractAddress, signer);

      const tx = await contract.execTransaction(
        pendingTx.to,
        pendingTx.value,
        pendingTx.data,
        pendingTx.operation,
        packed
      );
      await tx.wait();

      const updatedTxs = txs.filter((t) => t.id !== txId);
      savePendingTxs(contractAddress, chainId, updatedTxs);
      const netDetails = getNetworkDetails(chainId);
      addActivity({
        type: 'send',
        title: pendingTx.description,
        subtitle: `Safe tx executed`,
        amount: pendingTx.value !== '0' ? `-${ethers.formatEther(pendingTx.value)} ${netDetails.nativeSymbol}` : '',
        date: new Date().toLocaleTimeString(),
        status: 'Confirmed',
        txHash: tx.hash,
        isUserOp: true,
        fromAddr: contractAddress,
        toAddr: pendingTx.to,
        rawAmount: pendingTx.value !== '0' ? ethers.formatEther(pendingTx.value) : '0',
        tokenSymbol: netDetails.nativeSymbol,
      });
      await afterTx();
      alert('Transaction executed successfully on-chain!');
      return true;
    } catch (err) {
      console.error(err);
      alert(formatError(err));
      return false;
    } finally {
      setIsBusy(false);
    }
  };

  const rejectPendingTx = async (txId) => {
    const key = `mz_pending_${chainId}_${contractAddress.toLowerCase()}`;
    const stored = localStorage.getItem(key);
    if (!stored) return false;
    try {
      let txs = JSON.parse(stored);
      const updatedTxs = txs.filter((t) => t.id !== txId);
      savePendingTxs(contractAddress, chainId, updatedTxs);
      alert('Transaction proposal removed');
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const executeSend = async (recipient, amount, tokenAddress) => {
    if (!ethers.isAddress(recipient)) {
      alert('Invalid recipient address');
      return false;
    }
    const netDetails = getNetworkDetails(chainId);
    if (tokenAddress && tokenAddress !== 'ETH') {
      if (!ethers.isAddress(tokenAddress)) {
        alert('Invalid token');
        return false;
      }
      const token = tokens.find((t) => t.address.toLowerCase() === tokenAddress.toLowerCase());
      const decimals = token?.decimals ?? 18;
      const symbol = token?.symbol || 'TOKEN';
      const amountWei = ethers.parseUnits(amount, decimals);
      const msg = encodeTokenTransfer(tokenAddress, recipient, amountWei, decimals);
      return proposeOrExecute(
        msg,
        `Send ${amount} ${symbol} to ${shortAddr(recipient)}`,
        'token_transfer',
        {
          type: 'send',
          title: `Sent ${symbol}`,
          subtitle: `To: ${shortAddr(recipient)}`,
          amount: `-${amount} ${symbol}`,
          fromAddr: contractAddress,
          toAddr: recipient,
          rawAmount: amount,
          tokenSymbol: symbol,
        }
      );
    }

    const value = ethers.parseEther(amount);
    const msg = encodeEthTransfer(recipient, value);
    return proposeOrExecute(
      msg,
      `Send ${amount} ${netDetails.nativeSymbol} to ${shortAddr(recipient)}`,
      'eth_transfer',
      {
        type: 'send',
        title: `Sent ${netDetails.nativeSymbol}`,
        subtitle: `To: ${shortAddr(recipient)}`,
        amount: `-${amount} ${netDetails.nativeSymbol}`,
        fromAddr: contractAddress,
        toAddr: recipient,
        rawAmount: amount,
        tokenSymbol: netDetails.nativeSymbol,
      }
    );
  };

  useEffect(() => {
    if (!window.ethereum) return undefined;
    const reload = () => window.location.reload();
    window.ethereum.on('chainChanged', reload);
    window.ethereum.on('accountsChanged', reload);
    return () => {
      window.ethereum.removeListener('chainChanged', reload);
      window.ethereum.removeListener('accountsChanged', reload);
    };
  }, []);

  const importPrivateKey = async (index, privateKey) => {
    if (!privateKey) return false;
    let cleanKey = privateKey.trim();
    if (!cleanKey.startsWith("0x")) {
      cleanKey = "0x" + cleanKey;
    }
    try {
      const wallet = new ethers.Wallet(cleanKey);
      const addr = wallet.address;
      setLocalAccounts(prev => {
        const next = [...prev];
        next[index] = { ...next[index], address: addr, privateKey: cleanKey, type: "local" };
        localStorage.setItem("mz_local_accounts", JSON.stringify(next));
        return next;
      });
      alert(`Imported private key successfully for Account ${index + 1}!`);
      return true;
    } catch (e) {
      alert("Invalid private key format.");
      return false;
    }
  };

  const switchActiveAccount = async (index) => {
    if (index === 0) {
      setActiveAccountIndex(0);
      if (provider) {
        try {
          const web3Signer = await provider.getSigner();
          const account = await web3Signer.getAddress();
          setSigner(web3Signer);
          setUserAddress(account);
          const bal = await provider.getBalance(account);
          setEoaBalance(ethers.formatEther(bal).substring(0, 6));
          await refreshBalances(account, contractAddress, provider);
        } catch (e) {
          console.error("Failed to connect MetaMask signer", e);
        }
      }
    } else {
      const target = localAccounts[index];
      if (!target.privateKey) {
        alert("Please import a private key first.");
        return;
      }
      if (!provider) {
        alert("Please connect MetaMask first.");
        return;
      }
      try {
        const localSigner = new ethers.Wallet(target.privateKey, provider);
        setActiveAccountIndex(index);
        setSigner(localSigner);
        setUserAddress(target.address);
        const bal = await provider.getBalance(target.address);
        setEoaBalance(ethers.formatEther(bal).substring(0, 6));
        await refreshBalances(target.address, contractAddress, provider);
      } catch (e) {
        console.error("Failed to switch to local signer", e);
      }
    }
  };

  const switchToSepolia = async () => {
    if (!window.ethereum) return;
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: '0xaa36a7' }],
      });
    } catch (err) {
      if (err.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: '0xaa36a7',
                chainName: 'Sepolia Test Network',
                rpcUrls: ['https://ethereum-sepolia-rpc.publicnode.com'],
                nativeCurrency: {
                  name: 'Sepolia Ether',
                  symbol: 'SEP',
                  decimals: 18,
                },
                blockExplorerUrls: ['https://sepolia.etherscan.io'],
              },
            ],
          });
        } catch (addErr) {
          console.error(addErr);
        }
      }
    }
  };

  const value = {
    provider,
    signer,
    userAddress,
    userBalance,
    contractAddress,
    contractOwner,
    contractDeployer,
    contractBalance,
    currentNetwork,
    chainId,
    isContractReady,
    isOwnerConnected,
    isBusy,
    isLocked,
    activities,
    tokens,
    guardians,
    owners,
    threshold,
    nonce,
    eoaBalance,
    refreshEoaBalance,
    dex: DEX_BY_CHAIN[chainId] || null,
    walletType,
    disconnectWallet,
    connectWallet,
    deployContract,
    ensureDeployed,
    importContract,
    deposit,
    executeSend,
    changeWalletThreshold,
    addToken,
    removeToken,
    addOwner,
    removeOwner,
    addGuardian,
    removeGuardian,
    lockWallet,
    unlockWallet,


    pendingTxs,
    signPendingTx,
    executePendingTx,
    rejectPendingTx,
    switchToSepolia,
    localAccounts,
    activeAccountIndex,
    importPrivateKey,
    switchActiveAccount,
    refreshBalances: () => refreshBalances(userAddress, contractAddress, provider),

    theme,
    setTheme,
    language,
    setLanguage,
    localCurrency,
    setLocalCurrency,
    accountIcon,
    setAccountIcon,
    showDefaultAddress,
    setShowDefaultAddress,
    defaultAddressNetwork,
    setDefaultAddressNetwork,
    fullSizeView,
    setFullSizeView,
    institutionalWallets,
    setInstitutionalWallets,
    t,
  };

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  );
};
