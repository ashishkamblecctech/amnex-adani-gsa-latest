import { Pipe, PipeTransform, SecurityContext } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

import { Renderer2, RendererFactory2 } from '@angular/core';

@Pipe({
  name: 'filterHeader',
  standalone: true,
})
export class FilterHeaderPipe implements PipeTransform {
  private renderer: Renderer2;

  constructor(
    private sanitizer: DomSanitizer,
    private rendererFactory: RendererFactory2
  ) {
    this.renderer = this.rendererFactory.createRenderer(null, null);
  }

  transform(value: string): any {
    // Create a temporary element using Renderer2
    const tempElement = this.renderer.createElement('div');
    this.renderer.setProperty(tempElement, 'innerHTML', value);

    // Query for all header tags (h1, h2, h3, etc.)
    const headers = tempElement.querySelectorAll('h1, h2, h3, h4, h5, h6');

    // Create a new HTML string containing only the header tags
    let headerHtml = '';
    headers.forEach((header: HTMLElement) => {
      headerHtml += header.outerHTML;
    });

    // Sanitize the HTML content and return as SafeHtml
    return this.sanitizer.sanitize(SecurityContext.HTML, headerHtml);
  }

  splitHtmlByClosingTags(html: string): string[] {
    const closingTagRegex = /(<\/[^>]+>)/g;
    const segments = html.split(closingTagRegex);

    const htmlSegments: string[] = [];
    for (let i = 0; i < segments.length; i++) {
      const segment = segments[i].trim();
      if (segment !== '') {
        const isClosingTag = segment.startsWith('</');
        if (isClosingTag && htmlSegments.length > 0) {
          htmlSegments[htmlSegments.length - 1] += segment;
        } else {
          htmlSegments.push(segment);
        }
      }
    }
    return htmlSegments;
  }

  ExtractContent(htmlContent: string): string {
    const htmlTagRegex = /<\/?[^>]+(>|$)/g;
    return htmlContent ? htmlContent.replace(htmlTagRegex, '') : '';
  }

  ExtractId(htmlString: string): string {
    if (!htmlString) {
      return '';
    }
    const idRegex = /id=["']([^"']*)["']/i;
    const match = htmlString.match(idRegex);
    return match && match[1] ? match[1] : '';
  }

  AssignIdtoHeader(htmlContent: string): string {
    const tempElement = this.renderer.createElement('div');
    this.renderer.setProperty(tempElement, 'innerHTML', htmlContent);

    const headerElements = tempElement.querySelectorAll('h1, h2, h3, h4, h5, h6');
    headerElements.forEach((header: HTMLElement) => {
      const headerText = header.innerText.trim();
      const headerId = headerText.replace(/\s+/g, '-');
      this.renderer.setAttribute(header, 'id', headerId);
    });

    return tempElement.innerHTML;
  }

  substringMutation(
    originalString: string,
    substringToReplace: string,
    replacement: string
  ): string {
    if (!originalString || !substringToReplace || !replacement) {
      return originalString;
    }
    return originalString.replace(substringToReplace, replacement);
  }
}
