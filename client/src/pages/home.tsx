import { useState, useEffect } from 'react';
import { WalletConnection } from '@/components/wallet-connection';
import { DonationForm } from '@/components/donation-form';
import { ResetForm } from '@/components/reset-form';
import { DonationStatus } from '@/components/donation-status';
import { HowItWorks } from '@/components/how-it-works';
import { SupportDevelopment } from '@/components/support-development';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Code } from 'lucide-react';
import { useWallet } from '@/contexts/wallet-context';
import { useToast } from '@/hooks/use-toast';
import type { DonationSuccessResponse, DonationErrorResponse } from '@shared/schema';

export default function Home() {
  const { wallet, availableAddresses, selectAddress, getHexAddress } = useWallet();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [donationResponse, setDonationResponse] = useState<DonationSuccessResponse | DonationErrorResponse | null>(null);
  const [isError, setIsError] = useState(false);
  const [selectedOriginalAddress, setSelectedOriginalAddress] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>('reset');

  // Load active tab from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedTab = localStorage.getItem('scavenger_active_tab');
      if (savedTab === 'reset' || savedTab === 'donate') {
        setActiveTab(savedTab);
      }
    }
  }, []);

  // Sync selectedOriginalAddress with wallet.address on wallet connection/change
  useEffect(() => {
    if (wallet.address && availableAddresses.length > 0) {
      setSelectedOriginalAddress(wallet.address);
    }
  }, [wallet.address, availableAddresses]);

  // Persist active tab to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('scavenger_active_tab', activeTab);
    }
  }, [activeTab]);

  const handleAddressSelection = (address: string) => {
    setSelectedOriginalAddress(address);
    selectAddress(address);
  };

  const handleDonationSubmit = async (
    destinationAddress: string,
    signature: string
  ) => {
    const originalAddress = selectedOriginalAddress || wallet.address;
    
    if (!wallet.isConnected || !originalAddress) {
      toast({
        title: 'Wallet Disconnected',
        description: 'Please reconnect your wallet to continue',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    setDonationResponse(null);

    try {
      const response = await fetch('/api/donate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          destinationAddress,
          originalAddress,
          signature,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setDonationResponse(data);
        setIsError(true);
        toast({
          title: 'Donation Failed',
          description: data.message || 'Failed to submit donation',
          variant: 'destructive',
        });
      } else {
        setDonationResponse(data);
        setIsError(false);
        toast({
          title: 'Success!',
          description: 'Your donation has been processed successfully',
        });
      }
    } catch (error: any) {
      const errorResponse: DonationErrorResponse = {
        message: error.message || 'Network error occurred',
        error: 'Network Error',
        statusCode: 0,
      };
      setDonationResponse(errorResponse);
      setIsError(true);
      toast({
        title: 'Network Error',
        description: 'Failed to connect to the server',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setDonationResponse(null);
    setIsError(false);
  };

  const handleTabChange = (value: string) => {
    setActiveTab(value);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2" data-testid="header-brand">
            <div className="h-8 w-8 rounded-md bg-primary/10 flex items-center justify-center">
              <span className="text-primary font-bold text-lg">S</span>
            </div>
            <h1 className="text-xl font-semibold">Scavenger</h1>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="default"
              className="gap-2"
              asChild
              data-testid="button-view-source"
            >
              <a
                href="https://replit.com/@reynelfals/FundFlow?v=1"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="View source code on Replit"
              >
                <Code className="h-4 w-4" />
                <span className="hidden sm:inline">View Source</span>
              </a>
            </Button>
            <WalletConnection />
          </div>
        </div>
      </header>

      <main className="container py-12 space-y-16">
        <section className="min-h-[60vh] flex flex-col items-center justify-center text-center space-y-6 px-4">
          <div className="max-w-3xl space-y-4">
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight" data-testid="text-hero-title">
              Consolidate Your Scavenger Solutions
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto" data-testid="text-hero-description">
              Donate solutions from multiple Cardano addresses to a single destination. 
              Reduce fees, simplify management, and streamline your NIGHT token holdings.
            </p>
          </div>

          {!wallet.isConnected && (
            <div className="flex flex-col items-center gap-4 pt-4">
              <WalletConnection />
              <div className="flex items-center gap-2 text-sm text-muted-foreground" data-testid="badge-cip30-compatible">
                <div className="h-2 w-2 rounded-full bg-green-600"></div>
                <span>CIP-30 Compatible</span>
              </div>
            </div>
          )}
        </section>

        {wallet.isConnected && (
          <section className="space-y-8" data-testid="section-wallet-connected">
            {donationResponse ? (
              <DonationStatus
                response={donationResponse}
                isError={isError}
                onReset={handleReset}
              />
            ) : availableAddresses.length > 0 ? (
              <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full max-w-3xl mx-auto">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="reset" data-testid="tab-reset">
                    Reset to My Address
                  </TabsTrigger>
                  <TabsTrigger value="donate" data-testid="tab-donate">
                    Donate to Another Address
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="reset" className="mt-6">
                  <ResetForm
                    onSubmit={handleDonationSubmit}
                    isSubmitting={isSubmitting}
                    availableAddresses={availableAddresses}
                    selectedAddress={selectedOriginalAddress || wallet.address}
                    onSelectAddress={handleAddressSelection}
                  />
                </TabsContent>
                <TabsContent value="donate" className="mt-6">
                  <DonationForm
                    onSubmit={handleDonationSubmit}
                    isSubmitting={isSubmitting}
                    availableAddresses={availableAddresses}
                    selectedAddress={selectedOriginalAddress || wallet.address}
                    onSelectAddress={handleAddressSelection}
                  />
                </TabsContent>
              </Tabs>
            ) : (
              <div className="text-center py-8" data-testid="text-loading-addresses">
                <p className="text-muted-foreground">Loading addresses...</p>
              </div>
            )}
          </section>
        )}

        <section className="py-8">
          <HowItWorks />
        </section>

        <section className="py-8">
          <SupportDevelopment />
        </section>
      </main>

      <footer className="border-t py-8 mt-16">
        <div className="container text-center text-sm text-muted-foreground">
          <p>A free community tool for Scavenger participants</p>
          <p className="mt-2">Powered by Cardano blockchain technology</p>
        </div>
      </footer>
    </div>
  );
}
