import { scoreToMode, scoreToModeClass } from '@/lib/fee-utils';

export default function ModePill({ score }: { score: number }) {
  const mode = scoreToMode(score);
  const cls = scoreToModeClass(score);
  return (
    <span className={`mode-pill ${cls}`}>
      <span className="dot-mini" />
      {mode}
    </span>
  );
}
