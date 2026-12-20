import { defineConfig } from 'fumadocs-mdx/config';
import {
  remarkDirectiveAdmonition,
  remarkMdxMermaid,
} from 'fumadocs-core/mdx-plugins';
import remarkDirective from 'remark-directive';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

/**
 * Normalizes Docusaurus admonition directive names to lowercase so `remarkDirectiveAdmonition`
 * handles case-insensitive directives (`:::TIP`, `:::Warning`, `:::CAUTION`, etc.).
 */
function remarkNormalizeDocusaurusDirectives() {
  return (tree: any) => {
    function visit(node: any) {
      if (node && typeof node === 'object') {
        if (node.type === 'containerDirective' && typeof node.name === 'string') {
          node.name = node.name.toLowerCase();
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
      [
        remarkDirectiveAdmonition,
        {
          types: {
            note: 'info',
            info: 'info',
            important: 'info',
            tip: 'idea',
            idea: 'idea',
            warn: 'warning',
            warning: 'warning',
            caution: 'warning',
            danger: 'error',
            error: 'error',
            success: 'success',
          },
        },
      ],
      remarkMdxMermaid,
      ...v,
    ],
    rehypePlugins: (v) => [[rehypeKatex, { strict: false }], ...v],
  },
});
