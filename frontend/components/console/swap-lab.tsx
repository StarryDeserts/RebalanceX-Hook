'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { decodeErrorResult, formatUnits, parseUnits, type Hash } from 'viem';
import { usePreviewFee } from '@/lib/hooks';
import { useWallet } from '@/lib/wallet-context';
import { feeToPercent, formatScore, scoreToMode } from '@/lib/fee-utils';
import { ADDRESSES, POOL_KEY, explorerTx, truncateAddress, truncateHash } from '@/lib/contracts';
import { erc20ErrorAbi, mockERC20Abi, poolSwapTestAbi } from '@/lib/abi';
import { publicClient } from '@/lib/viem-client';
import { xlayerTestnet } from '@/lib/viem-client';
import { Info, Spinner, Refresh, ExternalLink } from '../icons';

type TxPhase = 'idle' | 'minting' | 'approving' | 'checking' | 'signing' | 'swapping' | 'confirmed' | 'error';

type InputToken = {
  key: 'a' | 'b';
  address: typeof ADDRESSES.mockTokenA | typeof ADDRESSES.mockTokenB;
  symbol: 'rX-A' | 'rX-B';
};

type TokenSnapshot = {
  balance: bigint;
  allowance: bigint;
  decimals: number;
};

type TokenState = {
  a: TokenSnapshot;
  b: TokenSnapshot;
  isLoading: boolean;
};

const TOKEN_DECIMALS_FALLBACK = 18;
const SETUP_TOKEN_AMOUNT = '100';
const MAX_UINT256 = 2n ** 256n - 1n;
const MIN_SQRT_PRICE_X96 = 4295128740n;
const MAX_SQRT_PRICE_X96 = 1461446703485210103287273052203988822378723970341n;
const SWAP_SPENDER = ADDRESSES.swapRouter;
const TEST_SETTINGS = { takeClaims: false, settleUsingBurn: false };

function getInputToken(zeroForOne: boolean): InputToken {
  return zeroForOne
    ? { key: 'b', address: ADDRESSES.mockTokenB, symbol: 'rX-B' }
    : { key: 'a', address: ADDRESSES.mockTokenA, symbol: 'rX-A' };
}

function parseTokenAmount(value: string, decimals = TOKEN_DECIMALS_FALLBACK) {
  return parseUnits(value || '0', decimals);
}

function formatTokenAmount(value: bigint, decimals = TOKEN_DECIMALS_FALLBACK) {
  if (value >= parseUnits('1000000000', decimals)) return 'Max';
  const formatted = Number(formatUnits(value, decimals));
  return formatted >= 0.0001 ? formatted.toFixed(4) : formatUnits(value, decimals);
}

function getSetupAmount(token: TokenSnapshot) {
  return parseUnits(SETUP_TOKEN_AMOUNT, token.decimals);
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getErrorString(error: unknown, key: string) {
  if (!error || typeof error !== 'object') return null;
  const value = (error as Record<string, unknown>)[key];
  return typeof value === 'string' ? value : null;
}

function getNestedErrorText(error: unknown) {
  const seen = new Set<unknown>();
  const stack: unknown[] = [error];
  const messages: string[] = [];

  while (stack.length > 0) {
    const current = stack.pop();
    if (!current || typeof current !== 'object' || seen.has(current)) continue;
    seen.add(current);

    const record = current as Record<string, unknown>;
    for (const key of ['message', 'shortMessage', 'details']) {
      const value = record[key];
      if (typeof value === 'string') messages.push(value);
    }
    if (record.cause) stack.push(record.cause);
    if (record.error) stack.push(record.error);
  }

  return messages.join(' ');
}

function isOkxCoinIdError(error: unknown) {
  return getNestedErrorText(error).includes('coinId');
}

function walletStateUpdatedMessage(error: unknown) {
  return isOkxCoinIdError(error)
    ? "Wallet showed a token metadata warning, but onchain state was updated."
    : 'Wallet returned an error, but onchain state was updated.';
}

function findErrorData(error: unknown): `0x${string}` | null {
  const seen = new Set<unknown>();
  const stack: unknown[] = [error];

  while (stack.length > 0) {
    const current = stack.pop();
    if (!current || typeof current !== 'object' || seen.has(current)) continue;
    seen.add(current);

    const record = current as Record<string, unknown>;
    const data = record.data;
    if (typeof data === 'string' && data.startsWith('0x')) return data as `0x${string}`;
    if (data && typeof data === 'object') stack.push(data);
    if (record.cause) stack.push(record.cause);
    if (record.error) stack.push(record.error);
  }

  return null;
}

function formatPreflightError(error: unknown, inputToken: InputToken) {
  const data = findErrorData(error);
  if (data) {
    try {
      const decoded = decodeErrorResult({ abi: erc20ErrorAbi, data });
      if (decoded.errorName === 'ERC20InsufficientBalance') {
        const [, balance, needed] = decoded.args;
        return `Mint test tokens first. ${inputToken.symbol} balance is ${formatTokenAmount(balance)}, needed ${formatTokenAmount(needed)}.`;
      }
      if (decoded.errorName === 'ERC20InsufficientAllowance') {
        const [spender, allowance, needed] = decoded.args;
        return `Approve ${inputToken.symbol} for PoolSwapTest ${truncateAddress(spender)}. Current allowance ${formatTokenAmount(allowance)}, needed ${formatTokenAmount(needed)}.`;
      }
    } catch {}

    if (data.startsWith('0xe450d38c')) {
      return `Mint test tokens first. ${inputToken.symbol} balance is too low for PoolSwapTest simulation.`;
    }
    if (data.startsWith('0xfb8f41b2')) {
      return `Approve ${inputToken.symbol} for PoolSwapTest ${truncateAddress(SWAP_SPENDER)} before swapping.`;
    }
  }

  return getErrorString(error, 'shortMessage') ?? getErrorString(error, 'message') ?? 'Swap simulation failed';
}

interface SwapLabProps {
  onSwapConfirmed?: () => void;
}

export default function SwapLab({ onSwapConfirmed }: SwapLabProps) {
  const [amountStr, setAmountStr] = useState('0.0001');
  const [zeroForOne, setZeroForOne] = useState(true);
  const [phase, setPhase] = useState<TxPhase>('idle');
  const [txHash, setTxHash] = useState<Hash | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [tokenState, setTokenState] = useState<TokenState | null>(null);

  const { address, isConnected, isCorrectNetwork, walletClient, connect, switchNetwork } = useWallet();
  const inputToken = getInputToken(zeroForOne);
  const inputDecimals = tokenState?.[inputToken.key].decimals ?? TOKEN_DECIMALS_FALLBACK;

  const parsedInputAmount = useMemo(() => {
    try {
      return parseTokenAmount(amountStr || '0', inputDecimals);
    } catch {
      return null;
    }
  }, [amountStr, inputDecimals]);

  const amount = useMemo(() => {
    try {
      const parsed = parseTokenAmount(amountStr || '0', inputDecimals);
      return -parsed;
    } catch {
      return -100000000000000n;
    }
  }, [amountStr, inputDecimals]);

  const currentInputSnapshot = tokenState?.[inputToken.key];
  const inputNeedsApproval =
    isConnected &&
    isCorrectNetwork &&
    parsedInputAmount !== null &&
    parsedInputAmount > 0n &&
    !!currentInputSnapshot &&
    currentInputSnapshot.allowance < parsedInputAmount;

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
    setNoticeMsg(null);
  }, []);

  const readTokenState = useCallback(async (): Promise<TokenState | null> => {
    if (!address || !isCorrectNetwork) return null;

    const [balanceA, allowanceA, decimalsA, balanceB, allowanceB, decimalsB] = await Promise.all([
      publicClient.readContract({
        address: ADDRESSES.mockTokenA,
        abi: mockERC20Abi,
        functionName: 'balanceOf',
        args: [address],
      }),
      publicClient.readContract({
        address: ADDRESSES.mockTokenA,
        abi: mockERC20Abi,
        functionName: 'allowance',
        args: [address, SWAP_SPENDER],
      }),
      publicClient.readContract({
        address: ADDRESSES.mockTokenA,
        abi: mockERC20Abi,
        functionName: 'decimals',
      }),
      publicClient.readContract({
        address: ADDRESSES.mockTokenB,
        abi: mockERC20Abi,
        functionName: 'balanceOf',
        args: [address],
      }),
      publicClient.readContract({
        address: ADDRESSES.mockTokenB,
        abi: mockERC20Abi,
        functionName: 'allowance',
        args: [address, SWAP_SPENDER],
      }),
      publicClient.readContract({
        address: ADDRESSES.mockTokenB,
        abi: mockERC20Abi,
        functionName: 'decimals',
      }),
    ]);

    return {
      a: { balance: balanceA, allowance: allowanceA, decimals: decimalsA },
      b: { balance: balanceB, allowance: allowanceB, decimals: decimalsB },
      isLoading: false,
    };
  }, [address, isCorrectNetwork]);

  const refreshTokenState = useCallback(async () => {
    if (!address || !isCorrectNetwork) {
      setTokenState(null);
      return null;
    }

    setTokenState((current) => current ? { ...current, isLoading: true } : current);
    try {
      const next = await readTokenState();
      setTokenState(next);
      return next;
    } catch (err) {
      setTokenState((current) => current ? { ...current, isLoading: false } : current);
      throw err;
    }
  }, [address, isCorrectNetwork, readTokenState]);

  useEffect(() => {
    if (isConnected && isCorrectNetwork) {
      void refreshTokenState();
    } else {
      setTokenState(null);
    }
  }, [isConnected, isCorrectNetwork, refreshTokenState]);

  async function ensureConditionAfterWalletError(
    error: unknown,
    condition: (state: TokenState) => boolean,
  ) {
    let latest: TokenState | null = null;
    for (let attempt = 0; attempt < 6; attempt += 1) {
      latest = await refreshTokenState();
      if (latest && condition(latest)) {
        setNoticeMsg(walletStateUpdatedMessage(error));
        return latest;
      }
      if (attempt < 5) await delay(2000);
    }
    throw error;
  }

  const handleMintAndApprove = useCallback(async () => {
    if (!walletClient || !address || !isCorrectNetwork) return;

    setPhase('checking');
    setErrorMsg(null);
    setNoticeMsg(null);
    setTxHash(null);

    try {
      let state = await refreshTokenState();
      if (!state) throw new Error('Connect wallet on X Layer Testnet first.');

      const ensureBalance = async (token: InputToken, current: TokenState) => {
        const required = getSetupAmount(current[token.key]);
        if (current[token.key].balance >= required) return current;

        setPhase('minting');
        try {
          const hash = await walletClient.writeContract({
            chain: xlayerTestnet,
            account: address,
            address: token.address,
            abi: mockERC20Abi,
            functionName: 'mint',
            args: [address, required],
          });
          await publicClient.waitForTransactionReceipt({ hash });
          const next = await refreshTokenState();
          if (next && next[token.key].balance >= getSetupAmount(next[token.key])) return next;
          throw new Error(`Mint test tokens first. ${token.symbol} balance did not update after mint.`);
        } catch (err) {
          return ensureConditionAfterWalletError(
            err,
            (next) => next[token.key].balance >= getSetupAmount(next[token.key]),
          );
        }
      };

      const ensureAllowance = async (token: InputToken, current: TokenState) => {
        const required = getSetupAmount(current[token.key]);
        if (current[token.key].allowance >= required) return current;

        setPhase('approving');
        try {
          const hash = await walletClient.writeContract({
            chain: xlayerTestnet,
            account: address,
            address: token.address,
            abi: mockERC20Abi,
            functionName: 'approve',
            args: [SWAP_SPENDER, MAX_UINT256],
          });
          await publicClient.waitForTransactionReceipt({ hash });
          const next = await refreshTokenState();
          if (next && next[token.key].allowance >= getSetupAmount(next[token.key])) return next;
          throw new Error(`Approve ${token.symbol} for PoolSwapTest ${truncateAddress(SWAP_SPENDER)}.`);
        } catch (err) {
          return ensureConditionAfterWalletError(
            err,
            (next) => next[token.key].allowance >= getSetupAmount(next[token.key]),
          );
        }
      };

      state = await ensureBalance({ key: 'a', address: ADDRESSES.mockTokenA, symbol: 'rX-A' }, state);
      state = await ensureBalance({ key: 'b', address: ADDRESSES.mockTokenB, symbol: 'rX-B' }, state);
      state = await ensureAllowance({ key: 'a', address: ADDRESSES.mockTokenA, symbol: 'rX-A' }, state);
      state = await ensureAllowance({ key: 'b', address: ADDRESSES.mockTokenB, symbol: 'rX-B' }, state);

      setTokenState(state);
      setNoticeMsg((current) => current ?? 'Token balances and PoolSwapTest allowances are ready.');
      setPhase('idle');
    } catch (err) {
      console.error('Mint/approve failed:', err);
      setPhase('error');
      setErrorMsg(getErrorString(err, 'shortMessage') ?? getErrorString(err, 'message') ?? 'Mint or approve failed');
    }
  }, [walletClient, address, isCorrectNetwork, refreshTokenState]);

  const handleApproveInputToken = useCallback(async () => {
    if (!walletClient || !address || !isCorrectNetwork) return;

    const token = getInputToken(zeroForOne);

    setPhase('checking');
    setErrorMsg(null);
    setNoticeMsg(null);
    setTxHash(null);

    try {
      const state = await refreshTokenState();
      if (!state) throw new Error('Connect wallet on X Layer Testnet first.');

      const decimals = state[token.key].decimals;
      const required = parseTokenAmount(amountStr || '0', decimals);
      if (required === 0n) throw new Error('Enter a token amount greater than 0.');

      if (state[token.key].allowance >= required) {
        setNoticeMsg(`${token.symbol} allowance to PoolSwapTest is already ready.`);
        setPhase('idle');
        return;
      }

      setPhase('approving');
      setNoticeMsg(`Approving ${token.symbol} for PoolSwapTest ${truncateAddress(SWAP_SPENDER)}.`);
      try {
        const hash = await walletClient.writeContract({
          chain: xlayerTestnet,
          account: address,
          address: token.address,
          abi: mockERC20Abi,
          functionName: 'approve',
          args: [SWAP_SPENDER, MAX_UINT256],
        });
        await publicClient.waitForTransactionReceipt({ hash });
        const next = await refreshTokenState();
        if (next && next[token.key].allowance >= required) {
          setTokenState(next);
          setNoticeMsg(`${token.symbol} approved for PoolSwapTest ${truncateAddress(SWAP_SPENDER)}.`);
          setPhase('idle');
          return;
        }
        throw new Error(`Approve ${token.symbol} for PoolSwapTest ${truncateAddress(SWAP_SPENDER)}.`);
      } catch (err) {
        const next = await ensureConditionAfterWalletError(
          err,
          (latest) => latest[token.key].allowance >= required,
        );
        setTokenState(next);
        setPhase('idle');
      }
    } catch (err) {
      console.error('Approve failed:', err);
      setPhase('error');
      setErrorMsg(getErrorString(err, 'shortMessage') ?? getErrorString(err, 'message') ?? `Approve ${token.symbol} failed`);
    }
  }, [walletClient, address, isCorrectNetwork, zeroForOne, amountStr, refreshTokenState]);

  const handleSwap = useCallback(async () => {
    if (!walletClient || !address || !isCorrectNetwork) return;

    const token = getInputToken(zeroForOne);
    const decimals = inputDecimals;

    let absAmount: bigint;
    try {
      absAmount = parseTokenAmount(amountStr || '0', decimals);
    } catch {
      setPhase('error');
      setErrorMsg('Enter a valid token amount.');
      return;
    }
    if (absAmount === 0n) return;
    const params = {
      zeroForOne,
      amountSpecified: -absAmount,
      sqrtPriceLimitX96: zeroForOne ? MIN_SQRT_PRICE_X96 : MAX_SQRT_PRICE_X96,
    };
    const swapArgs = [
      { ...POOL_KEY },
      params,
      TEST_SETTINGS,
      '0x' as `0x${string}`,
    ] as const;

    setPhase('checking');
    setErrorMsg(null);
    setTxHash(null);

    try {
      const state = await refreshTokenState();
      if (!state) throw new Error('Connect wallet on X Layer Testnet first.');

      const balance = state[token.key].balance;
      const allowance = state[token.key].allowance;
      const latestDecimals = state[token.key].decimals;

      if (balance < absAmount) {
        throw new Error(
          `Mint test tokens first. ${token.symbol} balance is ${formatTokenAmount(balance, latestDecimals)}, needed ${formatTokenAmount(absAmount, latestDecimals)}.`,
        );
      }
      if (allowance < absAmount) {
        throw new Error(
          `Approve ${token.symbol} for PoolSwapTest ${truncateAddress(SWAP_SPENDER)}. Current allowance ${formatTokenAmount(allowance, latestDecimals)}, needed ${formatTokenAmount(absAmount, latestDecimals)}.`,
        );
      }

      const { request } = await publicClient.simulateContract({
        account: address,
        address: SWAP_SPENDER,
        abi: poolSwapTestAbi,
        functionName: 'swap',
        args: swapArgs,
      });

      setPhase('signing');
      const hash = await walletClient.writeContract({
        ...request,
        chain: xlayerTestnet,
        account: address,
      });

      setTxHash(hash);
      setPhase('swapping');
      await publicClient.waitForTransactionReceipt({ hash });
      setPhase('confirmed');
      setRefreshKey((k) => k + 1);
      onSwapConfirmed?.();
    } catch (err) {
      console.error('Swap failed:', err);
      setPhase('error');
      setErrorMsg(formatPreflightError(err, token));
    }
  }, [walletClient, address, isCorrectNetwork, amountStr, zeroForOne, inputDecimals, refreshTokenState, onSwapConfirmed]);

  const isBusy = phase === 'minting' || phase === 'approving' || phase === 'checking' || phase === 'signing' || phase === 'swapping';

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
          {inputToken.symbol}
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

      {isConnected && isCorrectNetwork && (
        <div className="preview">
          <div className="preview-row">
            <span className="k">rX-A balance</span>
            <span className="v num">
              {tokenState ? formatTokenAmount(tokenState.a.balance, tokenState.a.decimals) : '—'}
            </span>
          </div>
          <div className="preview-row">
            <span className="k">rX-A allowance to PoolSwapTest</span>
            <span className="v num">
              {tokenState ? formatTokenAmount(tokenState.a.allowance, tokenState.a.decimals) : '—'}
            </span>
          </div>
          <div className="preview-row">
            <span className="k">rX-B balance</span>
            <span className="v num">
              {tokenState ? formatTokenAmount(tokenState.b.balance, tokenState.b.decimals) : '—'}
            </span>
          </div>
          <div className="preview-row">
            <span className="k">rX-B allowance to PoolSwapTest</span>
            <span className="v num">
              {tokenState ? formatTokenAmount(tokenState.b.allowance, tokenState.b.decimals) : '—'}
            </span>
          </div>
          <div className="setup-row" style={{ marginTop: 10, marginBottom: 0 }}>
            <button className="btn btn-sm" onClick={refreshTokenState} disabled={isBusy || tokenState?.isLoading}>
              <Refresh /> {tokenState?.isLoading ? 'Refreshing...' : 'Refresh balances & allowances'}
            </button>
          </div>
        </div>
      )}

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
              {phase === 'checking' ? 'Checking state...' : phase === 'minting' ? 'Minting...' : phase === 'approving' ? 'Approving...' : 'Mint & Approve Tokens'}
            </button>
          </div>
          <button
            className="btn btn-primary btn-lg"
            onClick={inputNeedsApproval ? handleApproveInputToken : handleSwap}
            disabled={isBusy}
          >
            {phase === 'checking' ? (
              <>
                <span className="spinning"><Refresh /></span>
                Checking...
              </>
            ) : phase === 'approving' ? (
              <>
                <span className="spinning"><Refresh /></span>
                Approving...
              </>
            ) : phase === 'signing' ? (
              'Confirm in Wallet'
            ) : phase === 'swapping' ? (
              <>
                <span className="spinning"><Refresh /></span>
                Swapping...
              </>
            ) : inputNeedsApproval ? (
              `Approve ${inputToken.symbol}`
            ) : (
              'Execute Swap'
            )}
          </button>
        </>
      )}

      {noticeMsg && phase !== 'error' && (
        <div className="tx-status pending">
          <span>{noticeMsg}</span>
        </div>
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
