'use client';

import { useEffect, useId, useState } from 'react';

type Theme = 'default' | 'dark';

export function Mermaid({ chart }: { chart: string }) {
  const id = useId();
  const [theme, setTheme] = useState<Theme>('default');
  const [svg, setSvg] = useState('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const updateTheme = () => {
      setTheme(document.documentElement.classList.contains('dark') ? 'dark' : 'default');
    };
    const observer = new MutationObserver(updateTheme);

    observer.observe(document.documentElement, {
      attributeFilter: ['class'],
    });
    updateTheme();

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function renderDiagram() {
      const { default: mermaid } = await import('mermaid');
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: 'strict',
        fontFamily: 'inherit',
        themeCSS: 'margin: 1.5rem auto 0;',
        theme,
      });

      const result = await mermaid.render(id, chart.replaceAll('\\n', '\n'));
      if (!cancelled) {
        setSvg(result.svg);
        setFailed(false);
      }
    }

    void renderDiagram().catch((error: unknown) => {
      if (!cancelled) {
        console.error('Failed to render Mermaid diagram', error);
        setFailed(true);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [chart, id, theme]);

  if (failed) {
    return (
      <details className="my-6 rounded-lg border border-fd-border p-4">
        <summary className="cursor-pointer font-medium">Diagram could not be rendered</summary>
        <pre className="mt-3 overflow-x-auto text-sm">{chart}</pre>
      </details>
    );
  }

  return svg ? (
    <div
      className="mermaid-diagram my-6 overflow-x-auto"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  ) : (
    <div aria-label="Loading diagram" className="my-6 h-8" role="status" />
  );
}
