import React, { useState } from 'react';

interface HexFieldProps {
  label: string;
  beValue: string;
  leValue: string;
  editable?: boolean;
  onBeChange?: (hex: string) => void;
  onLeChange?: (hex: string) => void;
}

/**
 * Hex表示フィールド（Big Endian / Little Endian）
 */
export const HexField: React.FC<HexFieldProps> = ({
  label,
  beValue,
  leValue,
  editable = false,
  onBeChange,
  onLeChange,
}) => {
  const [copied, setCopied] = useState<'be' | 'le' | null>(null);
  const [copyError, setCopyError] = useState<string | null>(null);
  const [editingBe, setEditingBe] = useState(false);
  const [editingLe, setEditingLe] = useState(false);
  const [inputValue, setInputValue] = useState('');

  const copyToClipboard = async (text: string, type: 'be' | 'le') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(type);
      setCopyError(null);
      setTimeout(() => setCopied(null), 1000);
    } catch {
      setCopyError('コピーに失敗しました');
      setTimeout(() => setCopyError(null), 3000);
    }
  };

  const formatHex = (hex: string): string => {
    return `0x${hex}`;
  };

  const handleBeClick = () => {
    if (editable && onBeChange) {
      setInputValue(beValue);
      setEditingBe(true);
    }
  };

  const handleLeClick = () => {
    if (editable && onLeChange) {
      setInputValue(leValue);
      setEditingLe(true);
    }
  };

  const handleBeBlur = () => {
    setEditingBe(false);
    if (onBeChange && inputValue !== beValue) {
      onBeChange(inputValue);
    }
  };

  const handleLeBlur = () => {
    setEditingLe(false);
    if (onLeChange && inputValue !== leValue) {
      onLeChange(inputValue);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, type: 'be' | 'le') => {
    if (e.key === 'Enter') {
      if (type === 'be') {
        handleBeBlur();
      } else {
        handleLeBlur();
      }
    } else if (e.key === 'Escape') {
      if (type === 'be') {
        setEditingBe(false);
      } else {
        setEditingLe(false);
      }
    }
  };

  const handleBeKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' && editable && onBeChange) {
      setInputValue(beValue);
      setEditingBe(true);
    }
  };

  const handleLeKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' && editable && onLeChange) {
      setInputValue(leValue);
      setEditingLe(true);
    }
  };

  return (
    <div className="bg-[#252526] rounded-lg p-4 min-w-[200px]">
      <h3 className="text-base font-medium text-gray-400 mb-3">{label}</h3>
      {copyError && (
        <p className="text-sm text-red-400 mb-2">{copyError}</p>
      )}

      {/* Big Endian */}
      <div className="mb-2">
        <div className="flex items-center justify-between mb-1">
          <span className="text-sm text-gray-500">BE:</span>
          <button
            onClick={() => copyToClipboard(beValue, 'be')}
            className="text-gray-400 hover:text-white transition-colors text-sm"
            title="コピー"
          >
            {copied === 'be' ? (
              <span className="text-green-400">✓</span>
            ) : (
              <span>📋</span>
            )}
          </button>
        </div>
        {editingBe ? (
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value.toUpperCase())}
            onBlur={handleBeBlur}
            onKeyDown={(e) => handleKeyDown(e, 'be')}
            className="w-full px-2 py-1 bg-[#1e1e1e] border border-blue-500 rounded text-green-400 font-mono text-base focus:outline-none"
            autoFocus
          />
        ) : (
          <div
            tabIndex={editable ? 0 : undefined}
            className={`font-mono text-base text-green-400 ${
              editable ? 'cursor-pointer hover:bg-[#3c3c3c] rounded px-1 -mx-1 focus:ring-2 focus:ring-blue-500 focus:outline-none' : ''
            }`}
            onClick={handleBeClick}
            onKeyDown={handleBeKeyDown}
            title={editable ? 'Enter で編集' : undefined}
          >
            {formatHex(beValue)}
          </div>
        )}
      </div>

      {/* Little Endian */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <span className="text-sm text-gray-500">LE:</span>
          <button
            onClick={() => copyToClipboard(leValue, 'le')}
            className="text-gray-400 hover:text-white transition-colors text-sm"
            title="コピー"
          >
            {copied === 'le' ? (
              <span className="text-green-400">✓</span>
            ) : (
              <span>📋</span>
            )}
          </button>
        </div>
        {editingLe ? (
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value.toUpperCase())}
            onBlur={handleLeBlur}
            onKeyDown={(e) => handleKeyDown(e, 'le')}
            className="w-full px-2 py-1 bg-[#1e1e1e] border border-blue-500 rounded text-blue-400 font-mono text-base focus:outline-none"
            autoFocus
          />
        ) : (
          <div
            tabIndex={editable ? 0 : undefined}
            className={`font-mono text-base text-blue-400 ${
              editable ? 'cursor-pointer hover:bg-[#3c3c3c] rounded px-1 -mx-1 focus:ring-2 focus:ring-blue-500 focus:outline-none' : ''
            }`}
            onClick={handleLeClick}
            onKeyDown={handleLeKeyDown}
            title={editable ? 'Enter で編集' : undefined}
          >
            {formatHex(leValue)}
          </div>
        )}
      </div>
    </div>
  );
};