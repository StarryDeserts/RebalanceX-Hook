// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {BaseHook} from "@openzeppelin/uniswap-hooks/base/BaseHook.sol";
import {BaseOverrideFee} from "@openzeppelin/uniswap-hooks/fee/BaseOverrideFee.sol";
import {BalanceDelta} from "@uniswap/v4-core/src/types/BalanceDelta.sol";
import {Hooks} from "@uniswap/v4-core/src/libraries/Hooks.sol";
import {IPoolManager} from "@uniswap/v4-core/src/interfaces/IPoolManager.sol";
import {LPFeeLibrary} from "@uniswap/v4-core/src/libraries/LPFeeLibrary.sol";
import {PoolId, PoolIdLibrary} from "@uniswap/v4-core/src/types/PoolId.sol";
import {PoolKey} from "@uniswap/v4-core/src/types/PoolKey.sol";
import {SwapParams} from "@uniswap/v4-core/src/types/PoolOperation.sol";

contract RebalanceXHook is BaseOverrideFee, Ownable {
    using LPFeeLibrary for uint24;
    using PoolIdLibrary for PoolKey;

    struct FlowState {
        int8 flowScore;
        uint256 lastBlock;
    }

    int8 public constant MIN_FLOW_SCORE = -3;
    int8 public constant MAX_FLOW_SCORE = 3;

    uint24 public constant BASE_FEE = 3_000;
    uint24 public constant MIN_FEE = 500;
    uint24 public constant MAX_FEE = 10_000;

    uint24 internal constant FEE_SCORE_1_SAME = 5_000;
    uint24 internal constant FEE_SCORE_1_OPPOSITE = 2_000;
    uint24 internal constant FEE_SCORE_2_SAME = 8_000;
    uint24 internal constant FEE_SCORE_2_OPPOSITE = 1_000;
    uint24 internal constant FEE_SCORE_3_SAME = 10_000;
    uint24 internal constant FEE_SCORE_3_OPPOSITE = 500;

    bool public poolConfigured;
    bytes32 public configuredPoolId;

    mapping(bytes32 poolId => FlowState state) private _flowStates;

    event PoolConfigSet(bytes32 indexed poolId, uint24 baseFee, uint24 minFee, uint24 maxFee);
    event FlowStateUpdated(
        bytes32 indexed poolId,
        int8 oldScore,
        int8 decayedScore,
        int8 newScore,
        bool zeroForOne,
        uint256 amountAbs,
        uint24 appliedFee
    );

    error DuplicatePoolConfig(bytes32 existingPoolId, bytes32 newPoolId);
    error ExactOutNotSupported();
    error InvalidHookAddress(address expected, address actual);
    error NonDynamicFeePool(uint24 fee);
    error UnconfiguredPool(bytes32 poolId);

    constructor(IPoolManager _poolManager, address initialOwner) BaseHook(_poolManager) Ownable(initialOwner) {}

    function setPoolConfig(PoolKey calldata key) external onlyOwner {
        bytes32 poolId = _poolId(key);

        if (poolConfigured && configuredPoolId != poolId) revert DuplicatePoolConfig(configuredPoolId, poolId);
        if (address(key.hooks) != address(this)) revert InvalidHookAddress(address(this), address(key.hooks));
        if (!key.fee.isDynamicFee()) revert NonDynamicFeePool(key.fee);

        poolConfigured = true;
        configuredPoolId = poolId;

        FlowState storage state = _flowStates[poolId];
        if (state.lastBlock == 0) state.lastBlock = block.number;

        emit PoolConfigSet(poolId, BASE_FEE, MIN_FEE, MAX_FEE);
    }

    function getFlowState(PoolKey calldata key) external view returns (int8 flowScore, uint256 lastBlock) {
        bytes32 poolId = _requireConfiguredPool(key);
        FlowState storage state = _flowStates[poolId];
        return (state.flowScore, state.lastBlock);
    }

    function previewFee(PoolKey calldata key, bool zeroForOne, int256 amountSpecified)
        external
        view
        returns (uint24 fee, int8 currentScore, int8 projectedScore)
    {
        _requireExactIn(amountSpecified);

        bytes32 poolId = _requireConfiguredPool(key);
        FlowState storage state = _flowStates[poolId];

        currentScore = _decayedScore(state.flowScore, state.lastBlock);
        fee = _feeFor(currentScore, zeroForOne);
        projectedScore = _applyDirection(currentScore, zeroForOne);
    }

    function getHookPermissions() public pure override returns (Hooks.Permissions memory permissions) {
        return Hooks.Permissions({
            beforeInitialize: false,
            afterInitialize: true,
            beforeAddLiquidity: false,
            afterAddLiquidity: false,
            beforeRemoveLiquidity: false,
            afterRemoveLiquidity: false,
            beforeSwap: true,
            afterSwap: true,
            beforeDonate: false,
            afterDonate: false,
            beforeSwapReturnDelta: false,
            afterSwapReturnDelta: false,
            afterAddLiquidityReturnDelta: false,
            afterRemoveLiquidityReturnDelta: false
        });
    }

    function _afterInitialize(address sender, PoolKey calldata key, uint160 sqrtPriceX96, int24 tick)
        internal
        override
        returns (bytes4)
    {
        bytes4 selector = super._afterInitialize(sender, key, sqrtPriceX96, tick);

        bytes32 poolId = _requireConfiguredPool(key);
        FlowState storage state = _flowStates[poolId];
        state.lastBlock = block.number;

        return selector;
    }

    function _getFee(address, PoolKey calldata key, SwapParams calldata params, bytes calldata)
        internal
        view
        override
        returns (uint24)
    {
        _requireExactIn(params.amountSpecified);

        bytes32 poolId = _requireConfiguredPool(key);
        FlowState storage state = _flowStates[poolId];

        return _feeFor(_decayedScore(state.flowScore, state.lastBlock), params.zeroForOne);
    }

    function _afterSwap(address, PoolKey calldata key, SwapParams calldata params, BalanceDelta, bytes calldata)
        internal
        override
        returns (bytes4, int128)
    {
        _requireExactIn(params.amountSpecified);

        bytes32 poolId = _requireConfiguredPool(key);
        _updateFlowState(poolId, _flowStates[poolId], params.zeroForOne, params.amountSpecified);

        return (this.afterSwap.selector, 0);
    }

    function _updateFlowState(bytes32 poolId, FlowState storage state, bool zeroForOne, int256 amountSpecified)
        internal
    {
        int8 oldScore = state.flowScore;
        int8 decayedScore = _decayedScore(oldScore, state.lastBlock);
        uint24 appliedFee = _feeFor(decayedScore, zeroForOne);
        int8 newScore = _applyDirection(decayedScore, zeroForOne);

        state.flowScore = newScore;
        state.lastBlock = block.number;

        emit FlowStateUpdated(
            poolId, oldScore, decayedScore, newScore, zeroForOne, _absAmount(amountSpecified), appliedFee
        );
    }

    function _requireConfiguredPool(PoolKey calldata key) internal view returns (bytes32 poolId) {
        poolId = _poolId(key);
        if (!poolConfigured || configuredPoolId != poolId) revert UnconfiguredPool(poolId);
    }

    function _requireExactIn(int256 amountSpecified) internal pure {
        if (amountSpecified >= 0) revert ExactOutNotSupported();
    }

    function _poolId(PoolKey calldata key) internal pure returns (bytes32) {
        PoolKey memory keyMemory = key;
        return PoolId.unwrap(keyMemory.toId());
    }

    function _decayedScore(int8 score, uint256 lastBlock) internal view returns (int8) {
        if (score == 0) return 0;

        uint256 elapsed = block.number > lastBlock ? block.number - lastBlock : 0;
        uint8 magnitude = _absScore(score);
        if (elapsed >= magnitude) return 0;

        if (elapsed == 0) return score;
        if (elapsed == 1) return score > 0 ? score - 1 : score + 1;
        if (elapsed == 2) return score > 0 ? score - 2 : score + 2;
        return 0;
    }

    function _applyDirection(int8 score, bool zeroForOne) internal pure returns (int8) {
        int16 nextScore = int16(score) + (zeroForOne ? int16(1) : int16(-1));
        return _clampScore(nextScore);
    }

    function _clampScore(int16 score) internal pure returns (int8) {
        if (score > MAX_FLOW_SCORE) return MAX_FLOW_SCORE;
        if (score < MIN_FLOW_SCORE) return MIN_FLOW_SCORE;
        if (score == 0) return 0;
        if (score == 1) return 1;
        if (score == 2) return 2;
        if (score == 3) return 3;
        if (score == -1) return -1;
        if (score == -2) return -2;
        return -3;
    }

    function _feeFor(int8 score, bool zeroForOne) internal pure returns (uint24) {
        uint8 magnitude = _absScore(score);
        if (magnitude == 0) return BASE_FEE;

        bool sameDirection = _isSameDirection(score, zeroForOne);
        if (magnitude == 1) return sameDirection ? FEE_SCORE_1_SAME : FEE_SCORE_1_OPPOSITE;
        if (magnitude == 2) return sameDirection ? FEE_SCORE_2_SAME : FEE_SCORE_2_OPPOSITE;
        return sameDirection ? FEE_SCORE_3_SAME : FEE_SCORE_3_OPPOSITE;
    }

    function _isSameDirection(int8 score, bool zeroForOne) internal pure returns (bool) {
        return score > 0 ? zeroForOne : !zeroForOne;
    }

    function _absScore(int8 score) internal pure returns (uint8) {
        return uint8(score < 0 ? -score : score);
    }

    function _absAmount(int256 amountSpecified) internal pure returns (uint256 amount) {
        assembly ("memory-safe") {
            amount := sub(0, amountSpecified)
        }
    }
}
