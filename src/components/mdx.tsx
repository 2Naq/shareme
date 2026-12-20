import React from "react";
import defaultMdxComponents from "fumadocs-ui/mdx";
import { Callout } from "fumadocs-ui/components/callout";
import { Tab as FumaTab, Tabs as FumaTabs } from "fumadocs-ui/components/tabs";
import type { MDXComponents } from "mdx/types";
import { Mermaid } from "@/components/mdx/Mermaid";
import { DocImage } from "@/components/mdx/DocImage";
import { DownloadBox } from "@/components/mdx/DownloadBox";
import { PulseSimulation } from "@/components/mdx/PulseSimulation";
import {
  MathRendererBlock,
  MathRendererInline,
} from "@/components/mdx/MathRenderer";
import { withBasePath } from "@/lib/base-path";

function Highlight({
  children,
  color = "#2563eb",
}: {
  children: React.ReactNode;
  color?: string;
}) {
  return (
    <span
      style={{ backgroundColor: color }}
      className="rounded-sm px-1.5 py-0.5 font-medium text-white"
    >
      {children}
    </span>
  );
}

/**
 * Universal `<Tabs>` & `<TabItem>` wrapper supporting BOTH:
 * 1. Docusaurus style: `<Tabs><TabItem value="ladder" label="Ladder">...</TabItem></Tabs>`
 * 2. Fumadocs style: `<Tabs items={['Ladder', 'ST']}><Tab value="Ladder">...</Tab></Tabs>`
 */
function TabItem({
  children,
  value,
  label,
}: {
  children: React.ReactNode;
  value?: string;
  label?: string;
}) {
  return <FumaTab value={label || value || "Tab"}>{children}</FumaTab>;
}

function CompatTabs({
  items,
  children,
  defaultValue,
  ...rest
}: {
  items?: string[];
  children: React.ReactNode;
  defaultValue?: string;
  [key: string]: any;
}) {
  if (Array.isArray(items) && items.length > 0) {
    return (
      <FumaTabs items={items} {...rest}>
        {children}
      </FumaTabs>
    );
  }

  // Extract `items` dynamically from `<TabItem label="..." value="...">` children
  const childArray = React.Children.toArray(children);
  const derivedItems: string[] = [];
  let defaultIndex = 0;

  const normalizedChildren = childArray.map((child, idx) => {
    if (!React.isValidElement(child)) return child;
    const props = (child.props || {}) as Record<string, any>;
    const tabLabel = String(props.label || props.value || `Tab ${idx + 1}`);
    derivedItems.push(tabLabel);
    if (
      defaultValue &&
      (props.value === defaultValue || props.label === defaultValue)
    ) {
      defaultIndex = derivedItems.length - 1;
    }
    return (
      <FumaTab key={tabLabel} value={tabLabel}>
        {props.children}
      </FumaTab>
    );
  });

  if (derivedItems.length === 0) {
    return <div {...rest}>{children}</div>;
  }

  return (
    <FumaTabs items={derivedItems} defaultIndex={defaultIndex} {...rest}>
      {normalizedChildren}
    </FumaTabs>
  );
}

function BasePathImg(props: React.ImgHTMLAttributes<HTMLImageElement>) {
  const src =
    typeof props.src === "string" ? withBasePath(props.src) : undefined;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...props}
      src={src}
      alt={props.alt || ""}
      loading={props.loading || "lazy"}
      className={`rounded-lg border border-border/50 ${props.className || ""}`}
    />
  );
}

export function getMDXComponents(components?: MDXComponents): MDXComponents {
  return {
    ...defaultMdxComponents,
    img: BasePathImg as any,
    Callout,
    Tabs: CompatTabs as any,
    Tab: FumaTab,
    TabItem: TabItem as any,
    Mermaid,
    DocImage,
    DownloadBox,
    PulseSimulation,
    MathRenderer: MathRendererBlock,
    MathRendererInline,
    Highlight,
    ...components,
  };
}
