import React, { createContext, useContext, useMemo, useState } from 'react';

const MarketDataCtx = createContext({
  symbolData: {},            
  upsertSymbols: () => {}
});

export function MarketDataProvider({ children }) {
  const [symbolData, setSymbolData] = useState({});

  const upsertSymbols = (entries) => {
    setSymbolData(prev => {
      const next = { ...prev };
      for (const e of entries) {
        const key = e.ticker || e.symbol;
        if (!key) continue;
        next[key] = {
          ticker: key,
          price: e.price ?? e.close ?? '',
          change_percentage: e.change_percentage ?? e.change ?? ''
        };
      }
      return next;
    });
  };

  const value = useMemo(() => ({ symbolData, upsertSymbols }), [symbolData]);
  return <MarketDataCtx.Provider value={value}>{children}</MarketDataCtx.Provider>;
}

export const useMarketData = () => useContext(MarketDataCtx);
