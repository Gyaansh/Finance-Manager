I am building a PERSONAL FINANCE TRACKER DESKTOP APPLICATION for laptop use. The app should behave like a normal installed app, not something that requires opening VS Code or manually starting frontend/backend every time.

Tech stack context:
- Desktop shell: Electron
- Frontend: React
- Backend/runtime: Node.js inside Electron
- Database: SQLite
- Styling: Tailwind CSS
- Excel export: ExcelJS

I already have frontend content/UI generated, but some sections are static, hardcoded, mock-based, or only visually present without real logic. I want you to redesign and implement the BACKEND ARCHITECTURE so that the frontend and backend work together properly. I also want ALL static sections to be converted into dynamic, fully customizable, database-driven features.

Your task is to act like a senior full-stack architect and engineer. Analyze the project as if the UI already exists and now the backend must be designed so every part of the app is functional, persistent, and connected cleanly.

MAIN GOALS:
1. Design a production-style backend architecture for this desktop finance tracker.
2. Make frontend and backend communicate properly through Electron.
3. Replace all static/mock/hardcoded sections with dynamic database-driven functionality.
4. Ensure every visible UI control, card, summary, table, chart, filter, and settings option has real functionality.
5. Make the app fully local-first using SQLite.
6. Add support for Excel export.
7. Keep the code modular, scalable, and easy to maintain.

IMPORTANT REQUIREMENTS:
- Do NOT leave placeholders, fake API responses, or static demo data.
- Do NOT keep any hardcoded dashboard values, hardcoded transactions, hardcoded categories, hardcoded chart values, hardcoded budgets, or hardcoded profile/settings values.
- Every section must be customizable by the user and stored persistently in SQLite.
- Any section that appears on the UI must either:
  a) fetch real data from the database,
  b) allow user input and save that data,
  c) update dynamically when records change,
  d) or be removed if it has no real product purpose.
- Add real CRUD functionality wherever relevant.
- Backend design must support future scaling for more features.

PROJECT SCOPE:
This is a desktop personal finance tracker. The app should support:
- adding income
- adding expenses
- editing/deleting transactions
- transaction categories
- custom categories created by user
- monthly summaries
- date-wise filtering
- category-wise filtering
- payment method tracking
- notes/description per transaction
- dashboard analytics
- budgets
- reports
- Excel export
- user preferences/settings
- local profile or local single-user settings
- optional recurring transactions support if architecturally suitable
- optional savings goals if architecturally suitable

WHAT I NEED FROM YOU:
I want a COMPLETE BACKEND PLAN + IMPLEMENTATION DIRECTION.

Please give the answer in the following structure:

SECTION 1 — SYSTEM ARCHITECTURE
- Explain the ideal architecture for this Electron + React + SQLite app.
- Clearly separate:
  - Electron main process responsibilities
  - preload script responsibilities
  - renderer/frontend responsibilities
  - database layer responsibilities
  - service layer responsibilities
  - validation layer responsibilities
- Explain how secure communication should happen between React and Electron using contextBridge and IPC.
- Explain how to avoid unsafe direct Node access in the renderer.
- Explain how to organize the app so frontend and backend remain loosely coupled.

SECTION 2 — FOLDER STRUCTURE
Give a clean and scalable folder structure for the entire project. It should include:
- electron/
- main process files
- preload/
- renderer/react app
- database/
- services/
- repositories/
- validators/
- utils/
- exports/
- shared types/interfaces if needed
- sample explanation for what each folder/file does

SECTION 3 — DATABASE DESIGN
Design the SQLite schema in detail.
At minimum include tables for:
- transactions
- categories
- budgets
- settings
- payment_methods
- recurring_transactions (if useful)
- savings_goals (if useful)

For each table provide:
- table purpose
- fields
- data types
- primary keys
- foreign keys
- constraints
- default values
- why the table is needed

Also explain:
- how categories can be system-default + user-created
- how transactions link to categories and payment methods
- how settings are stored
- how monthly budgets should be represented
- how soft delete vs hard delete should be handled if relevant

SECTION 4 — BACKEND MODULES / FEATURES
Break down the backend into modules. For each module, explain:
- purpose
- core operations
- input/output
- database interactions
- validation rules
- frontend dependencies

Modules should include:
1. Transaction Module
2. Category Module
3. Dashboard Module
4. Budget Module
5. Reports Module
6. Settings Module
7. Export Module
8. Payment Method Module
9. Recurring Transaction Module (if recommended)
10. Savings Goal Module (if recommended)

SECTION 5 — API / IPC CONTRACT DESIGN
Since this is an Electron desktop app, define the IPC contract between frontend and backend.

I want a very detailed list of IPC channels or equivalent backend methods such as:
- transaction:create
- transaction:getAll
- transaction:update
- transaction:delete
- category:create
- dashboard:getSummary
- report:getMonthly
- export:excel
- settings:update
etc.

For each IPC handler define:
- channel name
- purpose
- expected payload
- validation requirements
- return shape
- error response shape
- side effects
- security considerations

SECTION 6 — REMOVE STATIC CONTENT AND MAKE EVERYTHING DYNAMIC
This is extremely important.

Assume the current frontend contains static cards, mock transaction lists, fake chart numbers, fixed category names, static user settings, and non-functional buttons.

I want you to identify all likely static UI sections in a finance tracker and explain how to make each one dynamic.

Cover at least:
- dashboard summary cards
- recent transactions list
- category breakdown charts
- monthly trend charts
- budget progress bars
- profile/settings page
- category list
- payment method list
- report screens
- export buttons
- date filters
- search fields
- empty states
- edit/delete actions
- add buttons
- modal forms
- recurring payment widgets
- savings goals widgets

For each section explain:
- what data source it should use
- what backend logic powers it
- what user actions should be supported
- what database tables are needed
- what happens when no data exists
- how UI should refresh after mutations

SECTION 7 — VALIDATION AND BUSINESS RULES
Define strong validation and business rules, including:
- amount must be positive
- type must be income or expense
- category must exist
- date formats
- budget uniqueness per month/category
- no invalid foreign keys
- settings shape validation
- export date range validation
- handling duplicate categories
- preventing broken dashboard calculations
- handling deleted categories that are referenced by transactions
- default fallback rules

SECTION 8 — DASHBOARD CALCULATION LOGIC
Explain in detail how dashboard metrics should be computed dynamically:
- total income
- total expenses
- balance
- monthly totals
- category-wise expense totals
- top spending categories
- recent transactions
- budget used vs remaining
- trends across months
- savings totals if included

Also define:
- which queries should be used
- whether calculations should happen in SQL, service layer, or hybrid
- how to keep calculations performant

SECTION 9 — EXCEL EXPORT DESIGN
Design the Excel export functionality using ExcelJS.

I want support for:
- export all transactions
- export filtered transactions
- export monthly report
- export category summary
- export budget summary

Explain:
- workbook structure
- worksheet names
- column design
- header styling
- currency/date formatting
- totals rows
- auto-fit columns
- save dialog flow via Electron
- how export logic should stay separate from UI logic

SECTION 10 — ERROR HANDLING STRATEGY
Define:
- standardized backend response format
- validation errors
- database errors
- IPC errors
- empty data cases
- logging strategy
- user-friendly frontend error messages
- fallback behavior

SECTION 11 — SECURITY AND DESKTOP BEST PRACTICES
Explain:
- Electron security best practices
- why nodeIntegration should be disabled
- why contextIsolation should be enabled
- why only safe methods should be exposed in preload
- input sanitization
- protecting local data integrity
- safe file export handling
- avoiding dangerous renderer access patterns

SECTION 12 — IMPLEMENTATION ORDER
Give the best step-by-step build order for implementation, starting from backend foundation.
For example:
1. database setup
2. migrations/init
3. transaction CRUD
4. category CRUD
5. dashboard queries
6. budget logic
7. settings
8. reports
9. excel export
10. recurring transactions
11. polish and error handling

SECTION 13 — CODE GENERATION REQUIREMENT
After architecture explanation, generate starter code for the backend foundation using this stack:
- Electron main process
- preload script
- SQLite connection layer
- transaction repository
- transaction service
- transaction validator
- IPC registration for transaction CRUD
- sample dashboard summary query
- sample category CRUD structure
- sample Excel export service
- shared response utility

Code requirements:
- clean modular code
- use async patterns where suitable
- use parameterized SQL queries
- no hardcoded mock values
- no fake placeholder business logic
- production-style naming
- comments where helpful
- easy to plug into an existing React frontend

SECTION 14 — FRONTEND INTEGRATION NOTES
Explain exactly how the React frontend should consume this backend.
Include:
- how frontend should call preload-exposed methods
- how to structure hooks/services on frontend
- how to refresh data after create/update/delete
- how charts should consume backend data
- how filters should map to backend queries
- how forms should send validated payloads
- how loading/error/empty states should behave

SECTION 15 — FINAL AUDIT CHECKLIST
Create a final checklist to verify that:
- no static finance data remains
- every button has functionality
- every chart is dynamic
- every list is database-backed
- every form saves real data
- every edit/delete works
- every filter works
- every summary updates automatically
- export works
- app is secure and desktop-ready

ADDITIONAL INSTRUCTIONS:
- Think like you are refactoring a partially completed frontend-heavy project into a real working product.
- Be opinionated and practical.
- If you need to choose between multiple backend patterns, choose the one best for a solo developer project that should still look professional.
- Prefer simplicity + maintainability over overengineering.
- Keep everything local-first.
- Make sure the design is compatible with Electron packaging.
- Ensure the backend can support future additions without major rewrites.
- Point out common mistakes that would break integration between frontend and backend.
- Wherever useful, include code examples, interfaces, payload examples, and response examples.

At the end, provide:
1. the recommended architecture summary,
2. the most critical backend decisions,
3. the top static-to-dynamic refactors that must happen first,
4. and the starter code.

Do not give a shallow answer. I want a deeply detailed, implementation-ready backend design prompt and response.

I already have generated frontend/UI code for a personal finance tracker desktop app, but some sections are static, hardcoded, incomplete, or non-functional. I want you to act as a senior full-stack engineer and refactor the project so the frontend and backend work together properly in a real Electron + React + SQLite application.

Your mission:
- inspect the existing project structure
- identify every static/mock/hardcoded UI section
- redesign the backend architecture
- connect the frontend to real persistent SQLite data
- remove all fake data
- make every section customizable and functional
- add missing CRUD and business logic
- support Excel export with ExcelJS
- ensure Electron-safe communication using preload + IPC
- keep the architecture modular and scalable

Important:
- do not leave any hardcoded dashboard cards, chart values, transactions, budgets, settings, or category lists
- do not leave buttons without functionality
- do not leave forms disconnected from persistence
- do not use unsafe direct Node access in React components
- do not use fake API layers
- all data must come from SQLite or user actions
- all visible features must be either functional or removed

Please:
1. audit the current codebase
2. list static/non-functional sections
3. propose backend architecture
4. define database schema
5. define IPC contracts
6. generate missing backend modules
7. refactor frontend integration points
8. explain all required file changes
9. provide implementation-ready code
10. ensure everything is dynamic and customizable