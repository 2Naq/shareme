import { defineConfig } from 'fumadocs-mdx/config';
import {
  remarkDirectiveAdmonition,
  remarkMdxMermaid,
} from 'fumadocs-core/mdx-plugins';
import remarkDirective from 'remark-directive';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

/**
 * Normalizes Docusaurus admonition directive names (`caution`, `important`, `danger`, `tip`, `note`, `warning`, `info`)
 * so `remarkDirectiveAdmonition` maps every single one cleanly to Fumadocs `<Callout>`.
 */
function remarkNormalizeDocusaurusDirectives() {
  const TYPE_ALIAS: Record<string, string> = {
    caution: 'warn',
    warning: 'warn',
    danger: 'error',
    important: 'info',
    note: 'info',
    tip: 'idea',
    info: 'info',
  };

  return (tree: any) => {
    function visit(node: any) {
      if (node && typeof node === 'object') {
        if (node.type === 'containerDirective' && typeof node.name === 'string') {
          const lower = node.name.toLowerCase();
          if (TYPE_ALIAS[lower]) {
            node.name = TYPE_ALIAS[lower];
          }
        }
        if (Array.isArray(node.children)) {
          for (const child of node.children) visit(child);
        }
      }
    }
    visit(tree);
  };
}

export default defineConfig({
  mdxOptions: {
    remarkImageOptions: false,
    rehypeCodeOptions: {
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
      fallbackLanguage: 'plaintext',
      langAlias: {
        iecst: 'pascal',
        st: 'pascal',
        ladder: 'plaintext',
        rpl: 'pascal',
      },
    },
    remarkPlugins: (v) => [
      remarkMath,
      remarkDirective,
      remarkNormalizeDocusaurusDirectives,
      remarkDirectiveAdmonition,
      remarkMdxMermaid,
      ...v,
    ],
    rehypePlugins: (v) => [[rehypeKatex, { strict: false }], ...v],
  },
});
