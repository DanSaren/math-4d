import katex from 'katex';
import { Fragment, memo, type ReactNode } from 'react';

const cache = new Map<string, string>();

function typeset(tex: string, displayMode: boolean): string {
  const key = (displayMode ? 'd' : 'i') + tex;
  let html = cache.get(key);
  if (html === undefined) {
    // The input is our own content or a formula rebuilt from a parsed tree, never raw user text.
    // Fractions in a Butcher tableau need more room between the rows than KaTeX gives them.
    const roomy = tex.includes('\\begin{array}') ? `\\def\\arraystretch{1.45}${tex}` : tex;
    html = katex.renderToString(roomy, { displayMode, throwOnError: false });
    cache.set(key, html);
  }
  return html;
}

export const Tex = memo(function Tex({ tex, block = false }: { tex: string; block?: boolean }) {
  return <span className={block ? 'math-block' : undefined} dangerouslySetInnerHTML={{ __html: typeset(tex, block) }} />;
});

const PATTERN = /(\$\$[\s\S]+?\$\$|\$[^$]+\$|\*\*[^*]+\*\*|`[^`]+`)/g;

function piece(text: string): ReactNode {
  if (text.startsWith('$$')) return <Tex tex={text.slice(2, -2)} block />;
  if (text.startsWith('$')) return <Tex tex={text.slice(1, -1)} />;
  if (text.startsWith('**')) return <strong>{rich(text.slice(2, -2))}</strong>;
  if (text.startsWith('`')) return <code>{text.slice(1, -1)}</code>;
  return text;
}

const rich = (text: string): ReactNode => text.split(PATTERN).map((part, i) => <Fragment key={i}>{piece(part)}</Fragment>);

/** Text with $TeX$, $$display TeX$$, **bold** and `code`. */
export const Rich = memo(function Rich({ children }: { children: string }) {
  return <>{rich(children)}</>;
});
