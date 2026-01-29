import { Injectable, Logger } from '@nestjs/common';
import * as handlebars from 'handlebars';
import * as fs from 'fs/promises';
import * as path from 'path';

export interface EmailTemplate {
  subject: string;
  html: string;
  text?: string;
}

@Injectable()
export class TemplateService {
  private readonly logger = new Logger(TemplateService.name);
  private readonly templatesPath = path.join(process.cwd(), 'src/modules/email/templates');
  private templateCache = new Map<string, handlebars.TemplateDelegate>();

  async getTemplate(templateName: string, data: Record<string, any>): Promise<EmailTemplate> {
    try {
      // Load template if not cached
      if (!this.templateCache.has(templateName)) {
        await this.loadTemplate(templateName);
      }

      const template = this.templateCache.get(templateName);
      if (!template) {
        throw new Error(`Template ${templateName} not found`);
      }

      // Render template with data
      const rendered = template(data);
      const parsedTemplate = this.parseTemplate(rendered);

      return parsedTemplate;
    } catch (error: any) {
      this.logger.error(`Failed to get template ${templateName}:`, error);
      throw new Error(`Template processing failed: ${error.message}`);
    }
  }

  private async loadTemplate(templateName: string): Promise<void> {
    try {
      const templatePath = path.join(this.templatesPath, `${templateName}.hbs`);
      const templateContent = await fs.readFile(templatePath, 'utf-8');
      
      // Register helpers
      this.registerHelpers();
      
      const compiledTemplate = handlebars.compile(templateContent);
      this.templateCache.set(templateName, compiledTemplate);
      
      this.logger.log(`Template ${templateName} loaded and cached`);
    } catch (error: any) {
      this.logger.error(`Failed to load template ${templateName}:`, error);
      throw new Error(`Template loading failed: ${error.message}`);
    }
  }

  private parseTemplate(rendered: string): EmailTemplate {
    // Extract subject from template (first line starting with Subject:)
    const lines = rendered.split('\n');
    let subject = 'No Subject';
    let htmlContent = rendered;

    const subjectLine = lines.find(line => line.startsWith('Subject:'));
    if (subjectLine) {
      subject = subjectLine.replace('Subject:', '').trim();
      htmlContent = lines.filter(line => !line.startsWith('Subject:')).join('\n');
    }

    // Generate text version from HTML
    const text = this.htmlToText(htmlContent);

    return {
      subject,
      html: htmlContent,
      text,
    };
  }

  private htmlToText(html: string): string {
    // Simple HTML to text conversion
    return html
      .replace(/<[^>]*>/g, '') // Remove HTML tags
      .replace(/&nbsp;/g, ' ') // Replace &nbsp; with space
      .replace(/&amp;/g, '&') // Replace &amp; with &
      .replace(/&lt;/g, '<') // Replace &lt; with <
      .replace(/&gt;/g, '>') // Replace &gt; with >
      .replace(/\s+/g, ' ') // Replace multiple spaces with single space
      .trim();
  }

  private registerHelpers(): void {
    // Date formatting helper
    handlebars.registerHelper('formatDate', (date: Date, format: string = 'YYYY-MM-DD') => {
      if (!date) return '';
      
      const d = new Date(date);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      
      switch (format) {
        case 'YYYY-MM-DD':
          return `${year}-${month}-${day}`;
        case 'DD/MM/YYYY':
          return `${day}/${month}/${year}`;
        case 'MM/DD/YYYY':
          return `${month}/${day}/${year}`;
        default:
          return d.toLocaleDateString();
      }
    });

    // Currency formatting helper
    handlebars.registerHelper('formatCurrency', (amount: number, currency: string = 'USD') => {
      if (typeof amount !== 'number') return '';
      
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency,
      }).format(amount);
    });

    // Conditional helper
    handlebars.registerHelper('ifEquals', (arg1: any, arg2: any, options: any) => {
      return (arg1 == arg2) ? options.fn(this) : options.inverse(this);
    });

    // Loop with index helper
    handlebars.registerHelper('eachWithIndex', function(array: any[], options: any) {
      let result = '';
      for (let i = 0; i < array.length; i++) {
        result += options.fn({ ...array[i], index: i });
      }
      return result;
    });

    // Capitalize helper
    handlebars.registerHelper('capitalize', (str: string) => {
      if (typeof str !== 'string') return '';
      return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
    });

    // Truncate helper
    handlebars.registerHelper('truncate', (str: string, length: number = 100) => {
      if (typeof str !== 'string') return '';
      return str.length > length ? str.substring(0, length) + '...' : str;
    });
  }

  async createTemplate(templateName: string, content: string): Promise<void> {
    try {
      const templatePath = path.join(this.templatesPath, `${templateName}.hbs`);
      
      // Ensure templates directory exists
      await fs.mkdir(this.templatesPath, { recursive: true });
      
      // Write template file
      await fs.writeFile(templatePath, content, 'utf-8');
      
      // Clear cache for this template
      this.templateCache.delete(templateName);
      
      this.logger.log(`Template ${templateName} created successfully`);
    } catch (error: any) {
      this.logger.error(`Failed to create template ${templateName}:`, error);
      throw new Error(`Template creation failed: ${error.message}`);
    }
  }

  async listTemplates(): Promise<string[]> {
    try {
      const files = await fs.readdir(this.templatesPath);
      return files
        .filter(file => file.endsWith('.hbs'))
        .map(file => path.basename(file, '.hbs'));
    } catch (error: any) {
      this.logger.error('Failed to list templates:', error);
      return [];
    }
  }

  clearCache(): void {
    this.templateCache.clear();
    this.logger.log('Template cache cleared');
  }
}