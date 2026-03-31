import { useState, useCallback } from 'react';
import { DecimalInput } from './components/DecimalInput';
import { HexField } from './components/HexField';
import {
  decimalToAll,
  floatHexToAll,
  doubleHexToAll,
  getSpecialValueName,
  type ConversionResult,
} from './utils/ieee754';

function App() {
  const [decimalValue, setDecimalValue] = useState<number | null>(3.14159);
  const [result, setResult] = useState<ConversionResult>(() => decimalToAll(3.14159));
  const [error, setError] = useState<string | null>(null);

  // 実数入力時の処理
  const handleDecimalChange = useCallback((value: number | null) => {
    setError(null);
    if (value === null) {
      setDecimalValue(null);
      return;
    }
    setDecimalValue(value);
    setResult(decimalToAll(value));
  }, []);

  // Float Hex入力時の処理（Big Endian）
  const handleFloatBeChange = useCallback((hex: string) => {
    const cleaned = hex.startsWith('0x') ? hex.slice(2) : hex;
    if (cleaned.length !== 8) {
      setError('Float (32-bit) の Hex値は8桁である必要があります');
      return;
    }
    setError(null);
    const newResult = floatHexToAll(cleaned, false);
    if (newResult === null) {
      setError('Float (32-bit) の Hex値が無効です。0-9, A-F の8桁で入力してください');
      return;
    }
    setResult(newResult);
    setDecimalValue(newResult.decimal);
  }, []);

  // Float Hex入力時の処理（Little Endian）
  const handleFloatLeChange = useCallback((hex: string) => {
    const cleaned = hex.startsWith('0x') ? hex.slice(2) : hex;
    if (cleaned.length !== 8) {
      setError('Float (32-bit) の Hex値は8桁である必要があります');
      return;
    }
    setError(null);
    const newResult = floatHexToAll(cleaned, true);
    if (newResult === null) {
      setError('Float (32-bit) の Hex値が無効です。0-9, A-F の8桁で入力してください');
      return;
    }
    setResult(newResult);
    setDecimalValue(newResult.decimal);
  }, []);

  // Double Hex入力時の処理（Big Endian）
  const handleDoubleBeChange = useCallback((hex: string) => {
    const cleaned = hex.startsWith('0x') ? hex.slice(2) : hex;
    if (cleaned.length !== 16) {
      setError('Double (64-bit) の Hex値は16桁である必要があります');
      return;
    }
    setError(null);
    const newResult = doubleHexToAll(cleaned, false);
    if (newResult === null) {
      setError('Double (64-bit) の Hex値が無効です。0-9, A-F の16桁で入力してください');
      return;
    }
    setResult(newResult);
    setDecimalValue(newResult.decimal);
  }, []);

  // Double Hex入力時の処理（Little Endian）
  const handleDoubleLeChange = useCallback((hex: string) => {
    const cleaned = hex.startsWith('0x') ? hex.slice(2) : hex;
    if (cleaned.length !== 16) {
      setError('Double (64-bit) の Hex値は16桁である必要があります');
      return;
    }
    setError(null);
    const newResult = doubleHexToAll(cleaned, true);
    if (newResult === null) {
      setError('Double (64-bit) の Hex値が無効です。0-9, A-F の16桁で入力してください');
      return;
    }
    setResult(newResult);
    setDecimalValue(newResult.decimal);
  }, []);

  return (
    <main className="bg-[#1e1e1e] p-4">
      <div className="max-w-xl mx-auto">
        {/* ヘッダー */}
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-semibold text-gray-200">
            mantissa
          </h1>
          <span className="text-sm text-gray-600">
            Tab で移動 / Enter で編集
          </span>
        </div>

        {/* 実数入力欄 */}
        <div className="mb-4">
          <DecimalInput
            value={decimalValue}
            onChange={handleDecimalChange}
            error={error ?? undefined}
          />
          {decimalValue !== null && getSpecialValueName(decimalValue) && (
            <p className="mt-2 text-base text-yellow-400">
              特殊値: {getSpecialValueName(decimalValue)}
            </p>
          )}
        </div>

        {/* Hex表示エリア */}
        <div className="flex flex-wrap gap-4">
          <HexField
            label="Float (32-bit)"
            beValue={result.float.be}
            leValue={result.float.le}
            editable
            onBeChange={handleFloatBeChange}
            onLeChange={handleFloatLeChange}
          />
          <HexField
            label="Double (64-bit)"
            beValue={result.double.be}
            leValue={result.double.le}
            editable
            onBeChange={handleDoubleBeChange}
            onLeChange={handleDoubleLeChange}
          />
        </div>
      </div>
    </main>
  );
}

export default App;