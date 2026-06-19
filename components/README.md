# Footer Component Usage

## Overview
The Footer component is a comprehensive, professional footer designed for the digital certificate platform. It includes multiple sections for platform links, services, contact information, and security badges.

## Features
- **Responsive Design**: Works on all screen sizes
- **Dark Theme**: Matches modern web standards
- **Security Badges**: Displays SSL, ISO 27001, Blockchain verification, and GDPR compliance
- **Social Media Links**: Includes LinkedIn, Twitter, GitHub, and email
- **Contact Information**: Address, phone, email, and business hours
- **Navigation Links**: Platform features and services

## Installation
The component uses Heroicons, which has been installed with the package.

## Basic Usage

### Import the Component
```tsx
import Footer from '../components/Footer';
```

### Use in Your Page
```tsx
export default function YourPage() {
  return (
    <div>
      {/* Your page content */}
      
      {/* Footer */}
      <Footer />
    </div>
  );
}
```

## Structure
The footer is organized into 5 main sections:

1. **Brand Section** (2 columns wide)
   - Logo and brand name
   - Description
   - Social media links

2. **Platform Section**
   - Dashboard link
   - Certificate Manager
   - Verification
   - Analytics
   - Bulk Operations

3. **Services Section**
   - Digital Certification
   - Blockchain Verification
   - Certificate Templates
   - API Integration
   - Security Audit
   - Support & Training

4. **Contact Section**
   - Address
   - Phone number
   - Email
   - Business hours

## Customization

### Update Contact Information
Edit the contact details in the Contact Section:
```tsx
// Update address
<div className="text-gray-300 text-sm leading-relaxed">
  Your Department Name<br />
  Your Campus Address<br />
  City, State PIN
</div>

// Update phone
<a href="tel:+919876543210" className="...">
  +91 98765 43210
</a>

// Update email
<a href="mailto:your-email@domain.edu" className="...">
  your-email@domain.edu
</a>
```

### Update Brand Information
```tsx
// Update brand name and description
<h3 className="text-xl font-bold">Your Platform Name</h3>
<p className="text-sm text-gray-300">Your Tagline</p>

// Update description
<p className="text-gray-300 leading-relaxed max-w-md">
  Your platform description here...
</p>
```

### Update Links
Replace the href attributes with your actual routes:
```tsx
<Link href="/your-route" className="...">
  Your Link Text
</Link>
```

### Change Colors
The footer uses a dark theme with teal/green accents. To change colors:
- Background: `bg-gradient-to-br from-slate-800 via-slate-900 to-gray-900`
- Accent color: `text-teal-400`, `hover:bg-teal-600`
- Text: `text-white`, `text-gray-300`

## Security Badges
The footer includes several security/compliance badges:
- SSL Secured
- ISO 27001 Certified
- Blockchain Verified
- GDPR Compliant

Update these based on your actual certifications and compliance status.

## Responsive Behavior
- **Desktop**: 5-column layout
- **Tablet**: Stacked layout with proper spacing
- **Mobile**: Single column, centered content

## Dependencies
- React
- Next.js
- Tailwind CSS
- Heroicons React

## Already Integrated
The footer has been added to:
- ✅ Dashboard (`pages/dashboard.tsx`)
- ✅ Home page (`pages/index.tsx`)
- ✅ Certificates page (`pages/certificates.tsx`)

## To Add to Other Pages
1. Import the component
2. Add `<Footer />` before the closing `</div>` of your page
3. Ensure proper spacing by adding margin or padding if needed

## Example Integration
```tsx
import Footer from '../components/Footer';

export default function SomePage() {
  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav>...</nav>
      
      {/* Page Content */}
      <main>...</main>
      
      {/* Footer */}
      <Footer />
    </div>
  );
}
```