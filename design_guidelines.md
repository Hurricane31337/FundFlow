# Design Guidelines: Cardano Donation Consolidation Portal

## Design Approach

**System**: Material Design with crypto-focused refinements, inspired by leading blockchain interfaces (MetaMask, Phantom, Uniswap)

**Principles**: 
- Trust through clarity: Clean, professional aesthetic that instills confidence
- Technical transparency: Show all relevant data without overwhelming
- Progressive disclosure: Reveal complexity only when needed
- Action certainty: Clear confirmation for all critical operations

---

## Typography

**Font Families** (via Google Fonts CDN):
- Primary: Inter (400, 500, 600, 700) - UI elements, body text
- Monospace: JetBrains Mono (400, 500) - Addresses, signatures, technical data

**Hierarchy**:
- Page Titles: text-3xl font-bold (Inter 700)
- Section Headings: text-xl font-semibold (Inter 600)
- Card Titles: text-lg font-medium (Inter 500)
- Body Text: text-base font-normal (Inter 400)
- Labels: text-sm font-medium (Inter 500)
- Technical Data: text-sm font-mono (JetBrains Mono 400)
- Captions: text-xs (Inter 400)

---

## Layout System

**Spacing Units**: Tailwind values of 2, 4, 6, 8, 12, 16, 24
- Micro spacing (internal components): 2, 4
- Component spacing: 6, 8
- Section spacing: 12, 16, 24

**Grid Structure**:
- Container: max-w-6xl mx-auto px-4
- Two-column layouts for forms: grid grid-cols-1 lg:grid-cols-2 gap-8
- Card grids: grid grid-cols-1 md:grid-cols-2 gap-6

**Responsive Breakpoints**:
- Mobile: base (single column)
- Tablet: md (2 columns where appropriate)
- Desktop: lg+ (full layout)

---

## Component Library

### Navigation
**Top Navigation Bar**:
- Fixed header with subtle border-bottom
- Logo left, wallet connection status right
- Height: h-16
- Sticky positioning for scroll retention

### Core UI Elements

**Wallet Connection Button** (Primary CTA):
- Large, prominent when disconnected
- Shows truncated address when connected (e.g., "addr1...5up0he")
- Includes wallet icon (from Heroicons)
- Dropdown menu for disconnect/change wallet

**Address Display Cards**:
- Full address in monospace with copy button
- Visual distinction between source and destination
- Icon indicators for address type
- Truncation with expand/collapse for mobile

**Donation Form Section**:
- Two-step process clearly indicated
- Step 1: Select addresses with radio buttons/dropdowns
- Step 2: Sign and submit with clear preview
- Progress indicator showing current step

**Signature Preview Panel**:
- Read-only textarea showing message to sign
- Monospace formatting
- Copy functionality
- Clear label: "You will sign this message"

**Action Buttons**:
- Primary: Solid, prominent (Connect, Sign, Submit)
- Secondary: Outlined (Cancel, Back)
- Destructive: For undo operations
- Always include loading states with spinner

**Status Cards**:
- Success: Green accent with checkmark icon
- Error: Red accent with alert icon
- Info: Blue accent with info icon
- Show: donation_id, timestamp, solutions_consolidated

**Data Tables** (for donation history):
- Striped rows for readability
- Sortable columns
- Responsive: stack to cards on mobile
- Columns: Original Address, Destination, Solutions, Date, Status

### Forms

**Input Fields**:
- Labels above inputs with text-sm font-medium
- Input height: h-12
- Border with focus ring
- Helper text below in text-xs
- Error states with red border and error message

**Address Input**:
- Monospace font for entered addresses
- Validation indicator (checkmark/x icon)
- Paste button helper
- Auto-trim whitespace

**Dropdown Selects**:
- Custom styled (not native) for consistency
- Show address with truncation
- Search/filter for multiple addresses

### Overlays

**Confirmation Modal**:
- Center screen overlay with backdrop
- Clear action summary
- Primary/secondary button pair
- Dismiss on backdrop click

**Loading States**:
- Full-screen overlay during wallet operations
- Spinner with descriptive text
- Non-dismissible for critical operations

**Error Notifications**:
- Toast style, top-right corner
- Auto-dismiss after 5s
- Stack multiple notifications
- Include error code if available

---

## Page Layouts

### Hero Section
- Minimal hero: Single viewport section with gradient background (no image)
- Centered content with max-w-3xl
- H1 headline: "Consolidate Your Scavenger Solutions"
- Subtitle explaining the benefit
- Wallet connect CTA if disconnected
- Height: min-h-[60vh]

### Main Application Area
- Dashboard layout when wallet connected
- Sidebar navigation (optional) for multi-page expansion
- Main content area with cards and forms
- Sticky summary panel showing total solutions

### Information Sections
- "How It Works" accordion or expandable cards
- Benefits list with icon bullets (reduce fees, simplify management)
- FAQ section with toggle states

---

## Icons

**Library**: Heroicons (via CDN)
- Wallet: WalletIcon
- Check: CheckCircleIcon
- Error: ExclamationCircleIcon
- Info: InformationCircleIcon
- Copy: ClipboardDocumentIcon
- External Link: ArrowTopRightOnSquareIcon
- Loading: ArrowPathIcon (with rotation animation)

---

## Animations

**Minimal Use Only**:
- Button hover: slight scale (scale-105) with smooth transition
- Loading spinners: rotate animation
- Toast notifications: slide-in from right
- Accordion/collapse: height transition
- No decorative or scroll-triggered animations

---

## Trust & Security Elements

**Visual Trust Indicators**:
- Badge showing "CIP-30 Compatible"
- Padlock icons for secure operations
- Verified checkmarks for registered addresses
- Warning icons for irreversible actions

**Data Transparency**:
- Always show full technical details in expandable sections
- Clearly label what will be signed
- Display API responses in formatted JSON (collapsible)
- Transaction confirmation with all parameters visible

---

## Responsive Behavior

**Mobile (< md)**:
- Stack all two-column layouts to single column
- Full-width cards with adequate padding (p-4)
- Larger touch targets (min h-12 for buttons)
- Truncate long addresses aggressively with expand option

**Tablet (md)**:
- Two-column where beneficial (form + info panel)
- Maintain readability for technical data

**Desktop (lg+)**:
- Full multi-column layouts
- Sidebar navigation if multi-page
- Fixed width containers (max-w-6xl)

---

## Images

**No Hero Image**: This utility-focused application does not require a large hero image. Use gradient backgrounds and iconography instead.

**Optional Supporting Images**:
- Cardano logo in header
- Wallet provider logos in connection modal
- Diagram illustrating consolidation flow in "How It Works" section