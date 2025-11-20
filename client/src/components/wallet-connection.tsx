import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Wallet, ChevronDown, LogOut } from 'lucide-react';
import { useWallet } from '@/contexts/wallet-context';
import { useToast } from '@/hooks/use-toast';

export function WalletConnection() {
  const { wallet, isLoading, connectWallet, disconnectWallet, getAvailableWallets } = useWallet();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const availableWallets = getAvailableWallets();

  const handleConnect = async (walletName: string) => {
    try {
      await connectWallet(walletName);
      setIsDialogOpen(false);
      toast({
        title: 'Wallet Connected',
        description: `Successfully connected to ${walletName}`,
      });
    } catch (error: any) {
      toast({
        title: 'Connection Failed',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const handleDisconnect = () => {
    disconnectWallet();
    toast({
      title: 'Wallet Disconnected',
      description: 'Your wallet has been disconnected',
    });
  };

  const truncateAddress = (address: string) => {
    if (!address || address.length < 20) return address;
    return `${address.slice(0, 9)}...${address.slice(-6)}`;
  };

  if (wallet.isConnected && wallet.address) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button 
            variant="outline" 
            className="gap-2"
            data-testid="button-wallet-connected"
            data-address={wallet.address}
            title={wallet.address}
          >
            <Wallet className="h-4 w-4" />
            <span className="font-mono text-sm">{truncateAddress(wallet.address)}</span>
            <ChevronDown className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem 
            onClick={handleDisconnect}
            data-testid="button-disconnect-wallet"
            className="gap-2 text-destructive focus:text-destructive"
          >
            <LogOut className="h-4 w-4" />
            Disconnect
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogTrigger asChild>
        <Button 
          size="lg" 
          className="gap-2"
          data-testid="button-connect-wallet"
        >
          <Wallet className="h-5 w-5" />
          Connect Wallet
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Connect Your Wallet</DialogTitle>
          <DialogDescription>
            Choose a CIP-30 compatible Cardano wallet to continue
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 py-4">
          {availableWallets.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground" data-testid="text-no-wallet-detected">
              <p className="mb-2">No Cardano wallet detected</p>
              <p className="text-sm">
                Please install a wallet extension like Nami, Eternl, or Flint
              </p>
            </div>
          ) : (
            availableWallets.map((walletName) => (
              <Button
                key={walletName}
                variant="outline"
                className="justify-start gap-3 h-auto py-3 hover-elevate"
                onClick={() => handleConnect(walletName)}
                disabled={isLoading}
                data-testid={`button-connect-${walletName}`}
              >
                <Wallet className="h-5 w-5" />
                <span className="capitalize font-medium">{walletName}</span>
              </Button>
            ))
          )}
        </div>
        {availableWallets.length > 0 && (
          <p className="text-xs text-muted-foreground text-center">
            By connecting your wallet, you can sign donation transactions securely
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}
