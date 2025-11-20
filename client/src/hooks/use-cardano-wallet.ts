import { useState, useEffect, useCallback } from 'react';
import type { WalletState } from '@shared/schema';
import { convertAddressesToBech32 } from '@/lib/cardano-utils';

export function useCardanoWallet() {
  const [wallet, setWallet] = useState<WalletState>({
    isConnected: false,
    address: null,
    walletApi: null,
    walletName: null,
  });
  const [availableAddresses, setAvailableAddresses] = useState<string[]>([]);
  const [addressMapping, setAddressMapping] = useState<Map<string, string>>(new Map());
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkWalletConnection = useCallback(async () => {
    try {
      const storedWalletName = localStorage.getItem('connectedWallet');
      if (!storedWalletName) return;

      if (typeof window.cardano === 'undefined') return;
      
      const walletExtension = (window.cardano as any)[storedWalletName];
      if (!walletExtension) return;

      const api = await walletExtension.enable();
      
      // Fetch both used and unused addresses
      const usedAddressesHex = await api.getUsedAddresses();
      let unusedAddressesHex: string[] = [];
      
      try {
        if (api.getUnusedAddresses) {
          unusedAddressesHex = await api.getUnusedAddresses();
        }
      } catch (err) {
        console.warn('Failed to fetch unused addresses:', err);
      }
      
      const allAddressesHex = [...usedAddressesHex, ...unusedAddressesHex];
      
      if (allAddressesHex && allAddressesHex.length > 0) {
        const bech32Addresses = await convertAddressesToBech32(allAddressesHex);
        
        const mapping = new Map<string, string>();
        bech32Addresses.forEach((bech32, index) => {
          mapping.set(bech32, allAddressesHex[index]);
        });
        
        setAddressMapping(mapping);
        setAvailableAddresses(bech32Addresses);
        const address = bech32Addresses[0];
        setWallet({
          isConnected: true,
          address,
          walletApi: api,
          walletName: storedWalletName,
        });
      }
    } catch (err) {
      console.error('Failed to restore wallet connection:', err);
      localStorage.removeItem('connectedWallet');
    }
  }, []);

  useEffect(() => {
    checkWalletConnection();
  }, [checkWalletConnection]);

  const connectWallet = async (walletName: string) => {
    setIsLoading(true);
    setError(null);
    setAddressMapping(new Map());

    try {
      if (typeof window.cardano === 'undefined') {
        throw new Error('Cardano wallet extension not found');
      }

      const walletExtension = (window.cardano as any)[walletName];
      if (!walletExtension) {
        throw new Error(`${walletName} wallet not found`);
      }

      const api = await walletExtension.enable();
      
      // Fetch both used and unused addresses to ensure all wallet addresses are available
      const usedAddressesHex = await api.getUsedAddresses();
      let unusedAddressesHex: string[] = [];
      
      try {
        // Some wallets may not implement getUnusedAddresses
        if (api.getUnusedAddresses) {
          unusedAddressesHex = await api.getUnusedAddresses();
        }
      } catch (err) {
        console.warn('Failed to fetch unused addresses:', err);
      }
      
      // Combine both used and unused addresses
      const allAddressesHex = [...usedAddressesHex, ...unusedAddressesHex];
      
      if (!allAddressesHex || allAddressesHex.length === 0) {
        throw new Error('No addresses found in wallet');
      }

      const bech32Addresses = await convertAddressesToBech32(allAddressesHex);
      
      const mapping = new Map<string, string>();
      bech32Addresses.forEach((bech32, index) => {
        mapping.set(bech32, allAddressesHex[index]);
      });
      
      setAddressMapping(mapping);
      setAvailableAddresses(bech32Addresses);
      const address = bech32Addresses[0];
      
      setWallet({
        isConnected: true,
        address,
        walletApi: api,
        walletName,
      });

      localStorage.setItem('connectedWallet', walletName);
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to connect wallet';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const disconnectWallet = () => {
    setWallet({
      isConnected: false,
      address: null,
      walletApi: null,
      walletName: null,
    });
    setAvailableAddresses([]);
    setAddressMapping(new Map());
    localStorage.removeItem('connectedWallet');
  };

  const selectAddress = (address: string) => {
    if (availableAddresses.includes(address)) {
      setWallet(prev => ({
        ...prev,
        address,
      }));
    }
  };

  const signMessage = async (message: string, addressToSign?: string): Promise<{ signature: string; key: string }> => {
    if (!wallet.walletApi) {
      throw new Error('Wallet not connected');
    }

    const signingAddress = addressToSign || wallet.address;
    if (!signingAddress) {
      throw new Error('No address specified for signing');
    }

    try {
      const encoder = new TextEncoder();
      const messageBytes = encoder.encode(message);
      const hexMessage = Array.from(messageBytes)
        .map(byte => byte.toString(16).padStart(2, '0'))
        .join('');
      
      const hexAddress = addressMapping.get(signingAddress);
      if (!hexAddress) {
        throw new Error('Address mapping not found for selected address');
      }
      
      const signedData = await wallet.walletApi.signData(hexAddress, hexMessage);
      
      return {
        signature: signedData.signature,
        key: signedData.key,
      };
    } catch (err: any) {
      throw new Error(err.message || 'Failed to sign message');
    }
  };

  const getAvailableWallets = (): string[] => {
    if (typeof window.cardano === 'undefined') return [];
    
    const wallets: string[] = [];
    const cardano = window.cardano as any;
    
    const commonWallets = ['mockwallet', 'nami', 'eternl', 'flint', 'typhon', 'gerowallet', 'yoroi'];
    
    for (const walletName of commonWallets) {
      if (cardano[walletName]) {
        wallets.push(walletName);
      }
    }
    
    return wallets;
  };

  const getHexAddress = (bech32Address: string): string | undefined => {
    return addressMapping.get(bech32Address);
  };

  return {
    wallet,
    availableAddresses,
    isLoading,
    error,
    connectWallet,
    disconnectWallet,
    selectAddress,
    signMessage,
    getAvailableWallets,
    getHexAddress,
  };
}
