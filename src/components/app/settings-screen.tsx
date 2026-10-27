'use client';

import { useState } from 'react';
import type { FinanceSettings, FinanceState } from '@/domain/types';

type SettingsScreenProps = {
  onStateChange: (
    updater: (currentState: FinanceState) => FinanceState,
  ) => Promise<void>;
  state: FinanceState;
};

type EditableSetting = Exclude<
  keyof FinanceSettings,
  'windowStartMonth' | 'windowStartYear'
>;

const fields: {
  key: EditableSetting;
  label: string;
  max?: number;
  min?: number;
}[] = [
  { key: 'monthlySalary', label: 'Salário mensal', min: 0 },
  { key: 'currentMonthExtraBalance', label: 'Extra do mês atual', min: 0 },
  { key: 'summaryVisibleMonthCount', label: 'Meses visíveis', max: 12, min: 1 },
  {
    key: 'commitmentWarningThreshold',
    label: 'Alerta de comprometimento',
    max: 100,
    min: 0,
  },
  {
    key: 'commitmentDangerThreshold',
    label: 'Perigo de comprometimento',
    max: 100,
    min: 0,
  },
  { key: 'commitmentGoal', label: 'Meta de comprometimento', max: 100, min: 0 },
];

export function SettingsScreen({ onStateChange, state }: SettingsScreenProps) {
  const [values, setValues] = useState(() =>
    Object.fromEntries(
      fields.map((field) => [field.key, String(state.settings[field.key])]),
    ),
  );

  function save() {
    const settings = { ...state.settings };
    for (const field of fields) {
      const value = Number(values[field.key].replace(',', '.'));
      if (!Number.isFinite(value)) return;
      (settings as Record<EditableSetting, number>)[field.key] = Math.max(
        field.min ?? -Infinity,
        Math.min(field.max ?? Infinity, value),
      );
    }
    void onStateChange((current) => ({ ...current, settings }));
  }

  return (
    <div className="workspace-main settings-main">
      <div className="summary-heading">
        <h1>Ajustes</h1>
        <p>Preferências financeiras</p>
      </div>
      <section className="summary-panel settings-panel">
        {fields.map((field) => (
          <label key={field.key}>
            {field.label}
            <input
              aria-label={field.label}
              inputMode="decimal"
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  [field.key]: event.target.value,
                }))
              }
              value={values[field.key]}
            />
          </label>
        ))}
        <button onClick={save} type="button">
          Salvar ajustes
        </button>
      </section>
    </div>
  );
}
