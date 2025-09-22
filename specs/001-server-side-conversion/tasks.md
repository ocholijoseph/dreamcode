# Tasks: Server-Side Conversion with Functional Forms

**Input**: Design documents from `/specs/001-server-side-conversion/`
**Prerequisites**: plan.md (required), research.md, data-model.md, contracts/

## Execution Flow (main)
```
1. Load plan.md from feature directory
   → If not found: ERROR "No implementation plan found"
   → Extract: tech stack, libraries, structure
2. Load optional design documents:
   → data-model.md: Extract entities → model tasks
   → contracts/: Each file → contract test task
   → research.md: Extract decisions → setup tasks
3. Generate tasks by category:
   → Setup: project init, dependencies, linting
   → Tests: contract tests, integration tests
   → Core: models, services, CLI commands
   → Integration: DB, middleware, logging
   → Polish: unit tests, performance, docs
4. Apply task rules:
   → Different files = mark [P] for parallel
   → Same file = sequential (no [P])
   → Tests before implementation (TDD)
5. Number tasks sequentially (T001, T002...)
6. Generate dependency graph
7. Create parallel execution examples
8. Validate task completeness:
   → All contracts have tests?
   → All entities have models?
   → All endpoints implemented?
9. Return: SUCCESS (tasks ready for execution)
```

## Format: `[ID] [P?] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- Include exact file paths in descriptions

## Path Conventions
- **Web app**: `backend/`, `frontend/` at repository root
- **Backend**: `server.js`, `package.json`, `tests/`
- **Frontend**: `index.html`, `css/`, `js/`, `images/`, `courses/`

## Phase 3.1: Setup
- [x] T001 Create backend project structure with Express.js dependencies
- [x] T002 Initialize package.json with Express.js, Nodemailer, Multer, Jest, Supertest
- [x] T003 [P] Configure ESLint and Prettier for JavaScript code quality
- [x] T004 [P] Create logs directory and .env.example file
- [x] T005 [P] Set up Jest testing configuration in package.json

## Phase 3.2: Tests First (TDD) ⚠️ MUST COMPLETE BEFORE 3.3
**CRITICAL: These tests MUST be written and MUST FAIL before ANY implementation**
- [x] T006 [P] Contract test POST /api/contact in tests/contract/contact.test.js
- [x] T007 [P] Contract test POST /api/enrollment in tests/contract/enrollment.test.js
- [x] T008 [P] Integration test contact form submission in tests/integration/contact-flow.test.js
- [x] T009 [P] Integration test enrollment modal interaction in tests/integration/enrollment-flow.test.js
- [x] T010 [P] Integration test form validation scenarios in tests/integration/validation.test.js

## Phase 3.3: Core Implementation (ONLY after tests are failing)
- [x] T011 [P] ContactSubmission model in backend/models/ContactSubmission.js
- [x] T012 [P] EnrollmentApplication model in backend/models/EnrollmentApplication.js
- [x] T013 [P] FormValidation model in backend/models/FormValidation.js
- [x] T014 [P] EmailNotification model in backend/models/EmailNotification.js
- [x] T015 [P] SubmissionLog model in backend/models/SubmissionLog.js
- [x] T016 [P] Email service in backend/services/emailService.js
- [x] T017 [P] Validation service in backend/services/validationService.js
- [x] T018 [P] Logging service in backend/services/loggingService.js
- [x] T019 POST /api/contact endpoint in server.js
- [x] T020 POST /api/enrollment endpoint in server.js
- [x] T021 Input validation middleware in backend/middleware/validation.js
- [x] T022 Error handling middleware in backend/middleware/errorHandler.js

## Phase 3.4: Frontend Implementation
- [x] T023 [P] Enrollment modal HTML structure in index.html
- [x] T024 [P] Modal CSS styling in css/styles.css
- [x] T025 [P] Modal JavaScript functionality in js/script.js
- [x] T026 [P] Form validation JavaScript in js/script.js
- [x] T027 [P] API integration JavaScript in js/script.js
- [x] T028 [P] Notification system JavaScript in js/script.js
- [x] T029 [P] Accessibility features (keyboard navigation, screen reader support)
- [x] T030 [P] Responsive design for mobile devices

## Phase 3.5: Integration
- [x] T031 Connect email service to Nodemailer
- [x] T032 Connect logging service to file system
- [x] T033 CORS and security headers middleware
- [x] T034 Request/response logging middleware
- [x] T035 Environment variable configuration
- [x] T036 Static file serving for frontend

## Phase 3.6: Polish
- [x] T037 [P] Unit tests for validation service in tests/unit/validation.test.js
- [x] T038 [P] Unit tests for email service in tests/unit/email.test.js
- [x] T039 [P] Unit tests for logging service in tests/unit/logging.test.js
- [x] T040 Performance tests (<500ms form submission response)
- [x] T041 [P] Update SERVER_SETUP.md documentation
- [x] T042 [P] Update README.md with new server functionality
- [x] T043 Remove code duplication and optimize
- [x] T044 Run quickstart.md validation scenarios

## Dependencies
- Tests (T006-T010) before implementation (T011-T022)
- T011-T015 (models) before T016-T018 (services)
- T016-T018 (services) before T019-T020 (endpoints)
- T019-T020 (endpoints) before T031-T032 (integration)
- Frontend tasks (T023-T030) can run parallel with backend
- Implementation before polish (T037-T044)

## Parallel Example
```
# Launch T006-T010 together (Contract and Integration Tests):
Task: "Contract test POST /api/contact in tests/contract/contact.test.js"
Task: "Contract test POST /api/enrollment in tests/contract/enrollment.test.js"
Task: "Integration test contact form submission in tests/integration/contact-flow.test.js"
Task: "Integration test enrollment modal interaction in tests/integration/enrollment-flow.test.js"
Task: "Integration test form validation scenarios in tests/integration/validation.test.js"

# Launch T011-T015 together (Models):
Task: "ContactSubmission model in backend/models/ContactSubmission.js"
Task: "EnrollmentApplication model in backend/models/EnrollmentApplication.js"
Task: "FormValidation model in backend/models/FormValidation.js"
Task: "EmailNotification model in backend/models/EmailNotification.js"
Task: "SubmissionLog model in backend/models/SubmissionLog.js"

# Launch T016-T018 together (Services):
Task: "Email service in backend/services/emailService.js"
Task: "Validation service in backend/services/validationService.js"
Task: "Logging service in backend/services/loggingService.js"

# Launch T023-T030 together (Frontend):
Task: "Enrollment modal HTML structure in index.html"
Task: "Modal CSS styling in css/styles.css"
Task: "Modal JavaScript functionality in js/script.js"
Task: "Form validation JavaScript in js/script.js"
Task: "API integration JavaScript in js/script.js"
Task: "Notification system JavaScript in js/script.js"
Task: "Accessibility features (keyboard navigation, screen reader support)"
Task: "Responsive design for mobile devices"
```

## Notes
- [P] tasks = different files, no dependencies
- Verify tests fail before implementing
- Commit after each task
- Avoid: vague tasks, same file conflicts
- Frontend and backend can be developed in parallel after models are complete

## Task Generation Rules
*Applied during main() execution*

1. **From Contracts**:
   - contact-api.yaml → T006 contract test [P]
   - enrollment-api.yaml → T007 contract test [P]
   - Each endpoint → T019, T020 implementation tasks
   
2. **From Data Model**:
   - ContactSubmission → T011 model task [P]
   - EnrollmentApplication → T012 model task [P]
   - FormValidation → T013 model task [P]
   - EmailNotification → T014 model task [P]
   - SubmissionLog → T015 model task [P]
   
3. **From User Stories**:
   - Contact form submission → T008 integration test [P]
   - Enrollment modal interaction → T009 integration test [P]
   - Form validation scenarios → T010 integration test [P]

4. **Ordering**:
   - Setup → Tests → Models → Services → Endpoints → Frontend → Integration → Polish
   - Dependencies block parallel execution

## Validation Checklist
*GATE: Checked by main() before returning*

- [x] All contracts have corresponding tests (contact-api.yaml → T006, enrollment-api.yaml → T007)
- [x] All entities have model tasks (5 entities → T011-T015)
- [x] All tests come before implementation (T006-T010 before T011-T022)
- [x] Parallel tasks truly independent (different files, no shared dependencies)
- [x] Each task specifies exact file path
- [x] No task modifies same file as another [P] task
- [x] Frontend and backend tasks properly separated
- [x] Integration tasks come after core implementation
- [x] Polish tasks come last
