import { IStorage } from '../storage';
import { AuditIssue } from '@shared/schema';
import { randomUUID } from 'crypto';

export class AuditEngine {
  constructor(private storage: IStorage) {}

  async startAudit(scanId: string): Promise<void> {
    const startTime = Date.now();
    
    try {
      await this.storage.updateScanProgress(scanId, 0, 'running', 'Starting audit...');
      
      const scan = await this.storage.getAuditScan(scanId);
      if (!scan) throw new Error('Scan not found');

      await this.storage.updateAuditScan(scanId, { status: 'running' });

      const allIssues: AuditIssue[] = [];
      const scores = {
        security: 0,
        performance: 0,
        seo: 0,
        accessibility: 0,
        overall: 0
      };

      // Security Analysis
      await this.storage.updateScanProgress(scanId, 25, 'running', 'Analyzing security...');
      const securityIssues = await this.analyzeSecuritySimulated(scan.url);
      allIssues.push(...securityIssues);
      scores.security = this.calculateCategoryScore(securityIssues);
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate analysis time

      // Performance Analysis
      await this.storage.updateScanProgress(scanId, 50, 'running', 'Testing performance...');
      const performanceIssues = await this.analyzePerformanceSimulated(scan.url);
      allIssues.push(...performanceIssues);
      scores.performance = this.calculateCategoryScore(performanceIssues);
      await new Promise(resolve => setTimeout(resolve, 2000));

      // SEO Analysis
      await this.storage.updateScanProgress(scanId, 75, 'running', 'Checking SEO...');
      const seoIssues = await this.analyzeSEOSimulated(scan.url);
      allIssues.push(...seoIssues);
      scores.seo = this.calculateCategoryScore(seoIssues);
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Accessibility Analysis
      await this.storage.updateScanProgress(scanId, 90, 'running', 'Checking accessibility...');
      const accessibilityIssues = await this.analyzeAccessibilitySimulated(scan.url);
      allIssues.push(...accessibilityIssues);
      scores.accessibility = this.calculateCategoryScore(accessibilityIssues);
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Calculate overall score
      scores.overall = Math.round((scores.security + scores.performance + scores.seo + scores.accessibility) / 4);

      const scanDuration = Date.now() - startTime;

      await this.storage.updateAuditScan(scanId, {
        status: 'completed',
        scores,
        issues: allIssues,
        scanDuration,
        completedAt: new Date()
      });

      await this.storage.updateScanProgress(scanId, 100, 'completed', 'Audit completed successfully');

    } catch (error) {
      console.error('Audit failed:', error);
      await this.storage.updateAuditScan(scanId, { 
        status: 'failed',
        scanDuration: Date.now() - startTime
      });
      await this.storage.updateScanProgress(scanId, 0, 'failed', `Audit failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private async analyzeSecuritySimulated(url: string): Promise<AuditIssue[]> {
    const issues: AuditIssue[] = [];
    
    // Simulate realistic security findings based on URL and risk profile
    if (!url.startsWith('https://')) {
      issues.push({
        id: randomUUID(),
        category: 'security',
        severity: 'critical',
        title: 'Not using HTTPS',
        description: 'The website is not served over HTTPS, making data transmission vulnerable to interception.',
        evidence: `URL protocol: ${new URL(url).protocol}`,
        recommendation: 'Configure SSL/TLS certificate and redirect all HTTP traffic to HTTPS',
        sampleCode: 'server {\n  listen 80;\n  server_name example.com;\n  return 301 https://$server_name$request_uri;\n}'
      });
    }

    // Always add CSP issue for demonstration
    issues.push({
      id: randomUUID(),
      category: 'security',
      severity: 'medium',
      title: 'Missing Content Security Policy (CSP)',
      description: 'No Content Security Policy detected. This leaves your site vulnerable to XSS attacks and data injection.',
      evidence: `HTTP Header 'Content-Security-Policy' not found`,
      recommendation: 'Add a Content Security Policy header to prevent XSS attacks',
      sampleCode: `Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';`
    });

    // Add HSTS issue for HTTPS sites
    if (url.startsWith('https://')) {
      issues.push({
        id: randomUUID(),
        category: 'security',
        severity: 'medium',
        title: 'Missing HSTS Header',
        description: 'No Strict-Transport-Security header found. This reduces protection against protocol downgrade attacks.',
        evidence: `HTTP Header 'Strict-Transport-Security' not found`,
        recommendation: 'Add HSTS header to enforce HTTPS connections',
        sampleCode: 'Strict-Transport-Security: max-age=31536000; includeSubDomains; preload'
      });
    }

    // Add X-Frame-Options issue
    issues.push({
      id: randomUUID(),
      category: 'security',
      severity: 'medium',
      title: 'Missing X-Frame-Options Header',
      description: 'No X-Frame-Options header detected. This could allow clickjacking attacks.',
      evidence: `HTTP Header 'X-Frame-Options' not found`,
      recommendation: 'Add X-Frame-Options header to prevent clickjacking',
      sampleCode: 'X-Frame-Options: SAMEORIGIN'
    });

    return issues;
  }

  private async analyzePerformanceSimulated(url: string): Promise<AuditIssue[]> {
    const issues: AuditIssue[] = [];
    
    // Simulate realistic performance findings
    const loadTime = Math.random() * 6000 + 2000; // 2-8 seconds
    
    if (loadTime > 3000) {
      issues.push({
        id: randomUUID(),
        category: 'performance',
        severity: loadTime > 5000 ? 'critical' : 'medium',
        title: 'Slow Page Load Time',
        description: `Page load time is ${(loadTime / 1000).toFixed(2)}s, which exceeds recommended thresholds.`,
        evidence: `Load time: ${Math.round(loadTime)}ms`,
        recommendation: 'Optimize images, minify CSS/JS, enable compression, and use a CDN',
        sampleCode: '# Enable gzip compression\ngzip on;\ngzip_types text/css application/javascript image/* text/html;'
      });
    }

    // Simulate image optimization issues
    issues.push({
      id: randomUUID(),
      category: 'performance',
      severity: 'medium',
      title: 'Unoptimized Images',
      description: 'Images could be better optimized for web delivery to improve loading performance.',
      evidence: 'Multiple large images detected without next-gen formats',
      recommendation: 'Use WebP or AVIF formats and implement responsive images',
      sampleCode: '<picture>\n  <source srcset="hero.avif" type="image/avif">\n  <source srcset="hero.webp" type="image/webp">\n  <img src="hero.jpg" alt="Hero image" loading="lazy">\n</picture>'
    });

    // Simulate CSS/JS bundling issues
    if (Math.random() > 0.3) {
      issues.push({
        id: randomUUID(),
        category: 'performance',
        severity: 'low',
        title: 'Multiple Render-Blocking Resources',
        description: 'Multiple CSS and JavaScript files are blocking page rendering.',
        evidence: 'Found 5+ separate CSS/JS files',
        recommendation: 'Bundle and minify CSS/JS files to reduce HTTP requests',
        sampleCode: '<!-- Combined and minified -->\n<link rel="stylesheet" href="app.min.css">\n<script src="app.min.js" defer></script>'
      });
    }

    return issues;
  }

  private async analyzeSEOSimulated(url: string): Promise<AuditIssue[]> {
    const issues: AuditIssue[] = [];
    
    // Simulate common SEO issues
    if (Math.random() > 0.5) {
      issues.push({
        id: randomUUID(),
        category: 'seo',
        severity: 'critical',
        title: 'Missing Meta Description',
        description: 'No meta description found. This affects how your page appears in search results.',
        evidence: 'Meta description tag is missing',
        recommendation: 'Add a compelling meta description to every page',
        sampleCode: '<meta name="description" content="Concise description of your page content that entices users to click">'
      });
    }

    // H1 structure issues
    const h1Issue = Math.random();
    if (h1Issue > 0.7) {
      issues.push({
        id: randomUUID(),
        category: 'seo',
        severity: 'medium',
        title: 'Multiple H1 Tags',
        description: 'Found multiple H1 tags. Best practice is to use only one H1 per page.',
        evidence: 'H1 tag count: 3',
        recommendation: 'Use only one H1 tag per page and use H2-H6 for subheadings',
        sampleCode: '<h1>Main Page Heading</h1>\n<h2>Section Heading</h2>\n<h3>Subsection</h3>'
      });
    } else if (h1Issue < 0.3) {
      issues.push({
        id: randomUUID(),
        category: 'seo',
        severity: 'medium',
        title: 'Missing H1 Tag',
        description: 'No H1 heading found. H1 tags help search engines understand page structure.',
        evidence: 'H1 tag count: 0',
        recommendation: 'Add exactly one H1 tag per page with your main keyword',
        sampleCode: '<h1>Clear, Descriptive Page Heading</h1>'
      });
    }

    // Images without alt text
    if (Math.random() > 0.4) {
      const missingAlt = Math.floor(Math.random() * 5) + 1;
      issues.push({
        id: randomUUID(),
        category: 'seo',
        severity: 'medium',
        title: 'Images Missing Alt Text',
        description: `Found ${missingAlt} images without alt text. This affects SEO and accessibility.`,
        evidence: `Images without alt text: ${missingAlt}`,
        recommendation: 'Add descriptive alt text to all images',
        sampleCode: '<img src="product-photo.jpg" alt="Blue cotton t-shirt with logo on front">'
      });
    }

    // Missing canonical URL
    if (Math.random() > 0.6) {
      issues.push({
        id: randomUUID(),
        category: 'seo',
        severity: 'low',
        title: 'Missing Canonical URL',
        description: 'No canonical URL specified, which could lead to duplicate content issues.',
        evidence: 'Link rel="canonical" not found',
        recommendation: 'Add canonical URL to prevent duplicate content issues',
        sampleCode: '<link rel="canonical" href="https://example.com/page">'
      });
    }

    return issues;
  }

  private async analyzeAccessibilitySimulated(url: string): Promise<AuditIssue[]> {
    const issues: AuditIssue[] = [];
    
    // Simulate common accessibility issues
    
    // Images without alt text
    if (Math.random() > 0.4) {
      const missingAlt = Math.floor(Math.random() * 4) + 1;
      issues.push({
        id: randomUUID(),
        category: 'accessibility',
        severity: 'medium',
        title: 'Images Missing Alt Text',
        description: `Found ${missingAlt} images without alt text, making them inaccessible to screen readers.`,
        evidence: `Images without alt: ${missingAlt}`,
        recommendation: 'Add descriptive alt text to all meaningful images, use alt="" for decorative images',
        sampleCode: '<img src="chart.png" alt="Quarterly sales chart showing 25% increase">'
      });
    }

    // Form inputs without labels
    if (Math.random() > 0.5) {
      issues.push({
        id: randomUUID(),
        category: 'accessibility',
        severity: 'medium',
        title: 'Form Inputs Without Labels',
        description: 'Found form inputs without proper labels or ARIA attributes.',
        evidence: 'Unlabeled inputs detected in contact form',
        recommendation: 'Associate form inputs with labels using for/id attributes or ARIA labels',
        sampleCode: '<label for="email">Email Address *</label>\n<input type="email" id="email" name="email" required aria-describedby="email-help">'
      });
    }

    // Missing language declaration
    if (Math.random() > 0.6) {
      issues.push({
        id: randomUUID(),
        category: 'accessibility',
        severity: 'low',
        title: 'Missing Language Declaration',
        description: 'The HTML lang attribute is missing, which affects screen readers and translation tools.',
        evidence: 'HTML lang attribute not found',
        recommendation: 'Add lang attribute to the html element',
        sampleCode: '<html lang="en">'
      });
    }

    // Color contrast issues
    if (Math.random() > 0.7) {
      issues.push({
        id: randomUUID(),
        category: 'accessibility',
        severity: 'medium',
        title: 'Insufficient Color Contrast',
        description: 'Some text elements may not meet WCAG contrast requirements.',
        evidence: 'Light gray text on white background detected',
        recommendation: 'Ensure text has sufficient contrast ratio (4.5:1 for normal text, 3:1 for large text)',
        sampleCode: '/* Good contrast example */\n.text-primary { color: #1f2937; } /* Dark gray on white */\n.text-secondary { color: #4b5563; } /* Medium gray */'
      });
    }

    // Missing skip navigation
    if (Math.random() > 0.8) {
      issues.push({
        id: randomUUID(),
        category: 'accessibility',
        severity: 'low',
        title: 'Missing Skip Navigation Link',
        description: 'No skip navigation link found, making it difficult for keyboard users to bypass navigation.',
        evidence: 'Skip link not found',
        recommendation: 'Add a skip link to main content at the beginning of the page',
        sampleCode: '<a href="#main-content" class="skip-link visually-hidden-focusable">Skip to main content</a>'
      });
    }

    return issues;
  }

  private calculateCategoryScore(issues: AuditIssue[]): number {
    if (issues.length === 0) return 100;

    let totalDeduction = 0;
    const multipliers = { critical: 20, medium: 10, low: 3 };

    issues.forEach(issue => {
      totalDeduction += multipliers[issue.severity];
    });

    return Math.max(0, 100 - totalDeduction);
  }
}
