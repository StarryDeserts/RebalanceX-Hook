import { createPublicClient, defineChain, http } from 'viem';
import { CHAIN_ID, RPC_URL } from './contracts';

export const xlayerTestnet = defineChain({
  id: CHAIN_ID,
  name: 'X Layer Testnet',
  nativeCurrency: { name: 'OKB', symbol: 'OKB', decimals: 18 },
  rpcUrls: {
    default: { http: [RPC_URL] },
  },
  blockExplorers: {
    default: {
      name: 'OKLink',
      url: 'https://www.okx.com/web3/explorer/xlayer-test',
    },
  },
  testnet: true,
});

export const publicClient = createPublicClient({
  chain: xlayerTestnet,
  transport: http(RPC_URL),
});
