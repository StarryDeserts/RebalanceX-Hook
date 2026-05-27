'use client';

import { useEffect, useState, useCallback } from 'react';
import { publicClient } from './viem-client';
import { rebalanceXHookAbi } from './abi';
import { ADDRESSES, POOL_KEY } from './contracts';
import { computeFee } from './fee-utils';

interface FlowState {
  flowScore: number;
  lastBlock: bigint;
  isLive: boolean;
}

const FALLBACK_FLOW: FlowState = { flowScore: 2, lastBlock: 31409654n, isLive: false };

export function useFlowState(): FlowState & { refresh: () => void } {
  const [state, setState] = useState<FlowState>(FALLBACK_FLOW);
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const result = await publicClient.readContract({
          address: ADDRESSES.rebalanceXHook,
          abi: rebalanceXHookAbi,
          functionName: 'getFlowState',
          args: [POOL_KEY],
        });
        if (!cancelled) {
          setState({
            flowScore: Number(result[0]),
            lastBlock: result[1],
            isLive: true,
          });
        }
      } catch {
        if (!cancelled) setState(FALLBACK_FLOW);
      }
    })();
    return () => { cancelled = true; };
  }, [refreshKey]);

  return { ...state, refresh };
}

interface PreviewFee {
  fee: number;
  currentScore: number;
  projectedScore: number;
  isLive: boolean;
}

export function usePreviewFee(
  zeroForOne: boolean,
  amount: bigint = -100000000000000n,
  refreshKey: number = 0,
): PreviewFee {
  const fallbackScore = 2;
  const sameDir = zeroForOne;
  const fallback: PreviewFee = {
    fee: computeFee(fallbackScore, sameDir),
    currentScore: fallbackScore,
    projectedScore: sameDir ? Math.min(fallbackScore + 1, 3) : Math.max(fallbackScore - 1, -3),
    isLive: false,
  };

  const [state, setState] = useState<PreviewFee>(fallback);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const result = await publicClient.readContract({
          address: ADDRESSES.rebalanceXHook,
          abi: rebalanceXHookAbi,
          functionName: 'previewFee',
          args: [POOL_KEY, zeroForOne, amount],
        });
        if (!cancelled) {
          setState({
            fee: Number(result[0]),
            currentScore: Number(result[1]),
            projectedScore: Number(result[2]),
            isLive: true,
          });
        }
      } catch {
        if (!cancelled) setState(fallback);
      }
    })();
    return () => { cancelled = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zeroForOne, amount.toString(), refreshKey]);

  return state;
}
