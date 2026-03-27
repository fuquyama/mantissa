/**
 * IEEE 754 浮動小数点数変換ユーティリティ
 * Float (32-bit) と Double (64-bit) のビット表現を扱う
 */

/**
 * 32ビット整数を8桁の16進数文字列に変換
 */
function uint32ToHex(value: number): string {
  return value.toString(16).padStart(8, '0').toUpperCase();
}

/**
 * 64ビット整数を16桁の16進数文字列に変換
 */
function uint64ToHex(high: number, low: number): string {
  return uint32ToHex(high) + uint32ToHex(low);
}

/**
 * 16進数文字列を解析して数値に変換
 * 不正な文字列の場合は null を返す
 */
function parseHex(hex: string): number | null {
  // 0x プレフィックスがあれば削除
  const cleaned = hex.startsWith('0x') ? hex.slice(2) : hex;
  if (!/^[0-9a-fA-F]+$/.test(cleaned)) {
    return null;
  }
  return parseInt(cleaned, 16);
}

/**
 * Float (32-bit) の変換結果
 */
export interface FloatBits {
  /** Big Endian の16進数表現 */
  be: string;
  /** Little Endian の16進数表現 */
  le: string;
}

/**
 * Double (64-bit) の変換結果
 */
export interface DoubleBits {
  /** Big Endian の16進数表現 */
  be: string;
  /** Little Endian の16進数表現 */
  le: string;
}

/**
 * すべての変換結果
 */
export interface ConversionResult {
  decimal: number;
  float: FloatBits;
  double: DoubleBits;
}

/**
 * 実数から Float (32-bit) のビット表現を取得
 */
function floatToBits(value: number): number {
  const buffer = new ArrayBuffer(4);
  const floatView = new Float32Array(buffer);
  const intView = new Uint32Array(buffer);
  floatView[0] = value;
  return intView[0];
}

/**
 * 実数から Double (64-bit) のビット表現を取得
 */
function doubleToBits(value: number): [number, number] {
  const buffer = new ArrayBuffer(8);
  const floatView = new Float64Array(buffer);
  const intView = new Uint32Array(buffer);
  floatView[0] = value;
  // Little Endian システムでは下位32ビットが先、上位32ビットが後
  return [intView[1], intView[0]]; // [high, low] for big endian
}

/**
 * Float (32-bit) のビット表現から実数に変換
 */
function bitsToFloat(bits: number): number {
  const buffer = new ArrayBuffer(4);
  const intView = new Uint32Array(buffer);
  const floatView = new Float32Array(buffer);
  intView[0] = bits;
  return floatView[0];
}

/**
 * Double (64-bit) のビット表現から実数に変換
 */
function bitsToDouble(high: number, low: number): number {
  const buffer = new ArrayBuffer(8);
  const intView = new Uint32Array(buffer);
  const floatView = new Float64Array(buffer);
  // Little Endian システム用
  intView[0] = low;
  intView[1] = high;
  return floatView[0];
}

/**
 * バイト順を逆転（Big Endian ↔ Little Endian）
 */
function swapBytes32(hex: string): string {
  // 8桁の16進数文字列のバイト順を逆転
  const bytes = hex.match(/.{2}/g);
  if (!bytes || bytes.length !== 4) {
    throw new Error('Invalid hex string length');
  }
  return bytes.reverse().join('');
}

function swapBytes64(hex: string): string {
  // 16桁の16進数文字列のバイト順を逆転
  const bytes = hex.match(/.{2}/g);
  if (!bytes || bytes.length !== 8) {
    throw new Error('Invalid hex string length');
  }
  return bytes.reverse().join('');
}

/**
 * 実数から変換結果を生成
 */
export function decimalToAll(value: number): ConversionResult {
  // Float (32-bit)
  const floatBits = floatToBits(value);
  const floatBe = uint32ToHex(floatBits);
  const floatLe = swapBytes32(floatBe);

  // Double (64-bit)
  const [high, low] = doubleToBits(value);
  const doubleBe = uint64ToHex(high, low);
  const doubleLe = swapBytes64(doubleBe);

  return {
    decimal: value,
    float: { be: floatBe, le: floatLe },
    double: { be: doubleBe, le: doubleLe },
  };
}

/**
 * Float の16進数表現から変換結果を生成
 * @param hex 16進数文字列（Big Endian または Little Endian）
 * @param isLittleEndian true の場合は Little Endian として解釈
 */
export function floatHexToAll(hex: string, isLittleEndian: boolean): ConversionResult | null {
  const cleaned = hex.startsWith('0x') ? hex.slice(2) : hex;
  if (cleaned.length !== 8) {
    return null;
  }

  const bits = parseHex(cleaned);
  if (bits === null) {
    return null;
  }

  // Big Endian に変換
  const be = isLittleEndian ? swapBytes32(cleaned.toUpperCase()) : cleaned.toUpperCase();
  const le = isLittleEndian ? cleaned.toUpperCase() : swapBytes32(cleaned.toUpperCase());

  const beBits = parseInt(be, 16);
  const decimal = bitsToFloat(beBits);

  // Double も計算
  const [high, low] = doubleToBits(decimal);
  const doubleBe = uint64ToHex(high, low);
  const doubleLe = swapBytes64(doubleBe);

  return {
    decimal,
    float: { be, le },
    double: { be: doubleBe, le: doubleLe },
  };
}

/**
 * Double の16進数表現から変換結果を生成
 * @param hex 16進数文字列（Big Endian または Little Endian）
 * @param isLittleEndian true の場合は Little Endian として解釈
 */
export function doubleHexToAll(hex: string, isLittleEndian: boolean): ConversionResult | null {
  const cleaned = hex.startsWith('0x') ? hex.slice(2) : hex;
  if (cleaned.length !== 16) {
    return null;
  }

  const value = parseHex(cleaned);
  if (value === null) {
    return null;
  }

  // Big Endian に変換
  const be = isLittleEndian ? swapBytes64(cleaned.toUpperCase()) : cleaned.toUpperCase();
  const le = isLittleEndian ? cleaned.toUpperCase() : swapBytes64(cleaned.toUpperCase());

  // ビット表現を分割
  const high = parseInt(be.slice(0, 8), 16);
  const low = parseInt(be.slice(8, 16), 16);
  const decimal = bitsToDouble(high, low);

  // Float も計算
  const floatBits = floatToBits(decimal);
  const floatBe = uint32ToHex(floatBits);
  const floatLe = swapBytes32(floatBe);

  return {
    decimal,
    float: { be: floatBe, le: floatLe },
    double: { be, le },
  };
}

/**
 * 値が NaN かどうかを判定
 */
export function isNaN(value: number): boolean {
  return Number.isNaN(value);
}

/**
 * 値が Infinity かどうかを判定
 */
export function isInfinite(value: number): boolean {
  return !Number.isFinite(value) && !Number.isNaN(value);
}

/**
 * 値が -0 かどうかを判定
 */
export function isNegativeZero(value: number): boolean {
  return value === 0 && (1 / value) < 0;
}

/**
 * 特殊値の表示名を取得
 */
export function getSpecialValueName(value: number): string | null {
  if (Number.isNaN(value)) return 'NaN';
  if (value === Infinity) return '+Infinity';
  if (value === -Infinity) return '-Infinity';
  if (isNegativeZero(value)) return '-0';
  return null;
}