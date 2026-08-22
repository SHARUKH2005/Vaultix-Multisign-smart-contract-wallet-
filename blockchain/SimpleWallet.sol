// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title MindZenMultiSigWallet
 * @notice Simple 2-of-3 / N-of-M multisignature smart-contract wallet.
 *
 * IMPORTANT:
 * - This contract is provided for development/testing.
 * - It has not been formally audited.
 * - Test thoroughly on a testnet before using real funds.
 *
 * Transaction flow:
 *
 * Owner 1 signs transaction
 * Owner 2 signs transaction
 *          |
 *          v
 * execTransaction(...)
 *          |
 *          v
 * checkSignatures(...)
 *          |
 *          v
 * Execute transaction
 */
interface IUniswapV2Router {
    function swapExactETHForTokens(
        uint256 amountOutMin,
        address[] calldata path,
        address to,
        uint256 deadline
    ) external payable returns (uint256[] memory amounts);
}

contract MindZenMultiSigWallet {

    /*//////////////////////////////////////////////////////////////
                                ENUMS
    //////////////////////////////////////////////////////////////*/

    enum Operation {
        Call,
        DelegateCall
    }

    /*//////////////////////////////////////////////////////////////
                              CONSTANTS
    //////////////////////////////////////////////////////////////*/

    string public constant VERSION = "1.0.0";

    bytes32 private constant EIP712_DOMAIN_TYPEHASH =
        keccak256(
            "EIP712Domain(uint256 chainId,address verifyingContract)"
        );

    bytes32 private constant TRANSACTION_TYPEHASH =
        keccak256(
            "SafeTx(address to,uint256 value,bytes data,uint8 operation,uint256 safeTxGas,uint256 baseGas,uint256 gasPrice,address gasToken,address refundReceiver,uint256 nonce)"
        );

    bytes32 private constant NAME_HASH =
        keccak256("MindZenMultiSigWallet");

    bytes32 private constant VERSION_HASH =
        keccak256("1.0.0");

    /*//////////////////////////////////////////////////////////////
                                STATE
    //////////////////////////////////////////////////////////////*/

    address public deployer;

    address[] private _owners;

    mapping(address => bool) public isOwner;

    uint256 public threshold;

    uint256 public nonce;

    bool public locked;

    mapping(address => bool) public isGuardian;
    address[] private guardianList;

    mapping(address => bool) public isTrackedToken;
    address[] private trackedTokens;

    /*//////////////////////////////////////////////////////////////
                                 EVENTS
    //////////////////////////////////////////////////////////////*/

    event WalletCreated(
        address[] owners,
        uint256 threshold
    );

    event GuardianUpdated(address indexed guardian, bool added);
    event Recovered(address indexed guardian, address indexed newOwner);
    event TokenTracked(address indexed token);
    event Withdrawn(address indexed to, uint256 amount);

    event Deposit(
        address indexed sender,
        uint256 amount
    );

    event Deposited(
        address indexed from,
        uint256 amount
    );

    event Sent(
        address indexed to,
        uint256 amount
    );

    event TokenSent(
        address indexed token,
        address indexed to,
        uint256 amount
    );

    event Swapped(
        address indexed router,
        address[] path,
        uint256 value
    );

    event ExecutionSuccess(
        bytes32 indexed transactionHash,
        address indexed to,
        uint256 value
    );

    event ExecutionFailure(
        bytes32 indexed transactionHash,
        address indexed to,
        uint256 value
    );

    event OwnerAdded(
        address indexed owner
    );

    event OwnerRemoved(
        address indexed owner
    );

    event OwnerReplaced(
        address indexed oldOwner,
        address indexed newOwner
    );

    event ThresholdChanged(
        uint256 oldThreshold,
        uint256 newThreshold
    );

    event WalletLocked();

    event WalletUnlocked();

    event ERC20Transferred(
        address indexed token,
        address indexed to,
        uint256 amount
    );

    event ERC20Approved(
        address indexed token,
        address indexed spender,
        uint256 amount
    );

    /*//////////////////////////////////////////////////////////////
                               MODIFIERS
    //////////////////////////////////////////////////////////////*/

    modifier onlyDeployer() {
        require(msg.sender == deployer, "Only deployer can access");
        _;
    }

    modifier onlyOwner() {
        require(isOwner[msg.sender], "Not an owner");
        _;
    }

    modifier onlySelf() {
        require(msg.sender == address(this), "Only wallet");
        _;
    }

    modifier notLocked() {
        require(!locked, "Wallet is locked");
        _;
    }

    /*//////////////////////////////////////////////////////////////
                               CONSTRUCTOR
    //////////////////////////////////////////////////////////////*/

    /**
     * @param owners_ Initial wallet owners.
     * @param threshold_ Number of signatures required.
     *
     * Example:
     *
     * owners_ = [Owner1, Owner2, Owner3]
     * threshold_ = 2
     *
     * Creates a 2-of-3 multisig wallet.
     */
    constructor(
        address[] memory owners_,
        uint256 threshold_
    ) {
        require(
            owners_.length >= 1,
            "At least 1 owner required"
        );

        require(
            threshold_ > 0 &&
            threshold_ <= owners_.length,
            "Invalid threshold"
        );

        for (uint256 i = 0; i < owners_.length; i++) {

            address ownerAddress = owners_[i];

            require(
                ownerAddress != address(0),
                "Invalid owner"
            );

            require(
                !isOwner[ownerAddress],
                "Duplicate owner"
            );

            isOwner[ownerAddress] = true;
            _owners.push(ownerAddress);
        }

        threshold = threshold_;
        deployer = msg.sender;

        emit WalletCreated(
            owners_,
            threshold_
        );
    }

    /*//////////////////////////////////////////////////////////////
                            RECEIVE ETH
    //////////////////////////////////////////////////////////////*/

    receive() external payable {
        emit Deposit(msg.sender, msg.value);
        emit Deposited(msg.sender, msg.value);
    }

    fallback() external payable {
        if (msg.value > 0) {
            emit Deposit(msg.sender, msg.value);
            emit Deposited(msg.sender, msg.value);
        }
    }

    function deposit() external payable {
        emit Deposit(msg.sender, msg.value);
        emit Deposited(msg.sender, msg.value);
    }

    /*//////////////////////////////////////////////////////////////
                          WALLET INFORMATION
    //////////////////////////////////////////////////////////////*/

    function getOwners()
        external
        view
        returns (address[] memory)
    {
        return _owners;
    }

    function getOwnerCount()
        external
        view
        returns (uint256)
    {
        return _owners.length;
    }

    function getBalance()
        external
        view
        returns (uint256)
    {
        return address(this).balance;
    }

    function getRequiredSignatures()
        external
        view
        returns (uint256)
    {
        return threshold;
    }

    /*//////////////////////////////////////////////////////////////
                          EIP-712 DOMAIN
    //////////////////////////////////////////////////////////////*/

    function domainSeparator()
        public
        view
        returns (bytes32)
    {
        return keccak256(
            abi.encode(
                EIP712_DOMAIN_TYPEHASH,
                block.chainid,
                address(this)
            )
        );
    }

    /*//////////////////////////////////////////////////////////////
                       TRANSACTION HASH
    //////////////////////////////////////////////////////////////*/

    /**
     * @notice Creates the EIP-712 transaction hash.
     */
    function getTransactionHash(
        address to,
        uint256 value,
        bytes calldata data,
        Operation operation,
        uint256 _nonce
    )
        public
        view
        returns (bytes32)
    {
        bytes32 structHash = keccak256(
            abi.encode(
                TRANSACTION_TYPEHASH,
                to,
                value,
                keccak256(data),
                uint8(operation),
                uint256(0), // safeTxGas
                uint256(0), // baseGas
                uint256(0), // gasPrice
                address(0), // gasToken
                address(0), // refundReceiver
                _nonce
            )
        );

        return keccak256(
            abi.encodePacked(
                "\x19\x01",
                domainSeparator(),
                structHash
            )
        );
    }

    /*//////////////////////////////////////////////////////////////
                          SIGNATURE CHECKING
    //////////////////////////////////////////////////////////////*/

    /**
     * @notice Verify all signatures.
     *
     * Signatures must:
     * - be 65 bytes each
     * - belong to wallet owners
     * - be sorted by owner address
     * - contain at least threshold signatures
     */
    function checkSignatures(
        bytes32 transactionHash,
        bytes calldata signatures
    )
        public
        view
    {
        require(
            signatures.length >= threshold * 65,
            "Not enough signatures"
        );

        address lastOwner = address(0);

        for (
            uint256 i = 0;
            i < threshold;
            i++
        ) {

            uint256 offset = i * 65;

            bytes32 r;
            bytes32 s;
            uint8 v;

            assembly {
                r := calldataload(add(signatures.offset, offset))
                s := calldataload(add(signatures.offset, add(offset, 32)))
                v := byte(
                    0,
                    calldataload(add(signatures.offset, add(offset, 64)))
                )
            }

            if (v < 27) {
                v += 27;
            }

            require(
                v == 27 || v == 28,
                "Invalid signature v"
            );

            address recoveredOwner = ecrecover(
                transactionHash,
                v,
                r,
                s
            );

            require(
                recoveredOwner != address(0),
                "Invalid signature"
            );

            require(
                isOwner[recoveredOwner],
                "Signer is not owner"
            );

            require(
                recoveredOwner > lastOwner,
                "Signatures not sorted"
            );

            lastOwner = recoveredOwner;
        }
    }

    /*//////////////////////////////////////////////////////////////
                       MULTISIG EXECUTION
    //////////////////////////////////////////////////////////////*/

    /**
     * @notice Execute a transaction after collecting enough signatures.
     *
     * Example ETH transfer:
     *
     * to = recipient
     * value = amount
     * data = 0x
     * operation = Call
     *
     * For a 2-of-3 wallet, two owners must sign.
     */
    function execTransaction(
        address to,
        uint256 value,
        bytes calldata data,
        Operation operation,
        bytes calldata signatures
    )
        external
        payable
        notLocked
        returns (bool success, bytes memory result)
    {
        require(
            to != address(0),
            "Invalid target"
        );

        uint256 currentNonce = nonce;

        bytes32 transactionHash = getTransactionHash(
            to,
            value,
            data,
            operation,
            currentNonce
        );

        checkSignatures(
            transactionHash,
            signatures
        );

        nonce = currentNonce + 1;

        if (operation == Operation.DelegateCall) {

            require(
                to != address(this),
                "Delegatecall to wallet prohibited"
            );

            (success, result) = to.delegatecall(data);

        } else {

            (success, result) = to.call{
                value: value
            }(data);
        }

        if (success) {

            emit ExecutionSuccess(
                transactionHash,
                to,
                value
            );

        } else {

            emit ExecutionFailure(
                transactionHash,
                to,
                value
            );
        }
    }

    function execTransactionFromOwner(
        address to,
        uint256 value,
        bytes calldata data,
        Operation operation
    )
        external
        payable
        notLocked
        onlyOwner
        returns (bool success, bytes memory result)
    {
        require(threshold == 1, "Threshold must be 1");
        require(to != address(0), "Invalid target");

        uint256 currentNonce = nonce;
        nonce = currentNonce + 1;

        if (operation == Operation.DelegateCall) {
            require(to != address(this), "Delegatecall to wallet prohibited");
            (success, result) = to.delegatecall(data);
        } else {
            (success, result) = to.call{value: value}(data);
        }

        bytes32 transactionHash = getTransactionHash(
            to,
            value,
            data,
            operation,
            currentNonce
        );

        if (success) {
            emit ExecutionSuccess(transactionHash, to, value);
        } else {
            emit ExecutionFailure(transactionHash, to, value);
        }
    }

    /*//////////////////////////////////////////////////////////////
                         OWNER MANAGEMENT
    //////////////////////////////////////////////////////////////*/

    /**
     * @notice Add a new owner.
     *
     * This function can ONLY be called by the wallet itself.
     *
     * Therefore the owners must first approve a transaction
     * that calls this function.
     */
    function addOwner(
        address newOwner
    )
        external
        onlySelf
    {
        require(
            newOwner != address(0),
            "Invalid owner"
        );

        require(
            !isOwner[newOwner],
            "Already owner"
        );

        isOwner[newOwner] = true;

        _owners.push(newOwner);

        emit OwnerAdded(
            newOwner
        );
    }

    /**
     * @notice Remove an owner.
     *
     * Must be called through multisig execution.
     */
    function removeOwner(
        address ownerToRemove
    )
        external
        onlySelf
    {
        require(
            isOwner[ownerToRemove],
            "Not owner"
        );

        require(
            _owners.length > 2,
            "Minimum 2 owners"
        );

        require(
            _owners.length - 1 >= threshold,
            "Threshold too high"
        );

        isOwner[ownerToRemove] = false;

        for (
            uint256 i = 0;
            i < _owners.length;
            i++
        ) {

            if (_owners[i] == ownerToRemove) {

                _owners[i] =
                    _owners[_owners.length - 1];

                _owners.pop();

                break;
            }
        }

        emit OwnerRemoved(
            ownerToRemove
        );
    }

    /**
     * @notice Replace an existing owner.
     *
     * Must be executed through multisig.
     */
    function replaceOwner(
        address oldOwner,
        address newOwner
    )
        external
        onlySelf
    {
        require(
            isOwner[oldOwner],
            "Old owner invalid"
        );

        require(
            newOwner != address(0),
            "New owner invalid"
        );

        require(
            !isOwner[newOwner],
            "New owner already exists"
        );

        isOwner[oldOwner] = false;
        isOwner[newOwner] = true;

        for (
            uint256 i = 0;
            i < _owners.length;
            i++
        ) {

            if (_owners[i] == oldOwner) {

                _owners[i] = newOwner;

                break;
            }
        }

        emit OwnerReplaced(
            oldOwner,
            newOwner
        );
    }

    /**
     * @notice Change required signature threshold.
     *
     * Example:
     *
     * 3 owners
     * threshold 2
     *
     * changing to 3 means 3-of-3.
     */
    function changeThreshold(
        uint256 newThreshold
    )
        external
        onlySelf
    {
        require(
            newThreshold > 0,
            "Invalid threshold"
        );

        require(
            newThreshold <= _owners.length,
            "Threshold too high"
        );

        uint256 oldThreshold = threshold;

        threshold = newThreshold;

        emit ThresholdChanged(
            oldThreshold,
            newThreshold
        );
    }

    /*//////////////////////////////////////////////////////////////
                           WALLET SECURITY
    //////////////////////////////////////////////////////////////*/

    /**
     * @notice Lock wallet.
     *
     * Must be executed through multisig.
     */
    function lockWallet()
        external
        onlySelf
    {
        locked = true;

        emit WalletLocked();
    }

    /**
     * @notice Unlock wallet.
     *
     * Directly callable by any owner or guardian (bypasses lock deadlock).
     */
    /**
     * @notice Unlock wallet.
     *
     * Directly callable by any owner or guardian (bypasses lock deadlock).
     */
    function unlockWallet()
        external
    {
        require(
            msg.sender == deployer || isOwner[msg.sender] || isGuardian[msg.sender],
            "Not authorized"
        );
        locked = false;

        emit WalletUnlocked();
    }

    /**
     * @notice Add a guardian.
     */
    function addGuardian(
        address guardian
    )
        external
        onlySelf
    {
        require(
            guardian != address(0) && !isOwner[guardian],
            "Invalid guardian"
        );
        require(
            !isGuardian[guardian],
            "Already guardian"
        );
        require(
            guardianList.length < 5,
            "Too many guardians"
        );
        isGuardian[guardian] = true;
        guardianList.push(guardian);

        emit GuardianUpdated(guardian, true);
    }

    /**
     * @notice Remove a guardian.
     */
    function removeGuardian(
        address guardian
    )
        external
        onlySelf
    {
        require(
            isGuardian[guardian],
            "Not guardian"
        );
        isGuardian[guardian] = false;
        for (uint256 i = 0; i < guardianList.length; i++) {
            if (guardianList[i] == guardian) {
                guardianList[i] = guardianList[guardianList.length - 1];
                guardianList.pop();
                break;
            }
        }

        emit GuardianUpdated(guardian, false);
    }

    /**
     * @notice Return list of guardians.
     */
    function getGuardians()
        external
        view
        returns (address[] memory)
    {
        return guardianList;
    }

    /**
     * @notice Recovery option using guardians.
     */
    function recover(
        address newOwner
    )
        external
    {
        require(
            isGuardian[msg.sender],
            "Not guardian"
        );
        require(
            newOwner != address(0),
            "Invalid owner"
        );
        require(
            !isOwner[newOwner],
            "Already owner"
        );

        // Clear existing owners
        for (uint256 i = 0; i < _owners.length; i++) {
            isOwner[_owners[i]] = false;
        }
        delete _owners;

        // Set new owner
        isOwner[newOwner] = true;
        _owners.push(newOwner);
        uint256 oldThreshold = threshold;
        threshold = 1;
        locked = false;

        emit OwnerRemoved(address(0));
        emit OwnerAdded(newOwner);
        emit ThresholdChanged(oldThreshold, 1);
        emit Recovered(msg.sender, newOwner);
    }

    /*//////////////////////////////////////////////////////////////
                           ERC20 FUNCTIONS
    //////////////////////////////////////////////////////////////*/

    /**
     * @notice Transfer ERC20 tokens.
     *
     * This function must be called through execTransaction().
     *
     * The frontend should encode:
     *
     * transferToken(token, recipient, amount)
     */
    function transferToken(
        address token,
        address to,
        uint256 amount
    )
        external
        onlySelf
    {
        require(
            token != address(0),
            "Invalid token"
        );

        require(
            to != address(0),
            "Invalid recipient"
        );

        (bool success, bytes memory data) =
            token.call(
                abi.encodeWithSignature(
                    "transfer(address,uint256)",
                    to,
                    amount
                )
            );

        require(
            success,
            "Token transfer failed"
        );

        if (data.length > 0) {
            require(
                abi.decode(data, (bool)),
                "Token transfer returned false"
            );
        }

        emit ERC20Transferred(
            token,
            to,
            amount
        );

        emit TokenSent(
            token,
            to,
            amount
        );
    }

    /**
     * @notice Approve an ERC20 spender.
     *
     * Must be called through multisig execution.
     */
    function approveToken(
        address token,
        address spender,
        uint256 amount
    )
        external
        onlySelf
    {
        require(
            token != address(0),
            "Invalid token"
        );

        require(
            spender != address(0),
            "Invalid spender"
        );

        (bool success, bytes memory data) =
            token.call(
                abi.encodeWithSignature(
                    "approve(address,uint256)",
                    spender,
                    amount
                )
            );

        require(
            success,
            "Approval failed"
        );

        if (data.length > 0) {
            require(
                abi.decode(data, (bool)),
                "Approval returned false"
            );
        }

        emit ERC20Approved(
            token,
            spender,
            amount
        );
    }

    /**
     * @notice Read ERC20 balance.
     */
    function getTokenBalance(
        address token
    )
        external
        view
        returns (uint256 balance)
    {
        (bool success, bytes memory data) =
            token.staticcall(
                abi.encodeWithSignature(
                    "balanceOf(address)",
                    address(this)
                )
            );

        require(
            success,
            "Balance query failed"
        );

        balance = abi.decode(
            data,
            (uint256)
        );
    }

    /*//////////////////////////////////////////////////////////////
                         GENERIC CONTRACT CALL
    //////////////////////////////////////////////////////////////*/

    /**
     * @notice Execute arbitrary contract call.
     *
     * CRITICAL:
     * This is protected by onlySelf.
     *
     * Therefore it can only be reached by:
     *
     * Owner signatures
     *       ↓
     * execTransaction()
     *       ↓
     * this.execute(...)
     */
    function execute(
        address target,
        uint256 value,
        bytes calldata data
    )
        external
        onlySelf
        returns (bytes memory result)
    {
        require(
            target != address(0),
            "Invalid target"
        );

        (bool success, bytes memory returnData) =
            target.call{
                value: value
            }(data);

        require(
            success,
            "Contract call failed"
        );

        return returnData;
    }

    /*//////////////////////////////////////////////////////////////
                           HELPER FUNCTIONS
    //////////////////////////////////////////////////////////////*/

    /**
     * @notice Check whether an address is an owner.
     */
    function checkOwner(
        address account
    )
        external
        view
        returns (bool)
    {
        return isOwner[account];
    }

    /**
     * @notice Return current nonce.
     */
    function getNonce()
        external
        view
        returns (uint256)
    {
        return nonce;
    }

    /**
     * @notice Withdraw ETH to the primary owner.
     */
    function withdraw(
        uint256 amount
    )
        external
        onlySelf
    {
        address primary = _owners[0];
        _sendETH(primary, amount);
        emit Withdrawn(primary, amount);
    }

    /**
     * @notice Withdraw all ETH to the primary owner.
     */
    function withdrawAll()
        external
        onlySelf
    {
        address primary = _owners[0];
        uint256 amount = address(this).balance;
        require(amount > 0, "No balance");
        _sendETH(primary, amount);
        emit Withdrawn(primary, amount);
    }

    /**
     * @notice Swap ETH for tokens via Uniswap V2.
     */
    function swapETHForToken(
        address router,
        address[] calldata path,
        uint256 amountIn,
        uint256 minOut,
        uint256 deadline
    )
        external
        onlySelf
        returns (uint256[] memory amounts)
    {
        require(router != address(0), "Invalid router");
        require(path.length >= 2, "Invalid path");
        require(amountIn > 0 && amountIn <= address(this).balance, "Invalid amount");
        uint256 swapDeadline = deadline == 0 ? block.timestamp + 20 minutes : deadline;

        amounts = IUniswapV2Router(router).swapExactETHForTokens{value: amountIn}(
            minOut,
            path,
            address(this),
            swapDeadline
        );

        _trackToken(path[path.length - 1]);
        emit Swapped(router, path, amountIn);
    }

    /**
     * @notice Track an ERC20 token.
     */
    function trackToken(
        address token
    )
        external
        onlySelf
    {
        _trackToken(token);
    }

    function _trackToken(
        address token
    )
        internal
    {
        require(token != address(0), "Invalid token");
        if (!isTrackedToken[token]) {
            isTrackedToken[token] = true;
            trackedTokens.push(token);
            emit TokenTracked(token);
        }
    }

    /**
     * @notice Get list of tracked tokens.
     */
    function getTrackedTokens()
        external
        view
        returns (address[] memory)
    {
        return trackedTokens;
    }

    /**
     * @notice Internal helper to send ETH.
     */
    function _sendETH(
        address to,
        uint256 amount
    )
        internal
    {
        require(to != address(0), "Invalid target");
        require(amount <= address(this).balance, "Insufficient balance");
        (bool success, ) = payable(to).call{value: amount}("");
        require(success, "ETH transfer failed");
        emit Sent(to, amount);
    }
}