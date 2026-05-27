export const CHAIN_ID = 1952;
export const RPC_URL = 'https://testrpc.xlayer.tech';
export const EXPLORER_URL = 'https://www.okx.com/web3/explorer/xlayer-test';

export const ADDRESSES = {
  poolManager: '0x9cA04A8d79dFd4Ec967708E1a6335E2995Db6ace',
  modifyLiquidityRouter: '0xF66c4Eb2a30409a494FBACb9521a513aD793048A',
  swapRouter: '0x4124D427b6644F9e800Be587189b369fA607B8E7',
  mockTokenA: '0x9Be0ad966B54E35546C65ba3727175e64636A857',
  mockTokenB: '0x9940Dd1Ac0Dd4ca3D96D74FeFb9A9D957BF97314',
  rebalanceXHook: '0x5D38dc5aB586c2Eb96d7545eb694f50A29C650C0',
  demoExecutor: '0x2FF2BF302F81F06a998195c35aEdAA48244289Dd',
} as const;

export const POOL_ID =
  '0x3d90487c852a832f51c06f198bb1df30ddb9a42edaa52dc9894d4729c598a862' as const;

export const POOL_KEY = {
  currency0: '0x9940Dd1Ac0Dd4ca3D96D74FeFb9A9D957BF97314',
  currency1: '0x9Be0ad966B54E35546C65ba3727175e64636A857',
  fee: 0x800000,
  tickSpacing: 60,
  hooks: '0x5D38dc5aB586c2Eb96d7545eb694f50A29C650C0',
} as const;

export function explorerAddress(addr: string) {
  return `${EXPLORER_URL}/address/${addr}`;
}

export function explorerTx(hash: string) {
  return `${EXPLORER_URL}/tx/${hash}`;
}

export function truncateAddress(addr: string) {
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

export function truncateHash(hash: string, front = 6, back = 4) {
  return `${hash.slice(0, front)}...${hash.slice(-back)}`;
}
