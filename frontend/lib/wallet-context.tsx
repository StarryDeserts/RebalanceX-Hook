'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';
import {
  createWalletClient,
  custom,
  type WalletClient,
  type Address,
} from 'viem';
import { xlayerTestnet } from './viem-client';
import { CHAIN_ID } from './contracts';

interface Ethereum {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  on: (event: string, handler: (...args: unknown[]) => void) => void;
  removeListener: (event: string, handler: (...args: unknown[]) => void) => void;
}

interface WalletState {
  address: Address | null;
  chainId: number | null;
  isConnected: boolean;
  isCorrectNetwork: boolean;
  walletClient: WalletClient | null;
  connect: () => Promise<void>;
  disconnect: () => void;
  switchNetwork: () => Promise<void>;
}

const WalletContext = createContext<WalletState>({
  address: null,
  chainId: null,
  isConnected: false,
  isCorrectNetwork: false,
  walletClient: null,
  connect: async () => {},
  disconnect: () => {},
  switchNetwork: async () => {},
});

export function useWallet() {
  return useContext(WalletContext);
}

function getEthereum(): Ethereum | null {
  if (typeof window !== 'undefined' && (window as unknown as { ethereum?: Ethereum }).ethereum) {
    return (window as unknown as { ethereum: Ethereum }).ethereum;
  }
  return null;
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const [address, setAddress] = useState<Address | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);

  const isConnected = address !== null;
  const isCorrectNetwork = chainId === CHAIN_ID;

  const walletClient =
    isConnected && isCorrectNetwork && getEthereum()
      ? createWalletClient({
          account: address!,
          chain: xlayerTestnet,
          transport: custom(getEthereum()!),
        })
      : null;

  const connect = useCallback(async () => {
    const eth = getEthereum();
    if (!eth) {
      alert('Please install MetaMask or another wallet extension.');
      return;
    }
    try {
      const accounts = (await eth.request({ method: 'eth_requestAccounts' })) as string[];
      if (accounts[0]) setAddress(accounts[0] as Address);
      const hex = (await eth.request({ method: 'eth_chainId' })) as string;
      setChainId(parseInt(hex, 16));
    } catch (err) {
      console.error('Wallet connect failed:', err);
    }
  }, []);

  const disconnect = useCallback(() => {
    setAddress(null);
    setChainId(null);
  }, []);

  const switchNetwork = useCallback(async () => {
    const eth = getEthereum();
    if (!eth) return;
    const hex = `0x${CHAIN_ID.toString(16)}`;
    try {
      await eth.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: hex }] });
      setChainId(CHAIN_ID);
    } catch (err: unknown) {
      if ((err as { code?: number }).code === 4902) {
        try {
          await eth.request({
            method: 'wallet_addEthereumChain',
            params: [{
              chainId: hex,
              chainName: 'X Layer Testnet',
              nativeCurrency: { name: 'OKB', symbol: 'OKB', decimals: 18 },
              rpcUrls: ['https://testrpc.xlayer.tech'],
              blockExplorerUrls: ['https://www.okx.com/web3/explorer/xlayer-test'],
            }],
          });
          setChainId(CHAIN_ID);
        } catch (addErr) {
          console.error('Failed to add network:', addErr);
        }
      }
    }
  }, []);

  useEffect(() => {
    const eth = getEthereum();
    if (!eth) return;

    const onAccounts = (...args: unknown[]) => {
      const accs = args[0] as string[];
      setAddress(accs.length > 0 ? (accs[0] as Address) : null);
    };
    const onChain = (...args: unknown[]) => {
      setChainId(parseInt(args[0] as string, 16));
    };

    eth.on('accountsChanged', onAccounts);
    eth.on('chainChanged', onChain);

    (async () => {
      try {
        const accs = (await eth.request({ method: 'eth_accounts' })) as string[];
        if (accs[0]) {
          setAddress(accs[0] as Address);
          const hex = (await eth.request({ method: 'eth_chainId' })) as string;
          setChainId(parseInt(hex, 16));
        }
      } catch {}
    })();

    return () => {
      eth.removeListener('accountsChanged', onAccounts);
      eth.removeListener('chainChanged', onChain);
    };
  }, []);

  return (
    <WalletContext.Provider
      value={{ address, chainId, isConnected, isCorrectNetwork, walletClient, connect, disconnect, switchNetwork }}
    >
      {children}
    </WalletContext.Provider>
  );
}
