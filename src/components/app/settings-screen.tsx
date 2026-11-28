'use client';

import { useState } from 'react';
import type { FinanceSettings, FinanceState } from '@/domain/types';
import { advanceWindow, getNextWindowStart } from '@/domain/window-advance';
import { MoneyInput } from './money-input';

type SettingsScreenProps = {
  onStateChange: (
    updater: (currentState: FinanceState) => FinanceState,
  ) => Promise<void>;
  onReset: () => Promise<void>;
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
  money?: boolean;
}[] = [
  { key: 'monthlySalary', label: 'Salário mensal', min: 0, money: true },
  {
    key: 'currentMonthExtraBalance',
    label: 'Renda extra do mês',
    min: 0,
    money: true,
  },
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

export function SettingsScreen({ onReset, onStateChange, state }: SettingsScreenProps) {
  const [isResetting, setIsResetting] = useState(false);
  const [isAdvancing, setIsAdvancing] = useState(false);
  const [values, setValues] = useState(() =>
    Object.fromEntries(
      fields.map((field) => [field.key, String(state.settings[field.key])]),
    ),
  );

  function setValue(key: EditableSetting, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
  }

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

  async function advanceMonth() {
    await onStateChange((current) => {
      const next = getNextWindowStart(current);
      return advanceWindow(current, next.year, next.month);
    });
    setIsAdvancing(false);
  }

  return (
    <div className="workspace-main settings-main">
      <div className="summary-heading">
        <h1>Ajustes</h1>
        <p>Preferências financeiras</p>
      </div>
      <section className="summary-panel settings-panel">
        {fields.map((field) =>
          field.money ? (
            <label className="field" key={field.key}>
              {field.label}
              <MoneyInput
                label={field.label}
                onChange={(amount) => setValue(field.key, String(amount))}
                value={Number(values[field.key])}
              />
            </label>
          ) : (
            <label className="field" key={field.key}>
              {field.label}
              <input
                aria-label={field.label}
                inputMode="decimal"
                onChange={(event) => setValue(field.key, event.target.value)}
                value={values[field.key]}
              />
            </label>
          ),
        )}
        <div className="settings-actions">
          <button className="primary" onClick={save} type="button">
            Salvar ajustes
          </button>
          <button onClick={() => setIsAdvancing(true)} type="button">
            Avançar mês
          </button>
          <button className="danger" onClick={() => setIsResetting(true)} type="button">
            Limpar dados deste navegador
          </button>
        </div>
      </section>
      {isResetting ? (
        <div className="import-dialog-backdrop">
          <section
            aria-labelledby="reset-title"
            aria-modal="true"
            className="import-dialog"
            role="dialog"
          >
            <h2 id="reset-title">Limpar dados locais</h2>
            <p>
              Isso remove somente a cópia deste navegador. Seu backup original não será
              alterado.
            </p>
            <div className="dialog-actions">
              <button onClick={() => setIsResetting(false)} type="button">
                Cancelar
              </button>
              <button className="danger" onClick={() => void onReset()} type="button">
                Limpar dados
              </button>
            </div>
          </section>
        </div>
      ) : null}
      {isAdvancing ? (
        <div className="import-dialog-backdrop">
          <section
            aria-labelledby="advance-title"
            aria-modal="true"
            className="import-dialog"
            role="dialog"
          >
            <h2 id="advance-title">Avançar mês</h2>
            <p>
              O mês atual irá para o histórico e pagamentos pendentes serão removidos
              dele.
            </p>
            <div className="dialog-actions">
              <button onClick={() => setIsAdvancing(false)} type="button">
                Cancelar
              </button>
              <button
                className="primary"
                onClick={() => void advanceMonth()}
                type="button"
              >
                Confirmar avanço
              </button>
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}
