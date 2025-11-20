import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle, XCircle, Clock, RefreshCw, Heart } from 'lucide-react';
import type { DonationSuccessResponse, DonationErrorResponse } from '@shared/schema';
import { DEVELOPER_DONATION_ADDRESS } from '@shared/schema';

interface DonationStatusProps {
  response: DonationSuccessResponse | DonationErrorResponse | null;
  isError: boolean;
  onReset: () => void;
}

export function DonationStatus({ response, isError, onReset }: DonationStatusProps) {
  if (!response) return null;

  const successResponse = response as DonationSuccessResponse;
  const errorResponse = response as DonationErrorResponse;

  const solutionsCount = successResponse.solutions_consolidated ?? successResponse.Solutions_consolidated ?? 0;
  const originalAddress = successResponse.original_address || successResponse.Original_address;
  const destinationAddress = successResponse.destination_address || successResponse.Destination_address;
  
  // Detect if this is a reset (self-assignment) vs donation
  const isReset = originalAddress === destinationAddress;

  return (
    <Card className={`w-full max-w-3xl mx-auto ${
      isError ? 'border-destructive' : 'border-green-600'
    }`}>
      <CardHeader>
        <div className="flex items-center gap-3">
          {isError ? (
            <XCircle className="h-8 w-8 text-destructive" data-testid="icon-error" />
          ) : (
            <CheckCircle className="h-8 w-8 text-green-600" data-testid="icon-success" />
          )}
          <div>
            <CardTitle className={isError ? 'text-destructive' : 'text-green-600'} data-testid="text-status-title">
              {isError ? 'Operation Failed' : isReset ? 'Reset Successful' : 'Donation Successful'}
            </CardTitle>
            <CardDescription data-testid="text-status-description">
              {isError 
                ? errorResponse.error 
                : isReset 
                ? 'Your address has been reset to itself'
                : 'Your solutions have been consolidated'}
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {isError ? (
          <div className="space-y-3">
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">Error Message</p>
              <p className="text-sm" data-testid="text-error-message">{errorResponse.message}</p>
            </div>
            {errorResponse.statusCode && (
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Status Code</p>
                <Badge variant="destructive" data-testid="badge-status-code">{errorResponse.statusCode}</Badge>
              </div>
            )}
            
            {errorResponse.statusCode === 409 && (
              <Alert className="border-amber-500/50 bg-amber-50 dark:bg-amber-950/20" data-testid="alert-409-instructions">
                <AlertDescription>
                  <div className="space-y-2">
                    <p className="font-semibold text-amber-900 dark:text-amber-100">
                      Address Already Assigned
                    </p>
                    <p className="text-sm text-amber-800 dark:text-amber-200">
                      This address has already been assigned to another destination. To donate to a different address, you must:
                    </p>
                    <ol className="text-sm text-amber-800 dark:text-amber-200 list-decimal list-inside space-y-1 ml-2">
                      <li>First, go to the <strong>"Reset to My Address"</strong> tab</li>
                      <li>Reset your address to itself (A→A) to undo the previous assignment</li>
                      <li>Then return to the <strong>"Donate to Another Address"</strong> tab</li>
                      <li>Submit your new donation (A→C)</li>
                    </ol>
                  </div>
                </AlertDescription>
              </Alert>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">Message</p>
              <p className="text-sm" data-testid="text-success-message">{successResponse.message}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {successResponse.donation_id && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Donation ID</p>
                  <p className="text-sm font-mono break-all" data-testid="text-donation-id">
                    {successResponse.donation_id}
                  </p>
                </div>
              )}

              {successResponse.timestamp && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Timestamp</p>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <p className="text-sm" data-testid="text-timestamp">
                      {new Date(successResponse.timestamp).toLocaleString()}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {solutionsCount !== undefined && (
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Solutions Consolidated</p>
                <Badge className="text-base px-3 py-1" data-testid="badge-solutions-count">
                  {solutionsCount} {solutionsCount === 1 ? 'solution' : 'solutions'}
                </Badge>
              </div>
            )}

            {originalAddress && (
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Original Address</p>
                <p className="text-xs font-mono break-all text-muted-foreground">
                  {originalAddress}
                </p>
              </div>
            )}

            {destinationAddress && (
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Destination Address</p>
                <p className="text-xs font-mono break-all text-muted-foreground">
                  {destinationAddress}
                </p>
              </div>
            )}
          </div>
        )}

        {!isError && (
          <Alert className="bg-muted/50 border-muted" data-testid="alert-support-tool">
            <Heart className="h-4 w-4 text-primary" />
            <AlertDescription className="ml-2">
              <p className="text-sm">
                Glad we could help! This is a free community tool with no hidden fees or payments required.
              </p>
            </AlertDescription>
          </Alert>
        )}

        <div className="pt-4">
          <Button 
            onClick={onReset} 
            variant="outline" 
            className="w-full gap-2"
            data-testid="button-reset-donation"
          >
            <RefreshCw className="h-4 w-4" />
            {isReset ? 'Reset Another Address or Donate' : 'Make Another Donation'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
