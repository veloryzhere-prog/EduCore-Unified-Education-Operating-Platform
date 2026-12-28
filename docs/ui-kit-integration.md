# EduCore UI kit integration

## Source and approach

This integration adapts the Radix-based shadcn/ui v4 primitives from the supplied `ui-main` archive. EduCore already uses Radix UI, Motion, Lucide, class-variance-authority and the `cn()` utility, so the adapters reuse the existing runtime and do not introduce a second component framework.

The library is intentionally not a wholesale import of all 104 registry blocks or example applications. The existing EduCore navigation, course flows, data access, forms and server actions remain authoritative. The components are placed where their interaction fits the workflow.

## Component placement

| EduCore surface | Components in use |
| --- | --- |
| Global application / shared actions | Button variants, focus states, tooltips and common surface tokens |
| Student dashboard | Course Select, Progress, Tooltip, existing Motion transitions |
| Achievements | Tabs, Badge, Card, Progress and Empty states |
| Progress | Card, Progress and Empty states; the existing learning activity chart remains intact |
| Tests | Status Badge, Card panels and structured Empty state |
| My courses | Active Badge, Alert and Empty states |
| Notifications | Card panels, Alert, Badge, Switch and a preference Popover |
| Profile | Avatar, Card, Badge, Dropdown Menu, Dialog confirmation and Separator |
| Institution administration | Table primitives, status badges, Input and Label |
| Academic course chapters | Radix Accordion |
| Route transitions | Shared Skeleton primitive |

## Visual and behaviour rules

- Components inherit EduCore's warm paper surfaces, forest-green actions and muted brass focus/active accents.
- Existing route labels, navigation order, user-scoped data, role checks and server actions are preserved.
- Interactive controls remain keyboard accessible; focus is visible.
- Reduced-motion preferences disable non-essential shimmer and transitions.
- The Dashboard sidebar remains the single learner navigation source. Staff and administration navigation remain role-specific.
- Charts and complex calendars continue to use EduCore's existing ECharts and FullCalendar integrations rather than a second chart/calendar library.

## Adding components to a page

Import from `@/components/ui/<component>`. Use the semantic parts (for example `CardHeader`, `CardContent`, `TabsList`, `TableRow`) instead of introducing a new parallel set of page-specific primitives. Keep page-specific classes where they carry EduCore layout or route behaviour.
