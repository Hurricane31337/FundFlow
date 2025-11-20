# Scavenger Donation Consolidation Portal

A web application that allows Cardano wallet holders to donate and consolidate their Scavenger Mine solutions from multiple addresses to a single destination address.

## Overview

This application provides a user-friendly interface for Cardano users to:
- Connect their CIP-30 compatible wallet (Nami, Eternl, Flint, etc.)
- **Reset to My Address**: Undo previous donations by reassigning solutions back to original address (A→A self-assignment)
- **Donate to Another Address**: Permanently donate solutions to a different address (A→C donation)
- Sign donation messages using CIP-8/30 standard
- Submit donations to the Scavenger API
- View donation status and confirmation

### Two-Tab Interface
The application offers two distinct workflows:
1. **Reset to My Address (Default)**: Safer, reversible action that reassigns solutions back to your wallet address
2. **Donate to Another Address**: Permanent donation to a third-party address with warning banner

## Architecture

### Frontend
- React with TypeScript
- Shadcn UI components with Tailwind CSS
- CIP-30 wallet integration via browser wallet extensions
- Hex-to-bech32 address conversion using lightweight bech32 library
- Responsive design following Material Design principles

### Backend
- Express.js API proxy
- Forwards donation requests to Scavenger API
- Handles CORS and error responses
- No database required (stateless proxy)

## Security Model

**Important:** This application acts as a proxy to the Scavenger API. The backend does NOT perform cryptographic signature validation - this is handled by the Scavenger API itself.

### How Signature Validation Works:
1. User connects their Cardano wallet (CIP-30)
2. Frontend calls wallet's `signData()` method to create a CIP-8/30 signature
3. The signature is created using the wallet's private key
4. Backend forwards: `destination_address`, `original_address`, and `signature` to Scavenger API
5. **Scavenger API validates** the signature against the public key recorded during address registration
6. If signature doesn't match the original_address, Scavenger API rejects the request

### Why We Don't Validate Signatures in Our Backend:
- The Scavenger API is the authoritative validator with access to registered public keys
- Re-implementing CIP-30 signature validation would require complex Cardano cryptographic libraries
- The application is designed as a lightweight proxy, not a security gateway
- Any mismatch between signature and address will be caught and rejected by Scavenger API

### Client-Side Protections:
- `originalAddress` is sourced directly from the connected wallet (not user input)
- Wallet connection guards prevent submission if wallet disconnects
- Input validation and sanitization
- The signature is created by the connected wallet and cannot be forged

## Address Conversion

The wallet's CIP-30 `getUsedAddresses()` API returns addresses in hex (CBOR) format. For better UX, the application converts these to human-readable Shelley bech32 format (addr1...).

### Implementation Details:
- `cardano-utils.ts` provides flexible address conversion utilities
- Pure JavaScript implementation using lightweight `bech32` library (no WASM dependencies)
- Handles multiple wallet formats:
  - CBOR-encoded addresses (some wallet implementations)
  - Raw hex addresses (Yoroi, Eternl)
  - Already-formatted bech32 addresses (pass-through)
- Custom CBOR decoder extracts address bytes when needed
- Wallet hook maintains bidirectional mapping between bech32 and original hex addresses
- Bech32 addresses displayed throughout UI with full address in tooltip and data-address attribute
- Original hex addresses used when calling wallet's `signData()` API (CIP-30 requirement)
- Mapping cleared on wallet disconnect and before new connections to prevent stale data

### Conversion Flow:
1. Wallet API returns addresses in various formats:
   - CBOR-encoded hex: `5839000743d16cfe...` (some wallets)
   - Raw hex: `011634b95ed5...` (Yoroi, Eternl)
   - Bech32: `addr1...` (rare, pass-through)
2. `hexAddressToBech32()` detects format and converts accordingly:
   - If already bech32: returns as-is
   - If CBOR: `decodeCBOR()` extracts raw bytes
   - If raw hex: uses bytes directly
3. Converts address bytes to bech32 encoding with bit conversion (8-bit to 5-bit)
4. Mainnet addresses use 'addr' prefix, testnet addresses use 'addr_test' prefix
5. Hook stores both formats: bech32 for UI display, original hex for signing
6. When signing, the correct original hex address is looked up from the mapping
7. signData() receives the original hex address as required by CIP-30 spec

## Project Structure

```
client/
  src/
    components/
      wallet-connection.tsx    - CIP-30 wallet connection UI
      donation-form.tsx        - Multi-step donation form (A→C with warning)
      reset-form.tsx           - 2-step reset form (A→A self-assignment)
      donation-status.tsx      - Success/error display (detects reset vs donate)
      address-display.tsx      - Address formatting component
      how-it-works.tsx         - Info section with FAQ
    pages/
      home.tsx                 - Main page with two-tab interface
    hooks/
      use-cardano-wallet.ts    - Wallet state with explicit address signing
    contexts/
      wallet-context.tsx       - Shared wallet state across components
    lib/
      cardano-utils.ts         - Hex-to-bech32 address conversion utilities
    types/
      cardano.d.ts             - TypeScript definitions for CIP-30
server/
  routes.ts                    - API proxy endpoints
  storage.ts                   - Storage interface (unused)
shared/
  schema.ts                    - Zod schemas and types
```

## API Endpoints

### POST /api/donate
Proxies donation requests to Scavenger API.

**Request Body:**
```json
{
  "destinationAddress": "addr1...",
  "originalAddress": "addr1...",
  "signature": "84588..." // CIP-30 CBOR-encoded signature
}
```

**Success Response:**
```json
{
  "status": "success",
  "message": "Successfully assigned accumulated Scavenger rights...",
  "donation_id": "uuid",
  "original_address": "addr1...",
  "destination_address": "addr1...",
  "timestamp": "2025-11-15T12:00:00.000Z",
  "solutions_consolidated": 2
}
```

## Development

The application uses:
- Vite for frontend development
- HMR (Hot Module Replacement) for rapid development
- Express serving both API and frontend on port 5000
- No database required

## Design Guidelines

The application follows a professional, crypto-focused design system:
- Typography: Inter (UI) + JetBrains Mono (addresses/technical)
- Color scheme: Cardano blue with high contrast for accessibility
- Responsive design with mobile-first approach
- Comprehensive data-testid coverage for testing

## Dependencies

### Frontend
- React + TypeScript
- Shadcn UI + Tailwind CSS
- Wouter (routing)
- TanStack Query (data fetching)
- bech32 (lightweight address encoding)

### Backend
- Express.js
- Axios (HTTP client)
- CORS middleware
- Zod (schema validation)

## Wallet Support

The application supports CIP-30 compatible Cardano wallets:
- Nami
- Eternl
- Flint
- Typhon
- GeroWallet
- Yoroi

Note: Mock wallet functionality has been removed. Users must have a real Cardano wallet extension installed.

## User Preferences

None recorded yet.

## Recent Changes

- 2025-11-19: Added source code link to header for transparency
  - Added "View Source" button in header with Code icon
  - Links to public Replit project: https://replit.com/@reynelfals/FundFlow?v=1
  - Text hidden on mobile (icon only) for better responsive design
  - Demonstrates open-source commitment and builds user trust

- 2025-11-19: Added 409 error handling with user guidance
  - Implemented specific handling for HTTP 409 (Conflict) errors from Scavenger API
  - When user receives 409 error, displays clear instructions explaining address is already assigned
  - Provides step-by-step guidance: reset address to self (A→A) first, then donate to new destination (A→C)
  - Amber-colored alert box with numbered instructions for easy understanding
  - Helps users understand the workflow requirement enforced by Scavenger API

- 2025-11-19: Implemented two-tab interface with reset and donate functionality
  - Created "Reset to My Address" tab for self-assignment (A→A) to undo previous donations
  - Created "Donate to Another Address" tab for permanent donations (A→C)
  - Added ResetForm component with simplified 2-step flow (select address → sign & submit)
  - Enhanced DonationForm with warning banner distinguishing reset vs permanent donation
  - Updated DonationStatus to detect and display appropriate messaging for reset vs donation
  - Fixed critical address synchronization bugs:
    - signMessage now accepts optional addressToSign parameter for explicit address signing
    - Both forms pass selectedAddress explicitly to signMessage for correct signing
    - Destination address trimmed before message creation to match API payload
    - Added validation guards preventing signing with invalid/missing addresses
    - useEffect syncs selectedOriginalAddress with wallet.address on connection
  - Reset tab set as default (safer, reversible action); Donate tab has warning styling
  - Technical: Scavenger API enforces assignment rules - must do A→A before reassigning to different address

- 2025-11-18: Updated developer donation address and removed mock wallet
  - Changed developer donation address to: addr1q877pwtv084m0kzgqhwyp0hg0gqratjwws73aj4k2wjq94wft334lrrn8d0rz2hl52uy5ap03kwkvd4jque7hedyhccq3w704z
  - Removed mock wallet functionality (mock-wallet.ts deleted, no longer available for testing)
  - Users must now use real CIP-30 wallets (Nami, Eternl, Flint, Yoroi, etc.)

- 2025-11-18: Added "Support Development" monetization feature
  - Implemented freemium approach: free tool with optional developer donations
  - Created SupportDevelopment component with copy-to-clipboard functionality for developer address
  - Added post-donation support message (Alert with Heart icon) after successful donations
  - Updated HowItWorks section with free tool messaging and FAQ
  - Design reviewed and confirmed as tasteful, non-intrusive, and professionally messaged

- 2025-11-18: Enhanced wallet address fetching to include both used and unused addresses
  - Now calls both `getUsedAddresses()` and `getUnusedAddresses()` from CIP-30 wallet API
  - Ensures all wallet addresses are available for selection, not just those with transaction history
  - Helps users find addresses that were registered with Scavenger but haven't been used recently
  - Fallback handling for wallets that don't implement `getUnusedAddresses()`

- 2025-11-18: Fixed CBOR address decoding for Yoroi wallet compatibility
  - Added proper CBOR detection - only decode addresses starting with 0x58 (CBOR major type 2)
  - Yoroi returns raw hex addresses (starting with 0x01-0x0F), not CBOR-encoded
  - Previous code incorrectly tried to decode raw hex as CBOR, corrupting payment credential
  - Added address length validation (57-59 bytes for valid Shelley addresses)
  - Both CBOR-encoded and raw hex addresses now convert correctly

- 2025-11-17: Fixed address format in API submission
  - Scavenger API expects BECH32 addresses for both destination and original
  - Frontend now sends bech32 addresses to backend (addr1... format)
  - Hex addresses only used internally for CIP-30 signData() API call
  - This resolves "address not registered" errors for valid addresses

- 2025-11-17: Fixed wallet state synchronization issue
  - Created WalletContext to share wallet state across all components
  - Header and main content now update simultaneously when wallet connects
  - Donation form appears immediately after successful wallet connection
  - Fixed React state isolation issue where different components saw different wallet states

- 2025-11-17: Fixed network ID detection in bech32 address conversion
  - Corrected to check lower 4 bits (0x0F mask) for network ID instead of upper 4 bits
  - Network ID 1 = mainnet (addr1...), other values = testnet (addr_test...)
  - Addresses now convert correctly to mainnet format when appropriate

- 2025-11-17: Fixed bech32 address conversion with multi-format support
  - Implemented flexible converter that handles CBOR-encoded, raw hex, and bech32 addresses
  - Different wallets return addresses in different formats (Yoroi: raw hex, others: CBOR)
  - Added fallback logic: tries CBOR decode first, falls back to raw hex if needed
  - Addresses now display correctly as bech32 (addr_test1...) for all wallet types
  - Added data-address attribute and title tooltip for full address accessibility
  - Production build confirmed working with pure JavaScript implementation (no WASM)

- 2025-11-15: Fixed deployment build issue by replacing WASM library
  - Replaced @emurgo/cardano-serialization-lib-browser with lightweight bech32 library
  - Eliminated WebAssembly dependencies that caused Vite build failures
  - Now fully compatible with Vite production builds
  
- 2025-11-15: Initial hex-to-bech32 address conversion attempt
  - Created cardano-utils.ts with conversion utilities
  - Updated wallet hook to convert addresses from hex to bech32 for display
  - Maintained hex format for CIP-30 signData API requirement
  - Added address mapping cleanup on wallet disconnect/reconnect
  
- 2025-11-15: Initial implementation of Cardano donation consolidation portal
  - CIP-30 wallet integration
  - Multi-step donation form
  - API proxy to Scavenger endpoint
  - Complete error handling
  - Responsive design with design guidelines
