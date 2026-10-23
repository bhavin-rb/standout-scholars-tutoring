import type { ReactNode } from 'react';

export function FieldShell({
  id,
  label,
  required,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  required?: boolean | undefined;
  hint?: string | undefined;
  error?: string | undefined;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="font-display text-ink text-[0.9375rem] font-semibold">
        {label}
        {required ? (
          <span className="text-blue ml-1" aria-hidden="true">
            *
          </span>
        ) : (
          <span className="text-ink-muted ml-1.5 text-sm font-normal">(optional)</span>
        )}
      </label>
      {hint ? (
        <p id={`${id}-hint`} className="text-ink-soft/80 text-sm">
          {hint}
        </p>
      ) : null}
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-danger text-sm font-medium">
          {error}
        </p>
      ) : null}
    </div>
  );
}

const controlClass =
    'w-full rounded-xl border-2 border-ink/12 bg-white px-4 py-3 text-[0.9375rem] text-ink placeholder:text-ink-soft/70 transition-colors focus:border-blue focus:outline-none aria-[invalid=true]:border-danger';


export function TextInput({
  id,
  value,
  onChange,
  type = 'text',
  placeholder,
  autoComplete,
  inputMode,
  invalid,
  maxLength,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
  inputMode?: 'text' | 'email' | 'tel' | 'numeric';
  invalid?: boolean | undefined;
  maxLength?: number | undefined;
}) {
  return (
    <input
      id={id}
      name={id}
      type={type}
      value={value}
      placeholder={placeholder}
      autoComplete={autoComplete}
      inputMode={inputMode}
      maxLength={maxLength}
      aria-invalid={invalid ? 'true' : undefined}
      aria-describedby={invalid ? `${id}-error` : undefined}
      onChange={(event) => onChange(event.target.value)}
      className={controlClass}
    />
  );
}

export function TextArea({
  id,
  value,
  onChange,
  placeholder,
  rows = 4,
  invalid,
  maxLength,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  invalid?: boolean | undefined;
  maxLength?: number | undefined;
}) {
  return (
    <textarea
      id={id}
      name={id}
      rows={rows}
      value={value}
      placeholder={placeholder}
      maxLength={maxLength}
      aria-invalid={invalid ? 'true' : undefined}
      aria-describedby={invalid ? `${id}-error` : undefined}
      onChange={(event) => onChange(event.target.value)}
      className={`${controlClass} resize-y leading-relaxed`}
    />
  );
}

export function Select({
  id,
  value,
  onChange,
  options,
  placeholder,
  invalid,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
  placeholder: string;
  invalid?: boolean | undefined;
}) {
  return (
    <div className="relative">
      <select
        id={id}
        name={id}
        value={value}
        aria-invalid={invalid ? 'true' : undefined}
        aria-describedby={invalid ? `${id}-error` : undefined}
        onChange={(event) => onChange(event.target.value)}
        className={`${controlClass} appearance-none pr-11 ${value ? 'text-ink' : 'text-ink-soft/80'}`}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        fill="none"
        className="text-ink-muted pointer-events-none absolute top-1/2 right-4 h-5 w-5 -translate-y-1/2"
      >
        <path
          d="M5 7.5 10 12.5 15 7.5"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export function RadioCards({
  name,
  value,
  onChange,
  options,
  descriptions,
  invalid,
}: {
  name: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
  descriptions?: readonly string[];
  invalid?: boolean | undefined;
}) {
  return (
    <div
      role="radiogroup"
      aria-invalid={invalid ? 'true' : undefined}
      className="grid gap-3 sm:grid-cols-2"
    >
      {options.map((option, index) => {
        const checked = value === option;
        return (
          <label
            key={option}
            className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 px-4 py-3.5 transition-colors ${
              checked ? 'border-blue bg-blue/5' : 'border-ink/12 hover:border-ink/25 bg-white'
            }`}
          >
            <input
              type="radio"
              name={name}
              value={option}
              checked={checked}
              onChange={() => onChange(option)}
              className="mt-0.5 h-[1.125rem] w-[1.125rem] shrink-0 accent-[#2081C3]"
            />
            <span>
              <span className="font-display text-ink block text-[0.9375rem] font-semibold">
                {option}
              </span>
              {descriptions?.[index] ? (
                <span className="text-ink-soft/85 mt-0.5 block text-sm">{descriptions[index]}</span>
              ) : null}
            </span>
          </label>
        );
      })}
    </div>
  );
}
