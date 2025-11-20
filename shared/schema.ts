import { z } from "zod";

// Donation request schema
export const donationRequestSchema = z.object({
  destinationAddress: z.string().min(1, "Destination address is required"),
  originalAddress: z.string().min(1, "Original address is required"),
  signature: z.string().min(1, "Signature is required"),
});

export type DonationRequest = z.infer<typeof donationRequestSchema>;

// Donation response schemas
export const donationSuccessResponseSchema = z.object({
  status: z.literal("success"),
  message: z.string(),
  donation_id: z.string().optional(),
  original_address: z.string(),
  destination_address: z.string(),
  timestamp: z.string(),
  solutions_consolidated: z.number().optional(),
  Solutions_consolidated: z.number().optional(),
  Original_address: z.string().optional(),
  Destination_address: z.string().optional(),
});

export const donationErrorResponseSchema = z.object({
  message: z.string(),
  error: z.string(),
  statusCode: z.number(),
});

export const donationUnavailableResponseSchema = z.object({
  code: z.string(),
  starts_at: z.string(),
});

export type DonationSuccessResponse = z.infer<typeof donationSuccessResponseSchema>;
export type DonationErrorResponse = z.infer<typeof donationErrorResponseSchema>;
export type DonationUnavailableResponse = z.infer<typeof donationUnavailableResponseSchema>;

// Wallet state
export interface WalletState {
  isConnected: boolean;
  address: string | null;
  walletApi: any | null;
  walletName: string | null;
}

// Message format for signing (per official Scavenger API documentation)
export const createDonationMessage = (destinationAddress: string): string => {
  return `Assign accumulated Scavenger rights to: ${destinationAddress}`;
};

// Developer support donation address - removed for transparency
// This was previously hardcoded but has been removed to ensure the tool remains truly free
// and without any hidden monetization or potential conflicts of interest.
