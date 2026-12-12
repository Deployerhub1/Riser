// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./Ownable.sol";
import "./IERC20.sol";

interface IVRFCoordinator {
    function requestRandomNumbers(uint32 numNumbers, uint256 seed) external returns (uint256);
}

contract CovenantHouse is Ownable {
    IERC20 public riser;                 // set later after Curve launch
    address public vrfCoordinator;
    address public deadWallet;

    uint256 public bank;
    uint256 public burned;
    uint256 public nonce;
    uint256 public stakerPot;
    uint256 public buybackBalance;

    mapping(address => uint256) public vault;
    mapping(uint256 => address) public requestPlayer;
    mapping(uint256 => uint256) public requestStake;

    event Deposited(address indexed player, uint256 amount);
    event Withdrawn(address indexed player, uint256 amount);
    event BankFunded(uint256 amount);
    event TokenSet(address token);
    event VRFRequested(uint256 requestId, address player);
    event GameSettled(address player, bool won, uint256 payout);

    constructor(address _vrf) {
        vrfCoordinator = _vrf;
    }

    function setToken(address _token) external onlyOwner {
        require(address(riser) == address(0), "Already set");
        riser = IERC20(_token);
        emit TokenSet(_token);
    }

    function setDeadWallet(address _dead) external onlyOwner { deadWallet = _dead; }
    function setVRF(address _vrf) external onlyOwner { vrfCoordinator = _vrf; }

    function deposit(uint256 amount) external {
        require(address(riser) != address(0), "Token not set");
        require(amount > 0, "Zero");
        require(riser.transferFrom(msg.sender, address(this), amount), "Transfer failed");
        vault[msg.sender] += amount;
        emit Deposited(msg.sender, amount);
    }

    function withdraw(uint256 amount) external {
        require(vault[msg.sender] >= amount, "Insufficient vault");
        vault[msg.sender] -= amount;
        require(riser.transfer(msg.sender, amount), "Transfer failed");
        emit Withdrawn(msg.sender, amount);
    }

    function fundBank(uint256 amount) external onlyOwner {
        require(address(riser) != address(0), "Token not set");
        require(riser.transferFrom(msg.sender, address(this), amount), "Transfer failed");
        bank += amount;
        emit BankFunded(amount);
    }

    function playDice(uint256 stake) external {
        require(address(riser) != address(0), "Token not set");
        require(stake >= 1e18 && stake <= 500_000e18, "Stake range");
        require(vault[msg.sender] >= stake, "Vault low");
        vault[msg.sender] -= stake;

        uint256 seed = uint256(keccak256(abi.encode(msg.sender, nonce++, block.timestamp)));
        uint256 requestId = IVRFCoordinator(vrfCoordinator).requestRandomNumbers(1, seed);
        requestPlayer[requestId] = msg.sender;
        requestStake[requestId] = stake;
        emit VRFRequested(requestId, msg.sender);
    }

    function rawFulfillRandomNumbers(uint256 requestId, uint256[] memory randomNumbers) external {
        require(msg.sender == vrfCoordinator, "Only VRF");
        address player = requestPlayer[requestId];
        require(player != address(0), "Unknown");
        uint256 stake = requestStake[requestId];
        uint256 rand = randomNumbers[0];

        bool win = (rand % 100) < 48;
        if (win) {
            uint256 payout = stake * 2;
            require(bank >= payout, "Bank low");
            bank -= payout;
            vault[player] += payout;
            emit GameSettled(player, true, payout);
        } else {
            stakerPot += stake * 10 / 100;
            emit GameSettled(player, false, 0);
        }
        delete requestPlayer[requestId];
        delete requestStake[requestId];
    }
}
