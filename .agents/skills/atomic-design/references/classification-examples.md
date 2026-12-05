# Classification Examples, Extended Reference

Comprehensive catalog of component classifications across domains and UI natures. Use this when unsure where a component belongs.

## 1. Design Tokens and Primitives

| Component          | Level | Why                                       |
| ------------------ | ----- | ----------------------------------------- |
| ColorSwatch        | Atom  | Renders a single color block              |
| Typography / Text  | Atom  | Renders a single styled text node         |
| Heading (H1 to H6) | Atom  | Semantic heading with size variant        |
| Icon               | Atom  | SVG icon, no behavior of its own          |
| Spacer             | Atom  | Empty element that creates layout spacing |
| Divider            | Atom  | Horizontal or vertical visual separator   |
| VisuallyHidden     | Atom  | Accessibility-only wrapper                |
| FocusTrap          | Atom  | Behavior-only utility that manages focus  |
| SrOnly             | Atom  | Screen-reader-only text                   |

## 2. Forms and Inputs

### Atoms

| Component       | Why                                          |
| --------------- | -------------------------------------------- |
| Input           | Native text input, fully controlled by props |
| Textarea        | Multi-line input, same rules as Input        |
| Checkbox        | Single checkbox element                      |
| Radio           | Single radio option                          |
| Select (native) | Native select element                        |
| Toggle / Switch | Binary on or off control                     |
| Slider          | Range input control                          |
| FileInput       | File upload trigger                          |
| Label           | Form label element                           |
| ErrorMessage    | Inline validation error text                 |
| HelperText      | Subtle hint below an input                   |
| CharacterCount  | Displays remaining characters                |

### Molecules

| Component     | Why                                          |
| ------------- | -------------------------------------------- |
| FormField     | Label, Input, ErrorMessage, HelperText       |
| PasswordInput | Input and show or hide toggle                |
| SearchInput   | Input, clear button, optional search icon    |
| PhoneInput    | Country code selector and number input       |
| CurrencyInput | Currency symbol and numeric input            |
| DatePicker    | Input, calendar icon, date constraint logic  |
| RadioGroup    | Group of Radio atoms with shared name        |
| CheckboxGroup | Group of Checkbox atoms with select-all      |
| TagInput      | Input and token list for multi-value entries |
| OTPInput      | Row of single-character inputs               |
| RangeSlider   | Two Slider handles for min and max           |
| Combobox      | Input and dropdown with filterable options   |

### Organisms

| Component       | Why                                                    |
| --------------- | ------------------------------------------------------ |
| LoginForm       | Email FormField, Password FormField, Submit, links     |
| RegisterForm    | Multiple FormFields, terms checkbox, Submit            |
| AddressForm     | Street, city, state, postal code, country              |
| PaymentForm     | Card number, expiry, CVV, billing address              |
| ContactForm     | Name, email, subject, message                          |
| SearchForm      | SearchInput, filters, submit                           |
| ProfileEditForm | Avatar upload, multiple FormFields, Save               |
| FilterForm      | Multiple CheckboxGroups and RangeSlider, Apply         |
| MultiStepForm   | Wizard with step navigation and multiple form sections |
| SettingsForm    | Grouped settings fields and save or discard            |

## 3. Navigation

### Atoms

| Component      | Why                             |
| -------------- | ------------------------------- |
| NavLink        | Single anchor with active state |
| BreadcrumbItem | One step in a breadcrumb trail  |
| TabItem        | Single tab in a tab bar         |
| StepItem       | One step in a stepper indicator |

### Molecules

| Component      | Why                                       |
| -------------- | ----------------------------------------- |
| Breadcrumb     | Series of BreadcrumbItems with separators |
| Tabs           | Row of TabItems and active indicator      |
| Stepper        | Series of StepItems showing progress      |
| Pagination     | Previous and next buttons, page numbers   |
| DropdownMenu   | Trigger button and positioned menu list   |
| ContextMenu    | Right-click triggered menu                |
| NavigationMenu | Group of NavLinks with optional icons     |
| SkipToContent  | Accessibility link to skip navigation     |
| BackButton     | Icon, label, and history navigation       |

### Organisms

| Component       | Why                                                      |
| --------------- | -------------------------------------------------------- |
| Header / Topbar | Logo, NavigationMenu, CTA, UserMenu                      |
| Sidebar         | NavigationMenu, user section, collapse toggle            |
| Footer          | Link columns, legal text, logo                           |
| MobileNav       | Hamburger trigger and full-screen overlay menu           |
| CommandPalette  | SearchInput, grouped navigation results, shortcuts       |
| BottomTabBar    | Mobile bottom nav with four or five items                |
| MegaMenu        | Multi-column dropdown with feature links and promo areas |

## 4. Data Display

### Atoms

| Component    | Why                                  |
| ------------ | ------------------------------------ |
| Badge        | Small count or status label          |
| Tag / Chip   | Removable or read-only label         |
| Tooltip      | Hover-triggered text bubble          |
| Avatar       | User image or initials in a circle   |
| Skeleton     | Loading placeholder for one element  |
| ProgressBar  | Linear progress indicator            |
| ProgressRing | Circular progress indicator          |
| Spinner      | Animated loading indicator           |
| KBD          | Keyboard shortcut display            |
| Code         | Inline code snippet                  |
| Timestamp    | Formatted date and time display      |
| Currency     | Formatted monetary value             |
| Percentage   | Formatted percentage value           |
| TrendArrow   | Up or down arrow with semantic color |

### Molecules

| Component         | Why                                                      |
| ----------------- | -------------------------------------------------------- |
| StatCard          | Metric value, label, optional trend indicator            |
| UserChip          | Avatar, name, optional badge                             |
| FilePreview       | File icon, filename, size, remove button                 |
| ImageWithCaption  | Image and caption                                        |
| KeyValue          | Label and value pair                                     |
| ProgressWithLabel | ProgressBar and percentage label                         |
| AvatarGroup       | Stacked Avatars with overflow count                      |
| CodeBlock         | Code, copy button, language label                        |
| EmptyState        | Illustration, heading, description, optional action      |
| LoadingSkeleton   | Multiple Skeleton atoms as a content placeholder         |
| MiniChart         | Sparkline and value                                      |
| AccordionItem     | Trigger and collapsible content panel                    |
| Accordion         | Multiple AccordionItems with open and close coordination |

### Organisms

| Component    | Why                                                |
| ------------ | -------------------------------------------------- |
| DataTable    | Table with sort, filter, pagination, row selection |
| VirtualList  | Windowed list for large datasets                   |
| KanbanBoard  | Columns of draggable cards                         |
| Timeline     | Chronological list of events with connectors       |
| ActivityFeed | Stream of user actions with timestamps             |
| StatsPanel   | Multiple StatCards in a meaningful grouping        |
| CalendarView | Monthly or weekly calendar grid                    |
| AuditLog     | Timeline of system events with filtering           |
| FAQSection   | Accordion, title, intro text, domain content       |

## 5. Feedback and Status

### Atoms

| Component | Why                                                  |
| --------- | ---------------------------------------------------- |
| StatusDot | Small colored dot indicating state                   |
| AlertIcon | Icon with semantic color for warning, error, success |

### Molecules

| Component         | Why                                                    |
| ----------------- | ------------------------------------------------------ |
| Toast             | Icon, message, optional dismiss, one notification unit |
| Alert             | Icon, title, description, optional action              |
| InlineError       | Icon and short error text                              |
| Banner            | Full-width message with optional CTA and dismiss       |
| StatusBadge       | StatusDot and label text                               |
| ValidationSummary | List of multiple errors from a form submission         |

### Organisms

| Component          | Why                                                 |
| ------------------ | --------------------------------------------------- |
| ToastContainer     | Manages stack of Toasts, positioning, queue         |
| NotificationCenter | List of Toasts or Alerts with read and unread state |

## 6. Overlays and Dialogs

### Molecules

| Component      | Why                                                      |
| -------------- | -------------------------------------------------------- |
| Modal (shell)  | Overlay and container, no content of its own             |
| Drawer (shell) | Side-panel shell, positioning only                       |
| Popover        | Anchor-relative floating container                       |
| ConfirmDialog  | Modal shell, title, description, two action buttons      |
| Lightbox       | Fullscreen image overlay with previous and next controls |

### Organisms

| Component          | Why                                            |
| ------------------ | ---------------------------------------------- |
| ProductQuickView   | Modal with product data, gallery, add-to-cart  |
| ImageUploadDialog  | Modal with drop zone, preview, crop, submit    |
| ShareDialog        | Modal with URL copy and permission controls    |
| FilterDrawer       | Drawer shell filled with a FilterForm organism |
| CreateProjectModal | Modal with a full multi-field form inside      |

Rule for modals: the shell (Modal, Drawer) is a Molecule. What you put inside determines whether the composed result is a Molecule or Organism.

## 7. Media and Content

| Component     | Level    | Why                                      |
| ------------- | -------- | ---------------------------------------- |
| Image         | Atom     | Lazy-loaded image with aspect ratio      |
| Video         | Atom     | Video element with basic controls        |
| Audio         | Atom     | Audio player element                     |
| Lottie        | Atom     | Animated JSON asset renderer             |
| Iframe        | Atom     | Isolated embedded content                |
| MediaCard     | Molecule | Thumbnail, title, metadata               |
| VideoPlayer   | Molecule | Video, custom controls                   |
| AudioPlayer   | Molecule | Audio, waveform, progress, controls      |
| ImageCarousel | Molecule | Multiple images, previous and next, dots |
| GalleryGrid   | Molecule | Grid of images with lightbox trigger     |
| EmbedCard     | Molecule | Iframe, title, domain attribution        |
| HeroSection   | Organism | Full-width media, headline, CTA          |
| MediaGallery  | Organism | Gallery with filtering, lightbox, pages  |
| VideoFeed     | Organism | List of VideoPlayers with metadata       |
| PodcastPlayer | Organism | Episode list, AudioPlayer, show details  |

## 8. Dashboard and Admin

| Component           | Level    | Why                                                 |
| ------------------- | -------- | --------------------------------------------------- |
| Metric              | Atom     | Number and unit, single display value               |
| MetricCard          | Molecule | Metric, label, TrendArrow, period                   |
| UserRow             | Molecule | Avatar, name, role, status, one table row           |
| ActionMenu          | Molecule | Trigger and dropdown with item actions              |
| FilterChip          | Molecule | Active filter label and remove button               |
| PlanBadge           | Molecule | Plan name, icon, upgrade link                       |
| UsageMeter          | Molecule | ProgressBar and used or total label                 |
| FilterBar           | Organism | FilterChips, clear-all, add-filter                  |
| StatsRow            | Organism | Row of MetricCards representing KPIs                |
| DataTable           | Organism | Sortable columns, pagination, row selection, export |
| UserManagementPanel | Organism | DataTable of users, invite, role management         |
| ChartPanel          | Organism | Chart, legend, date range selector, export          |
| BillingSection      | Organism | Plan details, UsageMeters, upgrade CTA              |
| PermissionsMatrix   | Organism | Role and feature grid with toggle cells             |
| IntegrationCard     | Organism | Logo, name, description, connect or disconnect CTA  |
| OnboardingChecklist | Organism | Steps with progress and completion reward           |

## 9. Authentication and Onboarding

| Component             | Level    | Why                                         |
| --------------------- | -------- | ------------------------------------------- |
| SocialLoginButton     | Atom     | Single OAuth provider button                |
| PasswordStrengthMeter | Molecule | Visual bar and label for password strength  |
| SocialLoginGroup      | Molecule | Row of SocialLoginButton atoms              |
| DividerWithText       | Molecule | Divider and centered text                   |
| LoginForm             | Organism | Email, password, Submit, social options     |
| RegisterForm          | Organism | Multi-field form, terms, submit             |
| ForgotPasswordForm    | Organism | Email field, submit, back to login          |
| TwoFactorForm         | Organism | OTPInput, resend link, verify button        |
| OnboardingStep        | Organism | Step content, progress, next and back       |
| WelcomeScreen         | Organism | Illustration, headline, description, CTA    |
| RoleSelector          | Organism | Visual cards for selecting a role at signup |

## 10. Tricky and Ambiguous Cases

### Select and Combobox

| Variant                           | Level    | Why                                                      |
| --------------------------------- | -------- | -------------------------------------------------------- |
| Native select                     | Atom     | Single HTML element                                      |
| Custom styled Select (no search)  | Molecule | Button trigger and options list                          |
| Combobox with search and filter   | Molecule | Input and filtered dropdown list                         |
| AsyncSelect that fetches from API | Split    | Keep Combobox as Molecule, wrap in Organism that fetches |

### Card

| Variant           | Level    | Why                                    |
| ----------------- | -------- | -------------------------------------- |
| Card (shell only) | Molecule | Container, padding, shadow, no content |
| StatCard          | Molecule | Metric, label, trend                   |
| ArticleCard       | Organism | Image, author, title, tags, full meta  |
| ProductCard       | Organism | Image, price, rating, action button    |
| ProfileCard       | Organism | Avatar, bio, stats, follow CTA         |

Rule: shell cards or cards with one or two atoms are Molecules. Cards with three or more distinct feature areas are Organisms.

### Modal with content

| Variant                                     | Level    |
| ------------------------------------------- | -------- |
| Modal (empty shell)                         | Molecule |
| ConfirmModal (title, message, two buttons)  | Molecule |
| CreateProjectModal (full form inside)       | Organism |
| ProductQuickViewModal (gallery and details) | Organism |

### Table and DataTable

| Variant                  | Level    | Why                                    |
| ------------------------ | -------- | -------------------------------------- |
| Table, Tr, Td, Th        | Atoms    | HTML primitives                        |
| TableRow with data slots | Molecule | Composes cells into one meaningful row |
| DataTable                | Organism | Sort, filter, pagination, selection    |

### Accordion

| Variant       | Level    | Why                                       |
| ------------- | -------- | ----------------------------------------- |
| AccordionItem | Molecule | Trigger and content panel                 |
| Accordion     | Molecule | Manages open and close state across items |
| FAQSection    | Organism | Accordion, title, intro, domain content   |

### Navigation at different scales

| Variant  | Level    | Why                                         |
| -------- | -------- | ------------------------------------------- |
| NavLink  | Atom     | Single link                                 |
| NavGroup | Molecule | Label and list of NavLinks                  |
| Sidebar  | Organism | NavGroups, user section, branding, collapse |
| MegaMenu | Organism | Multi-column dropdown with links and promos |

## Quick Reference: Anti-patterns

| You see this                                                         | It probably means                              |
| -------------------------------------------------------------------- | ---------------------------------------------- |
| An Atom with a query or fetch                                        | Move data fetching to parent Organism or Page  |
| A Molecule that imports from a store                                 | Strip store access and pass props              |
| An Organism deeply tied to one screen                                | Still an Organism, they can be page-specific   |
| A component named XxxContainer                                       | Check if it is a Molecule shell or a Template  |
| A Card that does everything                                          | Split into shell Molecule and content Organism |
| Props drilling four levels down                                      | Lift state to Organism or use context          |
| A molecule that renders completely differently based on domain flags | Two components, not one                        |
