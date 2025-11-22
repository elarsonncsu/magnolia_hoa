# Magnolia HOA Platform - Design Guidelines

## Design Approach
**System**: Linear-inspired modern SaaS aesthetic combined with Material Design principles
**Rationale**: Utility-focused dual-portal platform requiring efficiency, clarity, and trust. Linear's clean information hierarchy paired with Material's robust component patterns provides the professional polish needed for both admin power-users and casual resident access.

## Typography

### Font Stack
- **Primary**: Inter (Google Fonts) - body text, UI elements, forms
- **Display**: Inter (600-700 weight) - headers, navigation, section titles

### Hierarchy
- Page Titles: 2xl-3xl, font-semibold
- Section Headers: xl-2xl, font-semibold  
- Card Titles: lg, font-medium
- Body Text: base, font-normal
- Supporting Text: sm, font-normal
- Captions/Meta: xs, font-normal

## Layout System

### Spacing Primitives
Core units: **2, 3, 4, 6, 8, 12, 16** (Tailwind scale)
- Component padding: p-4, p-6
- Section spacing: py-8, py-12, py-16
- Card gaps: gap-4, gap-6
- Element margins: mb-2, mb-4, mb-6

### Grid & Containers
- Max content width: max-w-7xl
- Admin dashboard: Sidebar (w-64) + Main content (flex-1)
- Resident portal: Single column with max-w-4xl centering
- Cards/Grids: grid-cols-1 md:grid-cols-2 lg:grid-cols-3

## Component Library

### Navigation
**Admin Sidebar**
- Fixed left sidebar (w-64) with community logo, navigation links, user profile footer
- Navigation items with icons (Heroicons), hover states, active indicators
- Collapsible sections for Inbox, Violations, ARC, Documents

**Resident Header**
- Horizontal navigation bar with logo, main links, user menu dropdown
- Mobile: Hamburger menu collapsing to slide-out drawer

### Cards & Containers
**Request Cards**
- Bordered cards with rounded-lg corners
- Header: Title + Status badge + Timestamp
- Body: Description preview, metadata (type, unit, requester)
- Footer: Action buttons, view details link

**Status Badges**
- Pill-shaped (rounded-full) with sm text
- States: Submitted, In Progress, Resolved, Pending Review, Approved, Denied

**Timeline Components**
- Vertical timeline with connecting lines
- Timeline items: Icon + Timestamp + Actor + Action description
- Used for request history, violation threads, ARC reviews

### Forms
**Input Fields**
- Standard height (h-10-12), rounded-md borders
- Labels above inputs (text-sm font-medium mb-2)
- Helper text below (text-xs)
- File upload zones: Dashed border, upload icon, drag-drop area

**AI Features**
- AI suggestion panels with subtle background differentiation
- "Draft with AI" buttons with sparkle/wand icons
- AI-generated content in outlined containers with "AI-Generated" badge
- Editable AI drafts with clear "Use this" or "Regenerate" actions

### Data Display
**Tables** (Admin inbox, directory)
- Zebra striping for rows
- Sortable column headers with icons
- Action menus (3-dot) on each row
- Responsive: Convert to stacked cards on mobile

**Document List**
- List items with file type icon, title, category tag, download button
- Categorized sections with collapsible headers

### Modals & Overlays
**Dialogs**
- Centered overlay with backdrop blur
- Max width: max-w-2xl for forms, max-w-4xl for AI drafts
- Header: Title + Close button
- Footer: Action buttons (Cancel/Submit)

**Toasts/Notifications**
- Top-right positioned
- Success/Error/Info states with icons
- Auto-dismiss with progress bar

## Images

### Hero Section (Marketing/Login Pages)
**Login/Welcome Page**: 
- Full-width split layout (50/50 on desktop)
- Left: Login form with Magnolia branding
- Right: Large hero image showing modern townhomes/HOA community with subtle overlay
- Image style: Clean, professional photography with natural lighting

### Dashboard Imagery
**Empty States**: 
- Illustration-style graphics for empty inbox, no violations, no documents
- Friendly, approachable visual style (undraw.co aesthetic)

**Profile Avatars**: 
- Circular avatars (w-8 to w-12) for users in directory, request cards
- Initials fallback for users without photos

**Document Icons**: 
- PDF, DOC, XLS file type icons via Heroicons document-text variants

**Community Branding**:
- Community logo upload area in settings (max-w-32, rounded)
- Displayed in admin sidebar header and resident portal navigation

## Animations

**Minimal, Purposeful Only**
- Smooth transitions on hover states (transition-colors duration-200)
- Sidebar collapse/expand (transition-transform)
- Modal fade-in (fade + scale effect)
- NO scroll animations, parallax, or continuous animations

## Accessibility

- Maintain WCAG AA contrast ratios throughout
- Keyboard navigation for all interactive elements
- Focus visible states (ring-2 ring-offset-2)
- ARIA labels for icon-only buttons
- Screen reader friendly status announcements
- Form inputs: Consistent labeling, error states, required indicators

## Key Design Principles

1. **Information Density**: Maximize visible information without clutter - dense admin views, spacious resident views
2. **Status Clarity**: Always visible status indicators for requests, violations, ARC submissions
3. **AI Transparency**: Clearly mark AI-generated content, make human editing obvious
4. **Role-Appropriate Complexity**: Admin dashboard = power tools and data, Resident portal = simplified, friendly
5. **Mobile-First for Residents**: Resident experience optimized for mobile submission/viewing
6. **Trust Through Professionalism**: Clean, consistent, reliable UI builds trust in HOA operations