'use client';

import { useState, useMemo, useCallback } from 'react';
import { parseEther, type Hash } from 'viem';
import { usePreviewFee } from '@/lib/hooks';
import { useWallet } from '@/lib/wallet-context';
import { feeToPercent, formatScore, scoreToMode } from '@/lib/fee-utils';
import { ADDRESSES, POOL_KEY, explorerTx, truncateHash } from '@/lib/contracts';
import { mockERC20Abi, poolSwapTestAbi } from '@/lib/abi';
import { publicClient } from '@/lib/viem-client';
import { xlayerTestnet } from '@/lib/viem-client';
import { Info, Spinner, Refresh, ExternalLink } from '../icons';

type TxPhase = 'idle' | 'minting' | 'approving' | 'swapping' | 'confirmed' | 'error';

const MINT_AMOUNT = parseEther('100');
const MAX_UINT256 = 2n ** 256n - 1n;
const MIN_SQRT_PRICE_X96 = 4295128740n;
const MAX_SQRT_PRICE_X96 = 1461446703485210103287273052203988822378723970341n;

interface SwapLabProps {
  onSwapConfirmed?: () => void;
}

export default function SwapLab({ onSwapConfirmed }: SwapLabProps) {
  const [amountStr, setAmountStr] = useState('0.0001');
  const [zeroForOne, setZeroForOne] = useState(true);
  const [phase, setPhase] = useState<TxPhase>('idle');
  const [txHash, setTxHash] = useState<Hash | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const { address, isConnected, isCorrectNetwork, walletClient, connect, switchNetwork } = useWallet();

  const amount = useMemo(() => {
    try {
      const parsed = parseEther(amountStr || '0');
      return -parsed;
    } catch {
      return -100000000000000n;
    }
  }, [amountStr]);

  const preview = usePreviewFee(zeroForOne, amount, refreshKey);

  const feeColor = zeroForOne ? 'delta-up' : 'delta-down';
  const feeArrow = zeroForOne ? '↑' : '↓';
  const projMode = scoreToMode(preview.projectedScore);
  const projModeColor =
    preview.projectedScore > 0
      ? '#B7791F'
      : preview.projectedScore < 0
        ? '#137A3D'
        : 'var(--text-2)';

  const resetTx = useCallback(() => {
    setPhase('idle');
    setTxHash(null);
    setErrorMsg(null);
  }, []);

  const handleMintAndApprove = useCallback(async () => {
    if (!walletClient || !address) return;
    setPhase('minting');
    setErrorMsg(null);
    try {
      const mintAHash = await walletClient.writeContract({
        chain: xlayerTestnet,
        account: address,
        address: ADDRESSES.mockTokenA,
        abi: mockERC20Abi,
        functionName: 'mint',
        args: [address, MINT_AMOUNT],
      });
      await publicClient.waitForTransactionReceipt({ hash: mintAHash });

      const mintBHash = await walletClient.writeContract({
        chain: xlayerTestnet,
        account: address,
        address: ADDRESSES.mockTokenB,
        abi: mockERC20Abi,
        functionName: 'mint',
        args: [address, MINT_AMOUNT],
      });
      await publicClient.waitForTransactionReceipt({ hash: mintBHash });

      setPhase('approving');

      const approveAHash = await walletClient.writeContract({
        chain: xlayerTestnet,
        account: address,
        address: ADDRESSES.mockTokenA,
        abi: mockERC20Abi,
        functionName: 'approve',
        args: [ADDRESSES.swapRouter, MAX_UINT256],
      });
      await publicClient.waitForTransactionReceipt({ hash: approveAHash });

      const approveBHash = await walletClient.writeContract({
        chain: xlayerTestnet,
        account: address,
        address: ADDRESSES.mockTokenB,
        abi: mockERC20Abi,
        functionName: 'approve',
        args: [ADDRESSES.swapRouter, MAX_UINT256],
      });
      await publicClient.waitForTransactionReceipt({ hash: approveBHash });

      setPhase('idle');
    } catch (err) {
      console.error('Mint/approve failed:', err);
      setPhase('error');
      setErrorMsg(err instanceof Error ? err.message : 'Mint or approve failed');
    }
  }, [walletClient, address]);

  const handleSwap = useCallback(async () => {
    if (!walletClient || !address) return;
    const absAmount = parseEther(amountStr || '0');
    if (absAmount === 0n) return;

    setPhase('swapping');
    setErrorMsg(null);
    setTxHash(null);

    try {
      const hash = await walletClient.writeContract({
        chain: xlayerTestnet,
        account: address,
        address: ADDRESSES.swapRouter,
        abi: poolSwapTestAbi,
        functionName: 'swap',
        args: [
          { ...POOL_KEY },
          {
            zeroForOne,
            amountSpecified: -absAmount,
            sqrtPriceLimitX96: zeroForOne ? MIN_SQRT_PRICE_X96 : MAX_SQRT_PRICE_X96,
          },
          { takeClaims: false, settleUsingBurn: false },
          '0x' as `0x${string}`,
        ],
      });

      setTxHash(hash);
      await publicClient.waitForTransactionReceipt({ hash });
      setPhase('confirmed');
      setRefreshKey((k) => k + 1);
      onSwapConfirmed?.();
    } catch (err) {
      console.error('Swap failed:', err);
      setPhase('error');
      setErrorMsg(err instanceof Error ? err.message : 'Swap transaction failed');
    }
  }, [walletClient, address, amountStr, zeroForOne, onSwapConfirmed]);

  const isBusy = phase === 'minting' || phase === 'approving' || phase === 'swapping';

  return (
    <div className="card card-pad">
      <div className="card-head">
        <div>
          <div className="card-title">Swap Lab</div>
          <div className="card-sub">
            {isConnected && isCorrectNetwork ? 'connected to X Layer Testnet' : 'demo controller for the Hook'}
          </div>
        </div>
        <span className="badge" style={{ height: 24, fontSize: 11, padding: '0 9px' }}>
          {isConnected && isCorrectNetwork ? (
            <>
              <span className="dot" style={{ background: 'var(--success)', width: 6, height: 6 }} />
              Live
            </>
          ) : (
            <>
              <Spinner />
              Demo mode
            </>
          )}
        </span>
      </div>

      <div className="pair-display">
        <div className="pair-tokens">
          <span className="token-icon icon-a">B</span>
          <span className="token-icon icon-b stack">A</span>
          <span style={{ marginLeft: 4 }}>rX-B / rX-A</span>
        </div>
        <span className="pair-label">Fixed pair</span>
      </div>

      <div className="amount-row">
        <input
          className="amount-input num"
          value={amountStr}
          onChange={(e) => setAmountStr(e.target.value)}
          placeholder="0.0001"
          disabled={isBusy}
        />
        <div className="amount-side">
          rX-B
          <b>exactIn</b>
        </div>
      </div>

      <div className="seg-label">Swap direction</div>
      <div className="seg">
        <button
          className={`seg-btn${zeroForOne ? ' active' : ''}`}
          onClick={() => setZeroForOne(true)}
          disabled={isBusy}
        >
          <span className="dot-mini dot-w" />
          Same-side pressure
        </button>
        <button
          className={`seg-btn${!zeroForOne ? ' active' : ''}`}
          onClick={() => setZeroForOne(false)}
          disabled={isBusy}
        >
          <span className="dot-mini dot-g" />
          Rebalance the pool
        </button>
      </div>

      <div className="preview">
        <div className="preview-row">
          <span className="k">Estimated fee for this swap</span>
          <span className={`v num ${feeColor}`}>
            {feeToPercent(preview.fee)} {feeArrow}
          </span>
        </div>
        <div className="preview-row">
          <span className="k">flowScore after swap</span>
          <span className="v num">
            {formatScore(preview.currentScore)} →{' '}
            <span className={feeColor}>{formatScore(preview.projectedScore)}</span>
          </span>
        </div>
        <div className="preview-row">
          <span className="k">Pool mode after swap</span>
          <span className="v" style={{ color: projModeColor }}>
            {projMode}
          </span>
        </div>
      </div>

      {!isConnected ? (
        <button className="btn btn-primary btn-lg" onClick={connect}>
          Connect Wallet to Swap
        </button>
      ) : !isCorrectNetwork ? (
        <button className="btn btn-danger btn-lg" onClick={switchNetwork}>
          Switch to X Layer Testnet
        </button>
      ) : (
        <>
          <div className="setup-row">
            <button
              className="btn"
              onClick={handleMintAndApprove}
              disabled={isBusy}
            >
              {phase === 'minting' ? 'Minting...' : phase === 'approving' ? 'Approving...' : 'Mint & Approve Tokens'}
            </button>
          </div>
          <button
            className="btn btn-primary btn-lg"
            onClick={handleSwap}
            disabled={isBusy}
          >
            {phase === 'swapping' ? (
              <>
                <span className="spinning"><Refresh /></span>
                Swapping...
              </>
            ) : (
              'Execute Swap'
            )}
          </button>
        </>
      )}

      {phase === 'confirmed' && txHash && (
        <div className="tx-status success">
          <span>Swap confirmed</span>
          <a className="mono" href={explorerTx(txHash)} target="_blank" rel="noopener noreferrer">
            {truncateHash(txHash)} <ExternalLink />
          </a>
          <button className="btn btn-sm" onClick={resetTx} style={{ marginLeft: 'auto' }}>
            <Refresh /> New Swap
          </button>
        </div>
      )}

      {phase === 'error' && errorMsg && (
        <div className="tx-status error">
          <span>{errorMsg.length > 80 ? errorMsg.slice(0, 80) + '...' : errorMsg}</span>
          <button className="btn btn-sm" onClick={resetTx} style={{ marginLeft: 'auto' }}>
            Retry
          </button>
        </div>
      )}

      <div className="footnote">
        <Info />
        Testnet mock tokens — no real value
      </div>
    </div>
  );
}
