import React from 'react';
import type { Currency } from '../types';

interface HeaderProps {
  currencies: Currency[];
  selectedCurrency: string;
  onCurrencyChange: (currencyCode: string) => void;
  userEmail: string;
  onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ currencies, selectedCurrency, onCurrencyChange, userEmail, onLogout }) => {
  return (
    <header className="bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-neutral-200/80">
      <div className="container mx-auto px-4 md:px-8 py-3 flex justify-between items-center">
        <div>
            <h1 className="text-2xl font-bold text-primary">
              Splitly Lite
            </h1>
            <p className="text-sm text-neutral-500 hidden sm:block">Effortless expense splitting</p>
        </div>
        <div className="flex items-center gap-4">
            <div className="text-right">
                <p className="text-sm font-medium text-neutral-700">{userEmail}</p>
                <button onClick={onLogout} className="text-xs text-red-500 hover:text-red-700 font-semibold">Logout</button>
            </div>
            <div>
                <label htmlFor="currency-select" className="sr-only">Select Currency</label>
                <select
                    id="currency-select"
                    value={selectedCurrency}
                    onChange={(e) => onCurrencyChange(e.target.value)}
                    className="bg-neutral-100 border border-neutral-300 text-neutral-900 text-sm rounded-lg focus:ring-primary focus:border-primary block w-full p-2"
                >
                    {currencies.map(currency => (
                        <option key={currency.code} value={currency.code}>
                            {currency.code} - {currency.symbol}
                        </option>
                    ))}
                </select>
            </div>
        </div>
      </div>
    </header>
  );
};

export default Header;