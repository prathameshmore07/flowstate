# FlowState — Dynamic Kanban Board with Local Macro Undo/Redo History

## Project Description

FlowState is a modern React-based Kanban board application designed to manage tasks, projects, and workflows through a highly interactive drag-and-drop interface.

The application uses a Command Pattern architecture to power complete Undo/Redo functionality, macro operations, and timeline-based state navigation. Every user action is recorded and can be replayed, reversed, or restored through a visual history system.

FlowState operates entirely on the client side using Zustand and LocalStorage, eliminating the need for a backend while maintaining persistent workspace data across browser sessions.

---

## Live Demo

**Application:** https://flowstate-woad.vercel.app

---

## Screenshots

### Landing Page

<img width="1470" height="868" alt="landing page" src="https://github.com/user-attachments/assets/cecf0833-75db-4539-89ed-7cd968bd0716" />


### Main Kanban Board

<img width="1467" height="872" alt="board overview" src="https://github.com/user-attachments/assets/f7e15056-aa4e-41e3-8566-c641d6287904" />


### Task Creation & Editing

<img width="1468" height="869" alt="task create " src="https://github.com/user-attachments/assets/73586548-fb2e-4632-a3b8-eaae4f69f015" />


### Timeline & Undo/Redo

<img width="1467" height="102" alt="time travel engine" src="https://github.com/user-attachments/assets/5d58791a-373c-4a47-9fa1-27e6c0aa17ab" />


### History Sidebar

<img width="419" height="696" alt="history sidebar" src="https://github.com/user-attachments/assets/d7fe0583-6fd0-4163-afb5-ef7707f9cfde" />


### Project View

<img width="1455" height="852" alt="multiple board view" src="https://github.com/user-attachments/assets/b3821362-28a8-48e3-bd6a-ccfae4084db9" />


### Team Management

<img width="1470" height="870" alt="team management " src="https://github.com/user-attachments/assets/b91c74b3-6a33-4607-87ce-406556d29f4a" />


---

## Features

### Core Kanban Functionality

- Create, edit, delete, and reorder columns
- Create, edit, delete, and move task cards
- Drag-and-drop workflow management
- Multi-project organization
- Custom severity and priority management
- Team member assignment

### History & Time Travel

- Command Pattern architecture
- Complete Undo / Redo support
- Macro operations
- Interactive timeline scrubbing
- History sidebar navigation
- Historical state restoration

### Organization Views

- Status View
- Project View
- Assignee View
- Severity View

### Search & Filtering

- Full-text task search
- Tag filtering
- Priority filtering
- Assignee filtering

### Team Management

- Team member management
- Owner protection
- Assignee-based workflows

### Persistence

- Automatic LocalStorage persistence
- Session restoration
- Browser refresh recovery

### Productivity Tools

- Keyboard shortcuts
- Command palette
- Timeline navigation
- Toast notifications

---

## Case Study Requirements Implemented

### Core Architecture & State Management

- Zustand State Management
- Command Pattern Engine
- Immutable State Updates
- LocalStorage Persistence

### Logic Engines

- Fluid Drag-and-Drop Matrix Engine
- Macro Event Command Bundler
- Dynamic Time Travel Timeline Evaluator

### UI Components

- Timeline Toolbar
- Kanban Board Matrix Layout
- History Audit Ledger Sidebar
- Task Card Management System

### Input & Output Requirements

- Ctrl + Z Undo
- Ctrl + Y Redo
- Drag-and-Drop Actions
- Task Creation & Editing
- Timeline Navigation

---

## Tech Stack

### Frontend

- React
- Vite
- React Router DOM
- Zustand
- Immer

### UI & Styling

- Tailwind CSS
- Radix UI
- Lucide React
- Framer Motion

### Drag & Drop

- dnd-kit

### Utilities

- date-fns
- nanoid
- clsx

### Storage

- Browser LocalStorage

---

## Project Structure

```
src/
├── components/                # Reusable UI components
│   ├── board/                # Kanban board components
│   │   ├── AddAssigneeButton.jsx      # Add team member UI
│   │   ├── AddCardForm.jsx            # Card creation
│   │   ├── AddColumnButton.jsx        # Column creation
│   │   ├── AddProjectButton.jsx       # Project creation
│   │   ├── AddSeverityButton.jsx      # Severity/priority creation
│   │   ├── BoardStage.jsx             # Main board container with DnD
│   │   ├── CardDetailPanel.jsx        # Card editing panel
│   │   ├── ColumnHeader.jsx           # Column title and actions
│   │   ├── ColumnWrapper.jsx          # Sortable column container
│   │   ├── DashboardMetrics.jsx       # Board statistics
│   │   ├── FilterBar.jsx              # Tag/priority filtering
│   │   ├── OrganizeBar.jsx            # View mode selector
│   │   └── TaskCard.jsx               # Individual task card
│   ├── history/               # History/timeline components
│   │   ├── ActivitySidebar.jsx        # Command history list
│   │   ├── HistoryNode.jsx            # Single history entry
│   │   └── HistorySidebar.jsx         # Full history sidebar
│   ├── modals/                # Modal dialogs
│   │   ├── CommandPalette.jsx         # Command search (Cmd+K)
│   │   ├── ConfirmModal.jsx           # Generic confirmation
│   │   ├── DeleteEntityModal.jsx      # Destructive action confirm
│   │   ├── ShortcutHelpModal.jsx      # Keyboard shortcuts help
│   │   └── TeamManagementModal.jsx    # User/team management
│   ├── timeline/              # Timeline visualization
│   │   └── TimelineToolbar.jsx        # Timeline scrubber
│   ├── toolbar/               # Top toolbar
│   │   ├── BoardNameInput.jsx         # Inline board name edit
│   │   └── Toolbar.jsx                # Main navigation toolbar
│   └── ui/                    # Base UI components
│       ├── avatar.jsx                 # User avatar
│       ├── badge.jsx                  # Label badges
│       ├── button.jsx                 # Button variants
│       ├── card.jsx                   # Card container
│       ├── input.jsx                  # Text input
│       ├── RestoreBannerOverlay.jsx   # Session restore banner
│       ├── separator.jsx              # Visual divider
│       ├── tabs.jsx                   # Tab navigation
│       └── Toast.jsx                  # Notification system
├── engine/                    # Core command/history engine
│   ├── commands.js            # Command implementations
│   ├── historyEngine.js       # Command execution & undo/redo
│   └── persistenceManager.js  # localStorage integration
├── hooks/                     # Custom React hooks
│   ├── useBoardActions.js     # Board mutation actions
│   └── useKeyboardShortcuts.js# Keyboard event handling
├── layouts/                   # Page layouts
│   ├── AppLayout.jsx          # Authenticated app layout
│   ├── AuthLayout.jsx         # Login/signup layout
│   └── MarketingLayout.jsx    # Public landing page layout
├── pages/                     # Page components
│   ├── app/                   # Authenticated pages
│   │   ├── BillingPage.jsx    # Billing/plans
│   │   ├── BoardWorkspacePage.jsx     # Main board page
│   │   ├── DashboardPage.jsx  # Board list/overview
│   │   ├── SettingsPage.jsx   # App settings
│   │   └── UserProfilePage.jsx# User profile
│   ├── auth/                  # Authentication pages
│   │   ├── ForgotPasswordPage.jsx     # Password reset
│   │   ├── SignInPage.jsx     # Login
│   │   └── SignUpPage.jsx     # Registration
│   └── marketing/             # Public pages
│       └── LandingPage.jsx    # Home page
├── store/                     # Zustand state management
│   ├── boardStore.js          # Board state
│   ├── historyStore.js        # History/timeline state
│   ├── uiStore.js             # UI visibility/filters state
│   └── userStore.js           # User authentication state
├── styles/                    # Global styles
│   ├── global.css             # Reset and base styles
│   ├── motion.js              # Framer Motion presets
│   └── tokens.css             # Color and design tokens
├── types/                     # Type definitions
│   ├── board.types.js         # Board data models
│   ├── history.types.js       # Command/history types
│   └── ui.types.js            # UI state types
├── utils/                     # Helper utilities
│   ├── boardFactory.js        # Initial board creation
│   ├── id.js                  # ID generation
│   └── utils.js               # General utilities
├── App.jsx                    # Router configuration
└── main.jsx                   # React entry point
```

---

## Installation & Setup

### Prerequisites

- Node.js 18+
- npm

### Clone Repository

```bash
git clone https://github.com/prathameshmore07/flowstate.git
cd flowstate
```

### Install Dependencies

```bash
npm install
```

### Start Development Server

```bash
npm run dev
```

Application runs at:

```text
http://localhost:5173
```

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

---

## Running The Project

1. Clone the repository.
2. Install dependencies using `npm install`.
3. Run `npm run dev`.
4. Open `http://localhost:5173`.
5. Sign in using a demo account.
6. Create projects and tasks.
7. Use drag-and-drop to manage workflows.
8. Explore timeline history, undo, and redo features.

Another developer should be able to clone, install, and run the project without additional assistance.

---

## Future Improvements

- Real-time collaboration
- Cloud synchronization
- Workspace sharing
- Notifications
- Advanced analytics
- File attachments

---

## Author

**Prathamesh**

FlowState — Dynamic Kanban Board with Local Macro Undo/Redo History

---

## License & Copyright

Copyright © 2026 Prathamesh. All rights reserved.

This project was developed for educational, portfolio, and learning purposes.

Permission is granted to view, clone, and run this project for evaluation and educational use. Redistribution, commercial use, resale, or claiming ownership of the work without proper attribution is prohibited.

FlowState and all associated source code remain the intellectual property of the author.
