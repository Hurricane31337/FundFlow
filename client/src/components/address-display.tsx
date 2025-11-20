import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Copy, Check, Eye, EyeOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface AddressDisplayProps {
  address: string;
  label: string;
  type: 'source' | 'destination';
}

const formatAddress = (address: string, truncate: boolean = true): string => {
  if (!truncate || address.length <= 30) {
    return address;
  }
  
  const start = address.slice(0, 12);
  const end = address.slice(-8);
  return `${start}...${end}`;
};

export function AddressDisplay({ address, label, type }: AddressDisplayProps) {
  const [copied, setCopied] = useState(false);
  const [showFull, setShowFull] = useState(false);
  const { toast } = useToast();

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      toast({
        title: 'Address Copied',
        description: 'Address copied to clipboard',
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast({
        title: 'Copy Failed',
        description: 'Failed to copy address',
        variant: 'destructive',
      });
    }
  };

  return (
    <Card className={type === 'destination' ? 'border-primary/30' : ''}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-muted-foreground mb-2">{label}</p>
            <p 
              className={`font-mono text-sm leading-relaxed ${showFull ? 'break-all' : ''}`}
              data-testid={`text-${type}-address`}
            >
              {formatAddress(address, !showFull)}
            </p>
          </div>
          <div className="flex gap-1 shrink-0">
            <Button
              size="icon"
              variant="ghost"
              onClick={() => setShowFull(!showFull)}
              className="shrink-0"
              data-testid={`button-toggle-${type}-address`}
            >
              {showFull ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={copyToClipboard}
              className="shrink-0"
              data-testid={`button-copy-${type}-address`}
            >
              {copied ? (
                <Check className="h-4 w-4 text-green-600" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
