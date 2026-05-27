export const rebalanceXHookAbi = [
  {
    type: 'function',
    name: 'getFlowState',
    inputs: [
      {
        name: 'key',
        type: 'tuple',
        components: [
          { name: 'currency0', type: 'address' },
          { name: 'currency1', type: 'address' },
          { name: 'fee', type: 'uint24' },
          { name: 'tickSpacing', type: 'int24' },
          { name: 'hooks', type: 'address' },
        ],
      },
    ],
    outputs: [
      { name: 'flowScore', type: 'int8' },
      { name: 'lastBlock', type: 'uint256' },
    ],
    stateMutability: 'view',
  },
  {
    type: 'function',
    name: 'previewFee',
    inputs: [
      {
        name: 'key',
        type: 'tuple',
        components: [
          { name: 'currency0', type: 'address' },
          { name: 'currency1', type: 'address' },
          { name: 'fee', type: 'uint24' },
          { name: 'tickSpacing', type: 'int24' },
          { name: 'hooks', type: 'address' },
        ],
      },
      { name: 'zeroForOne', type: 'bool' },
      { name: 'amountSpecified', type: 'int256' },
    ],
    outputs: [
      { name: 'fee', type: 'uint24' },
      { name: 'currentScore', type: 'int8' },
      { name: 'projectedScore', type: 'int8' },
    ],
    stateMutability: 'view',
  },
  {
    type: 'function',
    name: 'poolConfigured',
    inputs: [],
    outputs: [{ name: '', type: 'bool' }],
    stateMutability: 'view',
  },
  {
    type: 'event',
    name: 'FlowStateUpdated',
    inputs: [
      { name: 'poolId', type: 'bytes32', indexed: true },
      { name: 'oldScore', type: 'int8', indexed: false },
      { name: 'decayedScore', type: 'int8', indexed: false },
      { name: 'newScore', type: 'int8', indexed: false },
      { name: 'zeroForOne', type: 'bool', indexed: false },
      { name: 'amountAbs', type: 'uint256', indexed: false },
      { name: 'appliedFee', type: 'uint24', indexed: false },
    ],
  },
] as const;
