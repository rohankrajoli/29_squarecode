# WebAudit Pro

A comprehensive website auditing platform that evaluates websites across security, performance, SEO, and accessibility metrics. Built with React, TypeScript, and Node.js.

## Features

### Core Auditing Capabilities
- **Security Analysis**: TLS/HTTPS verification, security headers (CSP, HSTS, X-Frame-Options), cookie security
- **Performance Testing**: Page load times, image optimization, resource bundling analysis
- **SEO Evaluation**: Meta tags, heading structure, alt text, canonical URLs, indexability
- **Accessibility Checks**: WCAG 2.2 AA compliance, form labels, color contrast, ARIA attributes

### Platform Features
- Real-time scan progress tracking with visual indicators
- Risk-based scoring system with customizable profiles (General, E-commerce, Bank-grade)
- Optional HTTP Basic Authentication support for protected sites
- Detailed results dashboard with actionable recommendations
- Export functionality (JSON format)
- Responsive web interface built with Tailwind CSS

## Architecture

### Frontend
- **Framework**: React with TypeScript
- **UI Components**: shadcn/ui component library
- **Styling**: Tailwind CSS with custom audit-specific utilities
- **State Management**: TanStack Query for server state
- **Routing**: Wouter for lightweight client-side routing

### Backend
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript
- **Database**: In-memory storage with interface for easy migration
- **API**: RESTful endpoints with real-time progress tracking

### Dependencies
- **Frontend**: React, TypeScript, Tailwind CSS, TanStack Query, Lucide React
- **Backend**: Express.js, TypeScript, Playwright (for browser automation)
- **UI Components**: Radix UI primitives, shadcn/ui components

## Installation

### Prerequisites
- Node.js 18+ 
- npm or yarn package manager

### Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd webaudit-pro
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Install Playwright browsers** (for website analysis)
   ```bash
   npx playwright install
   ```

## Running the Application

### Development Mode
Start the development server with hot reload:
```bash
npm run dev
```

The application will be available at `http://localhost:5000`

### Production Build
Build the application for production:
```bash
npm run build
npm start
```

## Usage

### Starting an Audit

1. **Enter Target URL**: Input the website URL you want to audit
2. **Select Risk Profile**:
   - **General**: Balanced scoring for typical websites
   - **E-commerce**: Enhanced focus on performance and checkout security
   - **Bank-grade**: Strictest security requirements with critical scoring
3. **Optional Authentication**: Enable if the target site requires HTTP Basic Auth
4. **Start Scan**: Click "Start Scan" to begin the audit

### Viewing Results

The audit progress is shown in real-time with four main phases:
1. Security Analysis (25%)
2. Performance Testing (50%) 
3. SEO Analysis (75%)
4. Accessibility Check (100%)

Results include:
- Category scores (0-100 scale)
- Detailed issue descriptions
- Evidence of problems found
- Actionable recommendations
- Sample code fixes

### Exporting Reports

Click "Export JSON Data" in the results sidebar to download a complete audit report.

## API Documentation

### Start Audit Scan
```http
POST /api/scans
Content-Type: application/json

{
  "url": "https://example.com",
  "riskProfile": "general",
  "enableAuth": false,
  "authUsername": "optional",
  "authPassword": "optional"
}
```

### Get Scan Progress
```http
GET /api/scans/{scanId}/progress
```

### Get Scan Results
```http
GET /api/scans/{scanId}
```

### Export Scan Results
```http
GET /api/scans/{scanId}/export/json
```

### List Recent Scans
```http
GET /api/scans?limit=10
```

## Project Structure

```
├── client/src/           # React frontend
│   ├── components/       # Reusable UI components
│   ├── pages/           # Page components
│   ├── lib/             # Utilities and API client
│   └── hooks/           # Custom React hooks
├── server/              # Express.js backend
│   ├── services/        # Business logic (audit engine)
│   ├── routes.ts        # API route definitions
│   └── storage.ts       # Data storage interface
├── shared/              # Shared types and schemas
│   └── schema.ts        # Database and API schemas
└── README.md           # This file
```

## Audit Scoring System

Each category is scored from 0-100 based on issues found:

### Risk Profile Multipliers
- **Bank-grade**: Critical (30pts), Medium (15pts), Low (5pts)
- **E-commerce**: Critical (25pts), Medium (12pts), Low (4pts)  
- **General**: Critical (20pts), Medium (10pts), Low (3pts)

### Overall Score
Average of all four category scores (Security, Performance, SEO, Accessibility)

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes and add tests
4. Commit your changes: `git commit -am 'Add feature'`
5. Push to the branch: `git push origin feature-name`
6. Submit a pull request

## License

This project is licensed under the MIT License. See LICENSE file for details.

## Support

For questions, issues, or feature requests, please open an issue on the project repository.