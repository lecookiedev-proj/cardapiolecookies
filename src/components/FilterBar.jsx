import React from 'react';

export function FilterBar({
  query,
  onQueryChange,
  queryPlaceholder,
  selectValue,
  onSelectChange,
  selectOptions,
  select2Value,
  onSelect2Change,
  select2Options,
  onClear,
  summary,
  clearLabel = 'Limpar',
  className = ''
}) {
  return (
    <div className={`bg-gray-50 border border-gray-200 rounded-xl p-3 ${className}`}>
      <div className="flex flex-col md:flex-row gap-3">
        {typeof query === 'string' && (
          <input
            type="text"
            placeholder={queryPlaceholder}
            aria-label={queryPlaceholder}
            className="w-full p-2 border rounded-lg text-sm"
            value={query}
            onChange={(e) => onQueryChange?.(e.target.value)}
          />
        )}

        {Array.isArray(selectOptions) && selectOptions.length > 0 && (
          <select
            className="w-full md:w-56 p-2 border rounded-lg text-sm bg-white"
            value={selectValue}
            onChange={(e) => onSelectChange?.(e.target.value)}
          >
            {selectOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        )}

        {Array.isArray(select2Options) && select2Options.length > 0 && (
          <select
            className="w-full md:w-56 p-2 border rounded-lg text-sm bg-white"
            value={select2Value}
            onChange={(e) => onSelect2Change?.(e.target.value)}
          >
            {select2Options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        )}

        <button
          type="button"
          onClick={onClear}
          className="md:w-32 w-full p-2 rounded-lg text-sm font-bold border border-gray-300 bg-white hover:bg-gray-100 transition-colors"
        >
          {clearLabel}
        </button>
      </div>

      {summary && <div className="text-xs text-gray-500 mt-2">{summary}</div>}
    </div>
  );
}
