'use client';

import { ADDRESSES, POOL_ID, explorerAddress, explorerTx } from '@/lib/contracts';
import AddressCell from './address-cell';

export default function DeploymentGrid({ variant }: { variant: 'landing' | 'console' }) {
  if (variant === 'landing') {
    return (
      <div className="dep-grid">
        <AddressCell label="Network" value="X Layer Testnet" />
        <AddressCell label="Chain ID" value="1952" />
        <AddressCell label="RebalanceXHook" address={ADDRESSES.rebalanceXHook} />
        <AddressCell label="PoolId" address={POOL_ID} />
        <AddressCell label="Demo swaps" value="4 recorded" explorerUrl={explorerTx('0x5b4816402b9cf46aa41af836e52153e39bc91f72652372bceb596bd0268568c6')} />
        <AddressCell label="FlowStateUpdated" value="4 events" explorerUrl={explorerAddress(ADDRESSES.rebalanceXHook)} />
        <AddressCell label="Pool Explorer" value="OKLink" explorerUrl={explorerAddress(ADDRESSES.rebalanceXHook)} />
        <AddressCell label="Hook Explorer" value="OKLink" explorerUrl={explorerAddress(ADDRESSES.rebalanceXHook)} />
      </div>
    );
  }

  return (
    <div className="dep-grid">
      <AddressCell label="Network" value="X Layer Testnet" />
      <AddressCell label="Chain ID" value="1952" />
      <AddressCell label="PoolManager" address={ADDRESSES.poolManager} />
      <AddressCell label="RebalanceXHook" address={ADDRESSES.rebalanceXHook} />
      <AddressCell label="PoolId" address={POOL_ID} />
      <AddressCell label="Token0 · rX-B" address={ADDRESSES.mockTokenB} />
      <AddressCell label="Token1 · rX-A" address={ADDRESSES.mockTokenA} />
      <AddressCell label="Swap Helper" address={ADDRESSES.swapRouter} />
    </div>
  );
}
