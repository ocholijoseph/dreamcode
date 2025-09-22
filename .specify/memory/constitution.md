<!--
Sync Impact Report:
Version change: 1.1.6 → 2.0.0
Modified principles: None
Added sections: Modal and Form Standards, Server-Side Functionality
Removed sections: None
Templates requiring updates: ✅ Updated constitution.md, ✅ Updated HTML, ✅ Updated CSS styles, ✅ Updated JavaScript, ✅ Created server files
Follow-up TODOs: Replace placeholder logo.png with actual Dream Code Academy logo image, Replace placeholder hero.png with actual hero image, Configure email settings in .env file
-->

# Dream Code Academy Website Constitution

**Version:** 2.0.0  
**Ratified:** 2024-12-19  
**Last Amended:** 2024-12-19

## Project Overview

Dream Code Academy is a computer training institute specializing in:
- Coding Bootcamp programs
- Monthly AI Development Courses  
- Computer Essentials training in MS Office suites, Adobe Creative Suite, and Canva

This constitution governs the development and maintenance of the academy's static website.

## Core Principles

### Principle 1: Educational Focus
The website MUST prioritize clear communication of educational offerings and learning outcomes. All content should be accessible to prospective students with varying technical backgrounds. Course descriptions MUST include prerequisites, duration, and expected outcomes.

### Principle 2: Professional Presentation
The website MUST maintain a professional appearance that reflects the academy's credibility as an educational institution. Design elements should be modern, clean, and consistent across all pages. The official Dream Code Academy logo MUST be prominently displayed in the header and footer of all pages. Color schemes and typography should align with the official brand identity featuring the warm gradient (red-orange to amber) that reflects energy, innovation, and educational excellence.

### Principle 3: Mobile Responsiveness
The website MUST be fully responsive and provide optimal user experience across all device types (desktop, tablet, mobile). Navigation and content must be easily accessible on smaller screens without horizontal scrolling.

### Principle 4: Performance Optimization
The website MUST load quickly and efficiently. Images should be optimized, CSS and JavaScript should be minified for production, and the site should achieve good performance scores on web vitals metrics.

### Principle 5: Accessibility Compliance
The website MUST meet WCAG 2.1 AA accessibility standards. This includes proper semantic HTML, alt text for images, keyboard navigation support, and sufficient color contrast ratios. All text elements, including subtitles and secondary content, MUST maintain minimum 4.5:1 contrast ratio for normal text and 3:1 for large text to ensure readability across all user groups.

### Principle 6: Content Accuracy
All course information, pricing, schedules, and contact details MUST be accurate and kept up-to-date. Any changes to course offerings or academy information must be reflected on the website within 24 hours.

### Principle 7: SEO Optimization
The website MUST be optimized for search engines with proper meta tags, structured data, and semantic HTML. Each page should have unique, descriptive titles and meta descriptions.

## Brand Identity Standards

### Logo Usage
- The official Dream Code Academy logo MUST be used consistently across all pages
- Logo should be displayed in the header (50px height) and footer (40px height)
- Logo file is located in `/images/logo.png` (PNG format for optimal web delivery)
- Logo must maintain proper aspect ratio and never be distorted
- Logo may be scaled down as needed but MUST NOT be converted from its original PNG format
- Footer logo should use white filter for dark backgrounds
- Logo must be optimized for web delivery while maintaining visual quality
- The logo features a computer monitor icon with diagonal lines, "DREAMCODE ACADEMY" text, and warm gradient background

### Logo Layout Standards
- **Header Layout**: Logo and "Dream Code Academy" text MUST be displayed side by side
- **Text Positioning**: Academy name text MUST be positioned to the right of the logo image
- **Text Styling**: Academy name MUST use primary brand color (#dc2626) with 600 font weight
- **Responsive Scaling**: Logo and text MUST scale proportionally on mobile devices
  - Desktop: Logo 50px height, text 1.1rem font size, 1rem gap
  - Tablet: Logo 40px height, text 0.9rem font size, 0.5rem gap  
  - Mobile: Logo 35px height, text 0.8rem font size, 0.25rem gap
- **Alignment**: Logo and text MUST be vertically centered and properly aligned

### Color Palette
- **Primary Red**: #dc2626 (used for main brand elements)
- **Primary Dark**: #b91c1c (for hover states and emphasis)
- **Primary Light**: #f87171 (for subtle accents)
- **Accent Orange**: #f59e0b (complementary brand color)
- **Accent Dark**: #d97706 (for hover states)
- **Gradient Primary**: linear-gradient(135deg, #dc2626 0%, #f59e0b 100%)
- **Gradient Secondary**: linear-gradient(135deg, #fef7f0 0%, #fef3e2 100%)

### Typography
- **Primary Font**: Inter (Google Fonts) for all text elements
- **Headings**: 600 weight, 1.2 line height
- **Body Text**: 400 weight, 1.6 line height
- **Responsive Sizing**: Fluid typography that scales appropriately

### Text Readability Standards
- **Contrast Requirements**: All text MUST meet WCAG 2.1 AA contrast ratios
  - Normal text: minimum 4.5:1 contrast ratio
  - Large text (18pt+ or 14pt+ bold): minimum 3:1 contrast ratio
- **Subtitle Styling**: Course and hero subtitles MUST use high-contrast colors
  - White text on colored backgrounds: rgba(255, 255, 255, 0.95) minimum
  - Dark text on light backgrounds: var(--text-primary) for maximum readability
- **CTA Content Styling**: Call-to-action content paragraphs MUST use high-contrast colors
  - White text on gradient backgrounds: rgba(255, 255, 255, 0.95) minimum
  - Font weight: 400 minimum for optimal readability
  - Line height: 1.6 for comfortable reading experience
- **Opacity Restrictions**: Text elements MUST NOT use opacity below 0.95 for readability
- **Font Weight**: Subtitles and secondary text MUST use minimum 400 weight for clarity

### Visual Elements
- All gradients should use the official brand gradient when possible
- Icons should complement the warm, energetic brand personality
- Images should reflect diversity, innovation, and educational excellence
- Consistent use of rounded corners (8px border-radius) throughout

### Image Usage Standards
- **About Section Image**: About section MUST use hero.png image instead of placeholder text
- **Image Styling**: All content images MUST have consistent styling
  - border-radius: var(--border-radius) (8px rounded corners)
  - box-shadow: var(--shadow-md) for depth
  - transition: var(--transition) for smooth interactions
- **Hover Effects**: Content images MUST have hover effects
  - transform: translateY(-5px) for subtle lift
  - box-shadow: var(--shadow-lg) for enhanced depth
- **Responsive Design**: Images MUST be responsive and scale appropriately
  - width: 100% with max-width constraints
  - height: auto to maintain aspect ratio
- **Accessibility**: All images MUST have descriptive alt text
- **Performance**: Images MUST be optimized for web delivery

### Hero Section Standards
- **Background Image**: Hero section MUST use hero.png as background image
- **Image Overlay**: Background image MUST have gradient overlay for text readability
  - Overlay: linear-gradient(rgba(254, 247, 240, 0.8), rgba(254, 243, 226, 0.8))
- **Background Properties**: 
  - background-size: cover (scale to cover full screen)
  - background-position: center (center the image)
  - background-repeat: no-repeat (prevent tiling)
  - background-attachment: fixed (parallax effect on desktop)
- **Mobile Optimization**: background-attachment MUST be scroll on mobile devices
- **Content Layering**: Hero content MUST have z-index: 2 for proper layering
- **Performance**: Hero image MUST be optimized for web delivery

### Modal and Form Standards
- **Enrollment Modal**: MUST be triggered by "Enroll Now" and "Apply Now" buttons
- **Modal Styling**: MUST use consistent design with backdrop blur and slide-in animation
- **Form Validation**: Client-side validation MUST be implemented for all form fields
- **Server Integration**: Forms MUST submit to appropriate API endpoints
- **User Feedback**: Success/error notifications MUST be displayed for all form submissions
- **Accessibility**: Modals MUST support keyboard navigation (ESC to close)
- **Responsive Design**: Modals MUST be fully responsive across all device sizes
- **Form Fields**: Enrollment form MUST collect comprehensive student information
  - Required: Name, email, phone, course selection, terms acceptance
  - Optional: Experience level, career goals, referral source, newsletter subscription

## Technical Standards

### Development Stack
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Node.js with Express.js framework
- **Email Service**: Nodemailer for form submissions
- **File Handling**: Multer for file uploads (if needed)
- **Environment**: Environment variables for configuration
- **Logging**: File-based logging for form submissions

### File Organization
- Root directory contains main HTML files and server files
- `/css/` directory for stylesheets
- `/js/` directory for JavaScript files
- `/images/` directory for all image assets
- `/courses/` directory for course-specific pages
- `/logs/` directory for form submission logs
- `server.js` - Main server application
- `package.json` - Dependencies and scripts
- `.env` - Environment variables (not in version control)

### Server-Side Functionality
- **Contact Form Processing**: POST `/api/contact` endpoint for contact form submissions
- **Enrollment Form Processing**: POST `/api/enrollment` endpoint for enrollment applications
- **Email Notifications**: Automatic email notifications for form submissions
- **Form Validation**: Server-side validation for all form inputs
- **Data Logging**: File-based logging for all form submissions
- **Error Handling**: Comprehensive error handling and user feedback
- **Security**: Input validation, email format validation, and XSS protection

### Browser Support
- Modern browsers (Chrome, Firefox, Safari, Edge) - last 2 versions
- Progressive enhancement for older browsers
- Graceful degradation for unsupported features

## Governance

### Amendment Procedure
1. Proposed changes must be documented with rationale
2. Changes affecting core principles require unanimous approval
3. Technical standards may be updated with majority consensus
4. All amendments must be versioned and dated

### Version Control
- Use semantic versioning (MAJOR.MINOR.PATCH)
- MAJOR: Breaking changes to principles or architecture
- MINOR: New features or significant content additions
- PATCH: Bug fixes, content updates, minor improvements

### Compliance Review
- Monthly review of website performance and accessibility
- Quarterly content accuracy audit
- Annual review of technical standards and browser support

### Maintenance Responsibilities
- Content updates: Academy staff
- Technical maintenance: Development team
- Performance monitoring: Automated tools with manual review
- Security updates: Immediate application of critical patches

## Implementation Guidelines

### Content Management
- Course information should be easily updatable
- Contact information must be centralized for easy maintenance
- News and announcements should have a clear update process

### Quality Assurance
- All pages must be tested across target browsers
- Accessibility testing using automated and manual methods
- Performance testing on various network conditions
- Content review for accuracy and clarity

### Deployment
- Static site deployment to reliable hosting service
- SSL certificate required for all pages
- Regular backups of website content and configuration
- Monitoring for uptime and performance issues

---

*This constitution serves as the foundational document for Dream Code Academy's website development and maintenance. All team members and contributors must adhere to these principles and standards.*