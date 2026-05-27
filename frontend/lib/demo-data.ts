export interface DemoSwap {
  index: number;
  label: string;
  direction: 'same' | 'rebal';
  scoreBefore: number;
  scoreAfter: number;
  fee: number;
  feeNote: string;
  txHash: string;
}

export const DEMO_SWAPS: DemoSwap[] = [
  {
    index: 1,
    label: 'Swap #1 · Same-side',
    direction: 'same',
    scoreBefore: 0,
    scoreAfter: 1,
    fee: 3000,
    feeNote: 'base',
    txHash: '0x5b4816402b9cf46aa41af836e52153e39bc91f72652372bceb596bd0268568c6',
  },
  {
    index: 2,
    label: 'Swap #2 · Same-side',
    direction: 'same',
    scoreBefore: 1,
    scoreAfter: 2,
    fee: 5000,
    feeNote: '+0.20%',
    txHash: '0x5b4816402b9cf46aa41af836e52153e39bc91f72652372bceb596bd0268568c6',
  },
  {
    index: 3,
    label: 'Swap #3 · Same-side',
    direction: 'same',
    scoreBefore: 2,
    scoreAfter: 3,
    fee: 8000,
    feeNote: '+0.50%',
    txHash: '0x5b4816402b9cf46aa41af836e52153e39bc91f72652372bceb596bd0268568c6',
  },
  {
    index: 4,
    label: 'Reverse · Rebalancing',
    direction: 'rebal',
    scoreBefore: 3,
    scoreAfter: 2,
    fee: 500,
    feeNote: '−0.75%',
    txHash: '0x5b4816402b9cf46aa41af836e52153e39bc91f72652372bceb596bd0268568c6',
  },
];
