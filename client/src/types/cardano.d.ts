interface CardanoWalletApi {
  enable(): Promise<CardanoApi>;
  isEnabled(): Promise<boolean>;
  name: string;
  icon: string;
  apiVersion: string;
  supportedExtensions: Array<{ cip: number }>;
}

interface CardanoApi {
  getNetworkId(): Promise<number>;
  getUsedAddresses(): Promise<string[]>;
  getUnusedAddresses(): Promise<string[]>;
  getChangeAddress(): Promise<string>;
  getRewardAddresses(): Promise<string[]>;
  getUtxos(amount?: string, paginate?: { page: number; limit: number }): Promise<string[] | null>;
  getBalance(): Promise<string>;
  signTx(tx: string, partialSign?: boolean): Promise<string>;
  signData(addr: string, payload: string): Promise<{
    signature: string;
    key: string;
  }>;
  submitTx(tx: string): Promise<string>;
}

interface Window {
  cardano?: {
    [walletName: string]: CardanoWalletApi;
  };
}

declare const window: Window;
