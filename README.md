# Mantissa

IEEE 754 浮動小数点数の16進数表現を双方向変換するデスクトップアプリケーション。

## 機能

- **実数 → Hex変換**: 10進数の実数を入力すると、Float (32-bit) と Double (64-bit) のBig Endian / Little Endian の16進数表現を表示
- **Hex → 実数変換**: 16進数値を編集すると、実数値を逆算して表示
- **特殊値対応**: `NaN`, `Infinity`, `-Infinity`, `-0` などの特殊値を正しく処理
- **クリップボード**: 各Hex値をワンクリックでクリップボードにコピー

## 技術スタック

- **Frontend**: React 18 + TypeScript
- **Styling**: Tailwind CSS v4
- **Desktop Framework**: Tauri v2
- **Build Tool**: Vite 7

## 開発

### 前提条件

- Node.js 18+
- pnpm
- Rust 1.70+ (Tauri ビルド用)

### セットアップ

```bash
pnpm install
```

### 開発サーバー起動

```bash
pnpm dev
```

### ビルド

```bash
pnpm build
```

### Tauri アプリのビルド

```bash
pnpm tauri build
```

## ライセンス

MIT