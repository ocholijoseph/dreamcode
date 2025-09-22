# Dream Code Academy Server Setup

## Overview
The Dream Code Academy website has been converted from a static site to a server-side application with functional contact and enrollment forms.

## Features
- **Contact Form**: Functional contact form with server-side processing
- **Enrollment Modal**: Interactive enrollment form with comprehensive data collection
- **Email Notifications**: Automatic email notifications for form submissions
- **Form Validation**: Client-side and server-side validation
- **Responsive Design**: Mobile-friendly modal and forms

## Installation

### Prerequisites
- Node.js (version 16 or higher)
- npm (version 8 or higher)

### Setup Steps

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Configuration**
   Create a `.env` file in the root directory with the following variables:
   ```
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-app-password
   ADMIN_EMAIL=admin@dreamcodeacademy.com
   PORT=3000
   NODE_ENV=development
   ```

3. **Email Setup**
   - For Gmail: Use App Passwords (not your regular password)
   - Enable 2-factor authentication
   - Generate an App Password in your Google Account settings

4. **Create Logs Directory**
   ```bash
   mkdir logs
   ```

## Running the Server

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will start on `http://localhost:3000` (or the port specified in your .env file).

## API Endpoints

### Contact Form
- **POST** `/api/contact`
- **Body**: `name`, `email`, `course`, `message`
- **Response**: JSON with success/error status

### Enrollment Form
- **POST** `/api/enrollment`
- **Body**: `name`, `email`, `phone`, `course`, `experience`, `goals`, `source`, `terms`, `newsletter`
- **Response**: JSON with success/error status

## File Structure
```
dreamcode/
├── server.js              # Main server file
├── package.json           # Dependencies and scripts
├── index.html             # Main page
├── css/                   # Stylesheets
├── js/                    # JavaScript files
├── images/                # Image assets
├── courses/               # Course pages
├── logs/                  # Form submission logs
└── .env                   # Environment variables (create this)
```

## Features

### Contact Form
- Client-side validation
- Server-side validation
- Email notifications
- Form logging
- Error handling

### Enrollment Modal
- Comprehensive form fields
- Course selection with pricing
- Experience level assessment
- Career goals collection
- Terms and conditions acceptance
- Newsletter subscription option
- Responsive design
- Keyboard navigation (ESC to close)

### Security Features
- Input validation
- Email format validation
- Phone number validation
- Required field validation
- XSS protection through proper escaping

## Deployment

### Environment Variables for Production
```
EMAIL_USER=production-email@domain.com
EMAIL_PASS=production-app-password
ADMIN_EMAIL=admin@dreamcodeacademy.com
PORT=3000
NODE_ENV=production
```

### Recommended Hosting Platforms
- **Heroku**: Easy deployment with environment variables
- **DigitalOcean**: VPS with full control
- **AWS**: EC2 or Elastic Beanstalk
- **Vercel**: Serverless functions
- **Netlify**: Serverless functions

## Monitoring and Logs

### Form Submissions
All form submissions are logged to:
- `logs/contact.log` - Contact form submissions
- `logs/enrollment.log` - Enrollment form submissions

### Email Notifications
Automatic email notifications are sent to the admin email for:
- New contact form submissions
- New enrollment applications

## Troubleshooting

### Common Issues

1. **Email not sending**
   - Check email credentials in .env file
   - Verify App Password for Gmail
   - Check firewall/network restrictions

2. **Forms not submitting**
   - Check browser console for JavaScript errors
   - Verify server is running
   - Check API endpoint URLs

3. **Modal not opening**
   - Check JavaScript console for errors
   - Verify button selectors in JavaScript
   - Check CSS for modal display properties

### Debug Mode
Set `NODE_ENV=development` in your .env file for detailed error messages.

## Future Enhancements

### Planned Features
- Database integration for form storage
- Admin dashboard for managing submissions
- Email templates customization
- File upload support
- Payment integration
- User authentication
- Course management system

### Security Improvements
- Rate limiting
- CSRF protection
- Input sanitization
- SQL injection prevention
- HTTPS enforcement
