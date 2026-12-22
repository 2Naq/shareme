import React from "react";
import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";
import { myData } from "@/constants/my-data";
import { withBasePath } from "@/lib/base-path";
// import { UserNavMenu } from "@/components/account/UserNavMenu";

/** Logo gốc của Automation Notes (`/favicon.svg`) — giữ nguyên như bản Docusaurus cũ. */
export function BrandLogo({ className = "size-8" }: { className?: string }) {
  return (
    <img
      src={withBasePath("/favicon.svg")}
      alt={myData.brand_name}
      className={`${className} rounded-md`}
    />
  );
}

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: (
        <span
          className="inline-flex items-center gap-2 font-bold tracking-tight"
        >
          <BrandLogo />
          <span>{myData.brand_name}</span>
        </span>
      ),
      url: "/",
    },
    githubUrl: myData.repo_url,
    links: [
      // { text: 'PLC', url: '/plc/intro', active: 'nested-url' },
      // { text: 'Inverter', url: '/inverter/intro', active: 'nested-url' },
      // { text: 'Other', url: '/other/intro', active: 'nested-url' },
      { text: "Docs", url: "/docs", active: "nested-url" },
      { text: "Blog", url: "/blog", active: "nested-url" },
      { text: "Tool", url: "/tools", active: "nested-url" },
      { text: "About Me", url: "/about", active: "url" },
      // {
      //   type: "custom",
      //   secondary: true,
      //   children: <UserNavMenu />,
      // },
    ],
  };
}
