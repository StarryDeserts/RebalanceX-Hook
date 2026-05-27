'use client';

import { truncateAddress, explorerAddress } from '@/lib/contracts';
import { Copy, ExternalLink } from './icons';

interface AddressCellProps {
  label: string;
  address?: string;
  value?: string;
  explorerUrl?: string;
}

export default function AddressCell({ label, address, value, explorerUrl }: AddressCellProps) {
  const display = value ?? (address ? truncateAddress(address) : '');
  const link = explorerUrl ?? (address ? explorerAddress(address) : undefined);

  const handleCopy = () => {
    const text = address ?? value ?? '';
    if (text) navigator.clipboard.writeText(text);
  };

  return (
    <div className="dep-card">
      <div className="l">{label}</div>
      <div className="v">
        <span>{display}</span>
        <span className="row-icons">
          {(address || value) && (
            <button className="icon-btn" onClick={handleCopy} title="Copy">
              <Copy className="ic-sm" />
            </button>
          )}
          {link && (
            <a
              className="icon-btn"
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              title="Explorer"
              style={{ display: 'inline-grid' }}
            >
              <ExternalLink className="ic-sm" />
            </a>
          )}
        </span>
      </div>
    </div>
  );
}
