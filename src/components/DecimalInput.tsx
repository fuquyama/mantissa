import React, { useState, useEffect, useRef } from 'react';

interface DecimalInputProps {
  value: number | null;
  onChange: (value: number | null) => void;
  error?: string;
}

/**
 * 実数入力コンポーネント
 * 入力中の文字列を維持し、blur や Enter で値を確定する
 */
export const DecimalInput: React.FC<DecimalInputProps> = ({ value, onChange, error }) => {
  // 入力中の文字列を保持する state
  const [inputValue, setInputValue] = useState<string>('');
  // フォーカス中かどうか
  const [isFocused, setIsFocused] = useState(false);
  // blur後の自動更新をスキップするフラグ
  const skipUpdateRef = useRef(false);

  // 親からの値が変更された場合、フォーカス中でなければ入力値を更新
  // ただし、blur直後の自分自身のonChangeによる更新はスキップ
  useEffect(() => {
    if (!isFocused && !skipUpdateRef.current) {
      setInputValue(value === null ? '' : String(value));
    }
    skipUpdateRef.current = false;
  }, [value, isFocused]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);

    // 特殊値の即時変換
    const lowerInput = newValue.toLowerCase().trim();
    if (lowerInput === 'nan') {
      onChange(NaN);
      return;
    }
    if (lowerInput === 'inf' || lowerInput === 'infinity' || lowerInput === '+inf' || lowerInput === '+infinity') {
      onChange(Infinity);
      return;
    }
    if (lowerInput === '-inf' || lowerInput === '-infinity') {
      onChange(-Infinity);
      return;
    }

    // 空文字またはマイナス記号のみの場合は null
    if (newValue === '' || newValue === '-') {
      onChange(null);
      return;
    }

    // 数値としてパース可能な場合は常に更新
    const parsed = parseFloat(newValue);
    if (!Number.isNaN(parsed)) {
      onChange(parsed);
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    skipUpdateRef.current = true; // blur後の自動更新をスキップ

    // blur 時に値を確定
    if (inputValue === '' || inputValue === '-') {
      onChange(null);
      return;
    }

    const lowerInput = inputValue.toLowerCase().trim();
    if (lowerInput === 'nan') {
      onChange(NaN);
      return;
    }
    if (lowerInput === 'inf' || lowerInput === 'infinity' || lowerInput === '+inf' || lowerInput === '+infinity') {
      onChange(Infinity);
      return;
    }
    if (lowerInput === '-inf' || lowerInput === '-infinity') {
      onChange(-Infinity);
      return;
    }

    const parsed = parseFloat(inputValue);
    if (!Number.isNaN(parsed)) {
      onChange(parsed);
    } else {
      // 無効な入力の場合は前の値に戻す
      setInputValue(value === null ? '' : String(value));
      skipUpdateRef.current = false; // 無効な入力の場合は更新を許可
    }
  };

  const handleFocus = () => {
    setIsFocused(true);
    skipUpdateRef.current = false;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      (e.target as HTMLInputElement).blur();
    }
  };

  return (
    <div className="w-full">
      <label className="block text-sm font-medium mb-2 text-gray-300">
        実数 (Decimal)
      </label>
      <input
        type="text"
        value={inputValue}
        onChange={handleChange}
        onBlur={handleBlur}
        onFocus={handleFocus}
        onKeyDown={handleKeyDown}
        placeholder="3.14159, NaN, Infinity..."
        className={`w-full px-4 py-3 bg-[#2d2d30] border rounded-md text-white font-mono text-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
          error ? 'border-red-500' : 'border-[#3c3c3c]'
        }`}
      />
      {error && (
        <p className="mt-1 text-sm text-red-400">{error}</p>
      )}
    </div>
  );
};