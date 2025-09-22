# Data Model: Server-Side Conversion with Functional Forms

**Feature**: 001-server-side-conversion  
**Date**: 2024-12-19  
**Status**: Complete

## Entities

### ContactSubmission
**Purpose**: Represents a contact form submission from prospective students

**Fields**:
- `id`: string (UUID) - Unique identifier
- `name`: string (required) - Full name of submitter
- `email`: string (required) - Email address (validated format)
- `course`: string (required) - Course of interest
- `message`: string (optional) - Additional message
- `submittedAt`: timestamp - Submission timestamp
- `ipAddress`: string - Client IP address for security
- `userAgent`: string - Browser information

**Validation Rules**:
- Name: 2-100 characters, alphanumeric and spaces only
- Email: Valid email format, 5-254 characters
- Course: Must be one of: "coding-bootcamp", "ai-development", "computer-essentials"
- Message: Optional, max 1000 characters if provided

**State Transitions**:
- `draft` → `submitted` (on form submission)
- `submitted` → `processed` (when email sent)
- `processed` → `archived` (after 90 days)

### EnrollmentApplication
**Purpose**: Represents a comprehensive enrollment application from prospective students

**Fields**:
- `id`: string (UUID) - Unique identifier
- `name`: string (required) - Full name of applicant
- `email`: string (required) - Email address (validated format)
- `phone`: string (required) - Phone number (validated format)
- `course`: string (required) - Selected course
- `experience`: string (optional) - Programming experience level
- `goals`: string (optional) - Career goals and aspirations
- `source`: string (optional) - How they heard about the academy
- `termsAccepted`: boolean (required) - Terms and conditions acceptance
- `newsletterOptIn`: boolean (optional) - Newsletter subscription consent
- `submittedAt`: timestamp - Submission timestamp
- `ipAddress`: string - Client IP address for security
- `userAgent`: string - Browser information

**Validation Rules**:
- Name: 2-100 characters, alphanumeric and spaces only
- Email: Valid email format, 5-254 characters
- Phone: Valid international phone format, 10-15 digits
- Course: Must be one of: "coding-bootcamp", "ai-development", "computer-essentials"
- Experience: Must be one of: "beginner", "some", "intermediate", "advanced"
- Goals: Optional, max 2000 characters if provided
- Source: Must be one of: "google", "social", "referral", "advertisement", "other"
- Terms: Must be true for submission
- Newsletter: Boolean, defaults to false

**State Transitions**:
- `draft` → `submitted` (on form submission)
- `submitted` → `reviewed` (when admin processes)
- `reviewed` → `accepted` | `rejected` (admin decision)
- `accepted` → `enrolled` (student completes enrollment)
- `rejected` → `archived` (after 30 days)

### FormValidation
**Purpose**: Represents validation rules and error states for form inputs

**Fields**:
- `fieldName`: string - Name of the form field
- `validationType`: string - Type of validation (required, format, length, etc.)
- `errorMessage`: string - User-friendly error message
- `isValid`: boolean - Current validation state
- `appliedAt`: timestamp - When validation was applied

**Validation Types**:
- `required`: Field must not be empty
- `email`: Must be valid email format
- `phone`: Must be valid phone format
- `length`: Must be within specified character limits
- `format`: Must match specified pattern
- `custom`: Custom validation logic

### EmailNotification
**Purpose**: Represents automated email notifications sent to administrators

**Fields**:
- `id`: string (UUID) - Unique identifier
- `type`: string - Notification type (contact, enrollment)
- `recipient`: string - Admin email address
- `subject`: string - Email subject line
- `body`: string - HTML email content
- `submissionId`: string - Reference to form submission
- `sentAt`: timestamp - When email was sent
- `status`: string - Delivery status (sent, failed, pending)

**Types**:
- `contact`: Contact form submission notification
- `enrollment`: Enrollment application notification

**Status Transitions**:
- `pending` → `sent` (successful delivery)
- `pending` → `failed` (delivery failure)
- `failed` → `retry` (retry attempt)

### SubmissionLog
**Purpose**: Represents persistent records of all form submissions for administrative tracking

**Fields**:
- `id`: string (UUID) - Unique identifier
- `submissionType`: string - Type of submission (contact, enrollment)
- `submissionId`: string - Reference to specific submission
- `data`: object - Complete submission data (JSON)
- `loggedAt`: timestamp - When log entry was created
- `processed`: boolean - Whether submission has been processed
- `archived`: boolean - Whether log entry has been archived

**Log Types**:
- `contact`: Contact form submission log
- `enrollment`: Enrollment application log

**Retention Policy**:
- Active logs: 90 days
- Archived logs: 1 year
- Deleted after: 2 years

## Relationships

### ContactSubmission → EmailNotification
- **Type**: One-to-One
- **Description**: Each contact submission generates one email notification
- **Constraint**: Email notification must reference valid submission

### EnrollmentApplication → EmailNotification
- **Type**: One-to-One
- **Description**: Each enrollment application generates one email notification
- **Constraint**: Email notification must reference valid submission

### ContactSubmission → SubmissionLog
- **Type**: One-to-One
- **Description**: Each contact submission creates one log entry
- **Constraint**: Log entry must contain complete submission data

### EnrollmentApplication → SubmissionLog
- **Type**: One-to-One
- **Description**: Each enrollment application creates one log entry
- **Constraint**: Log entry must contain complete submission data

### FormValidation → ContactSubmission | EnrollmentApplication
- **Type**: Many-to-One
- **Description**: Multiple validation rules apply to each form submission
- **Constraint**: Validation rules must be applied before submission acceptance

## Data Flow

### Contact Form Submission Flow
1. User fills contact form
2. Client-side validation applied
3. Form submitted to `/api/contact`
4. Server-side validation applied
5. ContactSubmission entity created
6. EmailNotification entity created
7. SubmissionLog entry created
8. Success response sent to client

### Enrollment Form Submission Flow
1. User fills enrollment form
2. Client-side validation applied
3. Form submitted to `/api/enrollment`
4. Server-side validation applied
5. EnrollmentApplication entity created
6. EmailNotification entity created
7. SubmissionLog entry created
8. Success response sent to client

## Security Considerations

### Data Protection
- All form data encrypted in transit (HTTPS)
- Sensitive data not logged in plain text
- IP addresses logged for security monitoring
- User agents logged for fraud detection

### Validation Security
- All inputs sanitized before processing
- SQL injection prevention through parameterized queries
- XSS prevention through output encoding
- CSRF protection through token validation

### Privacy Compliance
- Personal data retention policies enforced
- User consent tracked for newsletter opt-in
- Data anonymization for analytics
- Right to deletion support
