import React from 'react';
import katex from 'katex';

/**
 * Renders a TeX formula with KaTeX at render time (works in server and client
 * components). Inline by default; `block` renders display style on its own line.
 */
export default function TeX({ t, block = false }: { t: string; block?: boolean }) {
  const html = katex.renderToString(t, { throwOnError: false, displayMode: block, strict: false });
  return block
    ? <div dangerouslySetInnerHTML={{ __html: html }} />
    : <span dangerouslySetInnerHTML={{ __html: html }} />;
}
