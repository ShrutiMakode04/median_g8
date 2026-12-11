import { useMemo } from 'react';

const SYMBOLS = ['∑', 'M', '̃', '÷', '2', 'n', '÷', '📊', '5', '7', '3', '9', '11', 'μ', '→'];

export default function FloatingNumbers() {
  const items = useMemo(() =>
    Array.from({ length: 18 }, (_, i) => ({
      id: i,
      symbol: SYMBOLS[i % SYMBOLS.length],
      left: `${5 + (i * 5.5) % 90}%`,
      delay: `${(i * 1.1) % 20}s`,
      duration: `${18 + (i * 1.3) % 14}s`,
    })), []
  );

  return (
    <div className="floating-numbers" aria-hidden="true">
      {items.map(item => (
        <div
          key={item.id}
          className="floating-number"
          style={{
            left: item.left,
            animationDelay: item.delay,
            animationDuration: item.duration,
          }}
        >
          {item.symbol}
        </div>
      ))}
    </div>
  );
}
