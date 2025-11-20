import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Card, CardContent } from '@/components/ui/card';
import { Wallet, FileSignature, RefreshCw, CheckCircle } from 'lucide-react';

export function HowItWorks() {
  return (
    <div className="w-full max-w-4xl mx-auto space-y-8">
      <div className="text-center space-y-3">
        <h2 className="text-3xl font-bold" data-testid="text-how-it-works-title">How It Works</h2>
        <p className="text-muted-foreground max-w-2xl mx-auto" data-testid="text-how-it-works-description">
          Consolidate solutions from multiple addresses into a single smart contract instance
        </p>
        <p className="text-sm text-muted-foreground italic" data-testid="text-free-tool-notice">
          This is a free community tool for Scavenger participants
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="hover-elevate">
          <CardContent className="p-6 flex gap-4">
            <div className="shrink-0">
              <div className="h-12 w-12 rounded-md bg-primary/10 flex items-center justify-center">
                <Wallet className="h-6 w-6 text-primary" />
              </div>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Connect Your Wallet</h3>
              <p className="text-sm text-muted-foreground">
                Use any CIP-30 compatible Cardano wallet like Nami, Eternl, or Flint
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="hover-elevate">
          <CardContent className="p-6 flex gap-4">
            <div className="shrink-0">
              <div className="h-12 w-12 rounded-md bg-primary/10 flex items-center justify-center">
                <FileSignature className="h-6 w-6 text-primary" />
              </div>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Sign the Message</h3>
              <p className="text-sm text-muted-foreground">
                Securely sign a donation message using CIP-8/30 signature standard
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="hover-elevate">
          <CardContent className="p-6 flex gap-4">
            <div className="shrink-0">
              <div className="h-12 w-12 rounded-md bg-primary/10 flex items-center justify-center">
                <RefreshCw className="h-6 w-6 text-primary" />
              </div>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Consolidate Solutions</h3>
              <p className="text-sm text-muted-foreground">
                All past and future solutions are reassigned to your destination address
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="hover-elevate">
          <CardContent className="p-6 flex gap-4">
            <div className="shrink-0">
              <div className="h-12 w-12 rounded-md bg-primary/10 flex items-center justify-center">
                <CheckCircle className="h-6 w-6 text-primary" />
              </div>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Simplified Management</h3>
              <p className="text-sm text-muted-foreground">
                Reduce fees and manage NIGHT tokens from a single wallet instance
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Accordion type="single" collapsible className="w-full">
        <AccordionItem value="benefits">
          <AccordionTrigger className="text-left" data-testid="accordion-benefits">
            What are the benefits of consolidation?
          </AccordionTrigger>
          <AccordionContent className="text-muted-foreground space-y-3">
            <p>
              <strong>Reduced Transaction Fees:</strong> By consolidating multiple addresses into one smart contract instance, you only pay transaction fees once instead of for each address.
            </p>
            <p>
              <strong>Lower ADA Requirements:</strong> Each smart contract instance requires minimum ADA. Consolidation means you only need to meet this requirement once.
            </p>
            <p>
              <strong>Simplified Token Management:</strong> Visit the Glacier Drop portal once per thaw event instead of multiple times for each participating address.
            </p>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="timing">
          <AccordionTrigger className="text-left" data-testid="accordion-timing">
            When can I consolidate my solutions?
          </AccordionTrigger>
          <AccordionContent className="text-muted-foreground">
            You can consolidate solutions at any time during the mining period (days 1-21 and day 22) and up to 24 hours after mining has closed. Consolidation applies to all claims of your original address, both past and future.
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="undo">
          <AccordionTrigger className="text-left" data-testid="accordion-undo">
            Can I undo a donation assignment?
          </AccordionTrigger>
          <AccordionContent className="text-muted-foreground">
            Yes, you can undo a donation assignment by donating to yourself (using the same address for both original and destination). This will remove any existing donation assignment for your address.
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="chains">
          <AccordionTrigger className="text-left" data-testid="accordion-chains">
            Can I create chains of donations?
          </AccordionTrigger>
          <AccordionContent className="text-muted-foreground">
            No, only simple one-level donations are allowed. You cannot create chains where Address A donates to Address B, which donates to Address C. Any attempt to create chains will be rejected by the system.
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="security">
          <AccordionTrigger className="text-left" data-testid="accordion-security">
            Is this process secure?
          </AccordionTrigger>
          <AccordionContent className="text-muted-foreground">
            Yes, the donation process uses CIP-30 wallet standards and CIP-8/30 signature verification. Your private keys never leave your wallet, and all transactions are signed securely using your Cardano wallet extension. The Scavenger server validates signatures using the public key that was recorded during registration.
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="free-tool">
          <AccordionTrigger className="text-left" data-testid="accordion-free-tool">
            Is this tool free to use?
          </AccordionTrigger>
          <AccordionContent className="text-muted-foreground">
            Yes, this tool is completely free for all Scavenger participants. It's a community-built application to make consolidation easier for everyone. If you find it useful and would like to support ongoing development and maintenance, you can optionally donate to the developer address shown in the "Support Development" section below.
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
