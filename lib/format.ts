export const fmtUsd = (n: number) =>
  !isFinite(n) ? "n/a" : n < 0.01 ? `$${n.toExponential(2)}` : `$${n.toLocaleString("en-US", { maximumFractionDigits: 4 })}`;

export const fmtBig = (n: number) =>
  !isFinite(n) || n <= 0 ? "n/a" : n >= 1e6 ? `$${(n / 1e6).toFixed(2)}M` : `$${Math.round(n).toLocaleString("en-US")}`;
