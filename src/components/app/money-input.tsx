import { useState } from 'react';
import { formatEditableAmount, parseMaskedAmount } from '@/domain/formatters';

type MoneyInputProps = {
  label: string;
  onBlur?: () => void;
  onChange: (amount: number) => void;
  value: number;
};

/** Amount field with a fixed "R$" and the mobile cents mask (2 → 0,02 → 0,20 → 2,00). */
export function MoneyInput({ label, onBlur, onChange, value }: MoneyInputProps) {
  return (
    <span className="amount-input">
      <span aria-hidden="true">R$</span>
      <input
        aria-label={label}
        inputMode="numeric"
        onBlur={onBlur}
        onChange={(event) => onChange(parseMaskedAmount(event.target.value))}
        placeholder="0,00"
        value={formatEditableAmount(value)}
      />
    </span>
  );
}

type BlurMoneyInputProps = {
  label: string;
  onCommit: (amount: number) => void;
  value: number;
};

/** MoneyInput that keeps typing local and commits the amount only on blur. */
export function BlurMoneyInput({ label, onCommit, value }: BlurMoneyInputProps) {
  const [draft, setDraft] = useState(value);
  const [syncedValue, setSyncedValue] = useState(value);
  if (value !== syncedValue) {
    setSyncedValue(value);
    setDraft(value);
  }
  return (
    <MoneyInput
      label={label}
      onBlur={() => {
        if (draft !== value) onCommit(draft);
      }}
      onChange={setDraft}
      value={draft}
    />
  );
}
