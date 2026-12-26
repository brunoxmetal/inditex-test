import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HtmlDescription } from '@/features/podcasts/components/HtmlDescription/HtmlDescription';

describe('HtmlDescription', () => {
  it('renders sanitized HTML and removes scripts and event handlers', () => {
    const { container } = render(
      <HtmlDescription html='<p>Safe <strong>content</strong> <a href="https://example.com">link</a></p><script>alert(1)</script><img src="x" onerror="alert(1)">' />,
    );

    expect(screen.getByText('content').tagName).toBe('STRONG');
    expect(screen.getByRole('link', { name: 'link' })).toHaveAttribute(
      'href',
      'https://example.com',
    );
    expect(container.querySelector('script')).not.toBeInTheDocument();
    expect(container.querySelector('[onerror]')).not.toBeInTheDocument();
  });

  it('renders nothing when the description is empty', () => {
    const { container } = render(<HtmlDescription html="" />);

    expect(container).toBeEmptyDOMElement();
  });
});
