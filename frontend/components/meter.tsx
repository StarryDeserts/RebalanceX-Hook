import { formatScore } from '@/lib/fee-utils';

const CELLS = [-3, -2, -1, 0, 1, 2, 3];
const CLASS_MAP: Record<number, string> = {
  [-3]: 'neg-3',
  [-2]: 'neg-2',
  [-1]: 'neg-1',
  1: 'pos-1',
  2: 'pos-2',
  3: 'pos-3',
};

export default function Meter({ score }: { score: number }) {
  return (
    <>
      <div className="meter-scale">
        {CELLS.map((v) => (
          <div
            key={v}
            className={`meter-cell ${CLASS_MAP[v] ?? ''} ${v === score ? 'active' : ''}`}
          >
            {formatScore(v)}
          </div>
        ))}
      </div>
      <div className="meter-legend">
        <span>Rebalancing</span>
        <span>Neutral</span>
        <span>Crowded</span>
      </div>
    </>
  );
}
