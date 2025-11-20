import { createContext, useContext, ReactNode } from 'react';
import { useCardanoWallet } from '@/hooks/use-cardano-wallet';
import type { WalletState } from '@shared/schema';

interface WalletContextType {
  wallet: WalletState;
  availableAddresses: string[];
  isLoading: boolean;
  error: string | null;
  connectWallet: (walletName: string) => Promise<void>;
  disconnectWallet: () => void;
  selectAddress: (address: string) => void;
  signMessage: (message: string, addressToSign?: string) => Promise<{ signature: string; key: string }>;
  getAvailableWallets: () => string[];
  getHexAddress: (bech32Address: string) => string | undefined;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export function WalletProvider({ children }: { children: ReactNode }) {
  const walletHook = useCardanoWallet();

  return (
    <WalletContext.Provider value={walletHook}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
}
