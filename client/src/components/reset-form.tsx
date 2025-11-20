import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ArrowRight, Loader2, Info } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { AddressDisplay } from './address-display';
import { createDonationMessage } from '@shared/schema';
import { useWallet } from '@/contexts/wallet-context';
import { useToast } from '@/hooks/use-toast';

interface ResetFormProps {
  onSubmit: (destinationAddress: string, signature: string) => Promise<void>;
  isSubmitting: boolean;
  availableAddresses: string[];
  selectedAddress: string | null;
  onSelectAddress: (address: string) => void;
}

export function ResetForm({ 
  onSubmit, 
  isSubmitting, 
  availableAddresses, 
  selectedAddress,
  onSelectAddress 
}: ResetFormProps) {
  const { wallet, signMessage } = useWallet();
  const { toast } = useToast();
  const [step, setStep] = useState<1 | 2>(1);
  const [isSigning, setIsSigning] = useState(false);

  // For reset, destination is the same as the selected address (already trimmed from wallet)
  const destinationAddress = selectedAddress || '';
  const message = createDonationMessage(destinationAddress);

  const handleAddressSubmit = () => {
    if (!selectedAddress) {
      toast({
        title: 'Address Required',
        description: 'Please select an address to reset',
        variant: 'destructive',
      });
      return;
    }

    setStep(2);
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
        description: 'Please select an address to reset before signing.',
        variant: 'destructive',
      });
      setStep(1);
      return;
    }

    setIsSigning(true);
    try {
      // Pass the selected address explicitly to ensure we sign with the correct address
      const signed = await signMessage(message, selectedAddress);
      
      // Submit with same address for both original and destination
      await onSubmit(destinationAddress, signed.signature);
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
    setStep(1);
  };

  const handleReset = () => {
    setStep(1);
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
          <Badge variant={step === 2 ? 'default' : 'outline'}>Step 2</Badge>
        </div>
        <CardTitle data-testid="text-reset-form-title">
          {step === 1 ? 'Select Address to Reset' : 'Sign & Submit'}
        </CardTitle>

        <CardDescription>
          {step === 1 
            ? 'Choose the address you want to reset to itself (undo any existing donation)' 
            : 'Review and sign the reset message with your wallet'}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {step === 1 && (
          <>
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                Resetting assigns all your solutions back to this same address. This will undo any previous donation assignment, allowing you to donate elsewhere later if you wish.
              </AlertDescription>
            </Alert>

            <div className="space-y-2">
              <Label>Select Address</Label>
              <p className="text-xs text-muted-foreground mb-3">
                Choose which address to reset. All addresses from your connected wallet are shown below.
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
                      data-testid={`button-select-reset-address-${index}`}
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
            <div className="space-y-4">
              <AddressDisplay
                address={selectedAddress || ''}
                label="Resetting Address (Original = Destination)"
                type="source"
              />
            </div>

            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                You're assigning this address's solutions back to itself. This is reversible - you can donate to another address later if you change your mind.
              </AlertDescription>
            </Alert>

            <div className="space-y-2">
              <Label htmlFor="reset-message-preview">Message to Sign</Label>
              <Textarea
                id="reset-message-preview"
                value={message}
                readOnly
                className="font-mono text-sm resize-none"
                rows={3}
                data-testid="textarea-reset-message-preview"
              />
              <p className="text-xs text-muted-foreground">
                This message will be signed with your wallet to authenticate the reset
              </p>
            </div>
          </>
        )}
      </CardContent>

      <CardFooter className="flex gap-3 justify-between">
        {step === 1 ? (
          <>
            <div></div>
            <Button 
              onClick={handleAddressSubmit}
              disabled={!selectedAddress}
              className="gap-2"
              data-testid="button-reset-continue"
            >
              Continue
              <ArrowRight className="h-4 w-4" />
            </Button>
          </>
        ) : (
          <>
            <Button 
              variant="outline" 
              onClick={handleBack}
              disabled={isSigning || isSubmitting}
              data-testid="button-reset-back"
            >
              Back
            </Button>
            <div className="flex gap-3">
              <Button 
                variant="outline" 
                onClick={handleReset}
                disabled={isSigning || isSubmitting}
                data-testid="button-reset-form"
              >
                Reset
              </Button>
              <Button 
                onClick={handleSignAndSubmit}
                disabled={isSigning || isSubmitting}
                className="gap-2"
                data-testid="button-reset-sign-submit"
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
