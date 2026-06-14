import { describe, it, expect } from 'vitest';
import { MarkdownTransformer } from './markdown.js';

describe('MarkdownTransformer', () => {
  const transformer = new MarkdownTransformer();

  it('should convert basic HTML to Markdown', () => {
    const html = '<h1>Hello</h1><p>World</p>';
    const markdown = transformer.transform(html);
    expect(markdown).toContain('# Hello');
    expect(markdown).toContain('World');
  });

  it('should remove scripts and styles', () => {
    const html = '<div>Content<script>alert(1)</script><style>.css{}</style></div>';
    const markdown = transformer.transform(html);
    expect(markdown).toContain('Content');
    expect(markdown).not.toContain('alert(1)');
    expect(markdown).not.toContain('.css{}');
  });

  it('should remove navigation and footer', () => {
    const html = '<nav>Menu</nav><main>Main Content</main><footer>Footer</footer>';
    const markdown = transformer.transform(html);
    expect(markdown).toContain('Main Content');
    expect(markdown).not.toContain('Menu');
    expect(markdown).not.toContain('Footer');
  });

  it('should clean up empty elements', () => {
    const html = '<div>Content<a></a><div></div></div>';
    const markdown = transformer.transform(html);
    // Turndown usually handles empty elements well, but we explicitly remove them in transformer
    expect(markdown.trim()).toBe('Content');
  });
});
