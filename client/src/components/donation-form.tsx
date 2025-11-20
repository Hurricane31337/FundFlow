import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ArrowRight, Loader2, AlertTriangle, Info } from 'lucide-react';
import { AddressDisplay } from './address-display';
import { createDonationMessage } from '@shared/schema';
import { useWallet } from '@/contexts/wallet-context';
import { useToast } from '@/hooks/use-toast';

interface DonationFormProps {
  onSubmit: (destinationAddress: string, signature: string) => Promise<void>;
  isSubmitting: boolean;
  availableAddresses: string[];
  selectedAddress: string | null;
  onSelectAddress: (address: string) => void;
}

export function DonationForm({ 
  onSubmit, 
  isSubmitting, 
  availableAddresses, 
  selectedAddress,
  onSelectAddress 
}: DonationFormProps) {
  const { wallet, signMessage } = useWallet();
  const { toast } = useToast();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [destinationAddress, setDestinationAddress] = useState('');
  const [signedData, setSignedData] = useState<{ signature: string; key: string } | null>(null);
  const [isSigning, setIsSigning] = useState(false);

  // Load destination address from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedAddress = localStorage.getItem('scavenger_destination_address');
      if (savedAddress) {
        setDestinationAddress(savedAddress);
      }
    }
  }, []);

  // Persist destination address to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined' && destinationAddress) {
      localStorage.setItem('scavenger_destination_address', destinationAddress);
    }
  }, [destinationAddress]);

  const message = createDonationMessage(destinationAddress.trim());

  const handleOriginalAddressSubmit = () => {
    if (!selectedAddress) {
      toast({
        title: 'Address Required',
        description: 'Please select an original address',
        variant: 'destructive',
      });
      return;
    }

    setStep(2);
  };

  const handleDestinationAddressSubmit = () => {
    if (!destinationAddress.trim()) {
      toast({
        title: 'Address Required',
        description: 'Please enter a destination address',
        variant: 'destructive',
      });
      return;
    }

    if (destinationAddress === selectedAddress) {
      toast({
        title: 'Undo Donation',
        description: 'You are donating to yourself, which will undo any existing donation assignment',
      });
    }

    setStep(3);
  };

  const handleSignAndSubmit = async () => {
    if (!wallet.isConnected) {
      toast({
        title: 'Wallet Disconnected',
        description: 'Your wallet was disconnected. Please reconnect to continue.',
        variant: 'destructive',
      });
      handleReset();
      return;
    }

    if (!selectedAddress || !selectedAddress.trim()) {
      toast({
        title: 'No Address Selected',
        description: 'Please select an original address before signing.',
        variant: 'destructive',
      });
      setStep(1);
      return;
    }

    const trimmedDestination = destinationAddress.trim();
    if (!trimmedDestination) {
      toast({
        title: 'Invalid Destination',
        description: 'Please enter a valid destination address.',
        variant: 'destructive',
      });
      setStep(2);
      return;
    }

    setIsSigning(true);
    try {
      // Pass the selected address explicitly to ensure we sign with the correct address
      const signed = await signMessage(message, selectedAddress);
      setSignedData(signed);
      
      // Use trimmed destination to match the signed message
      await onSubmit(trimmedDestination, signed.signature);
    } catch (error: any) {
      toast({
        title: 'Signing Failed',
        description: error.message || 'Failed to sign the message',
        variant: 'destructive',
      });
    } finally {
      setIsSigning(false);
    }
  };

  const handleBack = () => {
    if (step === 2) {
      setStep(1);
    } else if (step === 3) {
      setStep(2);
      setSignedData(null);
    }
  };

  const handleReset = () => {
    setStep(1);
    setDestinationAddress('');
    setSignedData(null);
  };

  if (!wallet.address) {
    return null;
  }

  return (
    <Card className="w-full max-w-3xl mx-auto">
      <CardHeader>
        <div className="flex items-center gap-2 mb-2">
          <Badge variant={step === 1 ? 'default' : 'secondary'}>Step 1</Badge>
          <ArrowRight className="h-4 w-4 text-muted-foreground" />
          <Badge variant={step === 2 ? 'default' : step === 3 ? 'secondary' : 'outline'}>Step 2</Badge>
          <ArrowRight className="h-4 w-4 text-muted-foreground" />
          <Badge variant={step === 3 ? 'default' : 'outline'}>Step 3</Badge>
        </div>
        <CardTitle data-testid="text-form-title">
          {step === 1 ? 'Select Original Address' : step === 2 ? 'Enter Destination Address' : 'Sign & Submit'}
        </CardTitle>

        <CardDescription>
          {step === 1 
            ? 'Choose which address from your wallet will donate its solutions' 
            : step === 2 
            ? 'Enter the Cardano address that will receive your consolidated solutions'
            : 'Review and sign the donation message with your wallet'}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {step === 1 && (
          <>
            <div className="space-y-2">
              <Label>Select Original Address</Label>
              <p className="text-xs text-muted-foreground mb-3">
                Choose which address will donate its Scavenger solutions. All addresses from your connected wallet are shown below.
              </p>
              <div className="space-y-2">
                {availableAddresses.map((addr, index) => {
                  const formatAddress = (address: string): string => {
                    if (address.length <= 30) return address;
                    const start = address.slice(0, 12);
                    const end = address.slice(-8);
                    return `${start}...${end}`;
                  };

                  return (
                    <button
                      key={addr}
                      onClick={() => onSelectAddress(addr)}
                      className={`w-full p-4 rounded-lg border-2 text-left transition-all hover-elevate ${
                        selectedAddress === addr
                          ? 'border-primary bg-primary/5'
                          : 'border-border bg-card'
                      }`}
                      data-testid={`button-select-address-${index}`}
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge variant="outline" className="text-xs">
                              Address {index + 1}
                            </Badge>
                            {selectedAddress === addr && (
                              <Badge variant="default" className="text-xs">Selected</Badge>
                            )}
                          </div>
                          <code className="text-xs font-mono">{formatAddress(addr)}</code>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <AddressDisplay
              address={selectedAddress || ''}
              label="Original Address (Donor)"
              type="source"
            />

            <div className="space-y-2">
              <Label htmlFor="destination-address">Destination Address</Label>
              <Input
                id="destination-address"
                placeholder="addr1..."
                value={destinationAddress}
                onChange={(e) => setDestinationAddress(e.target.value)}
                className="font-mono text-sm"
                data-testid="input-destination-address"
              />
              <p className="text-xs text-muted-foreground">
                Enter the registered Cardano address that will receive your solutions
              </p>
            </div>

            {destinationAddress && destinationAddress !== selectedAddress && (
              <Alert variant="destructive" data-testid="alert-donation-commitment">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  <strong>Important:</strong> Donating to another address is a commitment. To change this later, you'll need to reset to your own address first, then donate again.
                </AlertDescription>
              </Alert>
            )}

            {destinationAddress && destinationAddress === selectedAddress && (
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  You're donating to yourself. Consider using the "Reset to My Address" tab instead for a simpler flow.
                </AlertDescription>
              </Alert>
            )}
          </>
        )}

        {step === 3 && (
          <>
            <div className="space-y-4">
              <AddressDisplay
                address={selectedAddress || ''}
                label="Original Address (Donor)"
                type="source"
              />
              <AddressDisplay
                address={destinationAddress}
                label="Destination Address (Recipient)"
                type="destination"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="message-preview">Message to Sign</Label>
              <Textarea
                id="message-preview"
                value={message}
                readOnly
                className="font-mono text-sm resize-none"
                rows={3}
                data-testid="textarea-message-preview"
              />
              <p className="text-xs text-muted-foreground">
                This message will be signed with your wallet to authenticate the donation
              </p>
            </div>

            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <strong>Important:</strong> This will reassign all solutions found by your original address to the destination address. This applies to both past and future claims.
              </AlertDescription>
            </Alert>
          </>
        )}
      </CardContent>

      <CardFooter className="flex gap-3 justify-between">
        {step === 1 ? (
          <>
            <div></div>
            <Button 
              onClick={handleOriginalAddressSubmit}
              disabled={!selectedAddress}
              className="gap-2"
              data-testid="button-continue"
            >
              Continue
              <ArrowRight className="h-4 w-4" />
            </Button>
          </>
        ) : step === 2 ? (
          <>
            <Button 
              variant="outline" 
              onClick={handleBack}
              data-testid="button-back"
            >
              Back
            </Button>
            <Button 
              onClick={handleDestinationAddressSubmit}
              disabled={!destinationAddress.trim()}
              className="gap-2"
              data-testid="button-continue-to-sign"
            >
              Continue to Sign
              <ArrowRight className="h-4 w-4" />
            </Button>
          </>
        ) : (
          <>
            <Button 
              variant="outline" 
              onClick={handleBack}
              disabled={isSigning || isSubmitting}
              data-testid="button-back"
            >
              Back
            </Button>
            <div className="flex gap-3">
              <Button 
                variant="outline" 
                onClick={handleReset}
                disabled={isSigning || isSubmitting}
                data-testid="button-reset"
              >
                Reset
              </Button>
              <Button 
                onClick={handleSignAndSubmit}
                disabled={isSigning || isSubmitting}
                className="gap-2"
                data-testid="button-sign-submit"
              >
                {(isSigning || isSubmitting) && <Loader2 className="h-4 w-4 animate-spin" />}
                {isSigning ? 'Signing...' : isSubmitting ? 'Submitting...' : 'Sign & Submit'}
              </Button>
            </div>
          </>
        )}
      </CardFooter>
    </Card>
  );
}
