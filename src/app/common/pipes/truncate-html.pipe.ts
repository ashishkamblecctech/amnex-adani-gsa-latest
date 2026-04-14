import { Pipe, PipeTransform, Inject } from '@angular/core';
import { Renderer2, RendererFactory2 } from '@angular/core';

@Pipe({
  name: 'truncateHTML',
  standalone: true
})
export class TruncateHTMLPipe implements PipeTransform {

  private renderer: Renderer2;
  constructor(rendererFactory: RendererFactory2) {
    this.renderer = rendererFactory.createRenderer(null, null);
  }
  transform(value: string, limit: number): string {
    const tempDiv = this.renderer.createElement('div');
    this.renderer.setProperty(tempDiv, 'innerHTML', value);
    const text = tempDiv.textContent || tempDiv.innerText || '';
    return text.length > limit ? text.substring(0, limit) + '...' : text;
  }
}
