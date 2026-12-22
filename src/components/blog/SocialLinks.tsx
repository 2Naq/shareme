import React from "react";
import {
  EmailIcon,
  GitHubIcon,
  InstagramIcon,
  LinkedinIcon,
  WebsiteIcon,
  XIcon,
  YoutubeIcon,
  ZaloIcon,
} from "@/components/blog/SocialIcons";
import { cn } from "@/lib/utils";

type IconComponent = React.ComponentType<React.SVGProps<SVGSVGElement>>;

const SOCIAL_PLATFORMS: Record<
  string,
  { label: string; icon: IconComponent | null }
> = {
  github: { label: "GitHub", icon: GitHubIcon },
  x: { label: "X", icon: XIcon },
  twitter: { label: "Twitter", icon: XIcon },
  linkedin: { label: "LinkedIn", icon: LinkedinIcon },
  instagram: { label: "Instagram", icon: InstagramIcon },
  youtube: { label: "YouTube", icon: YoutubeIcon },
  email: { label: "Email", icon: EmailIcon },
  newsletter: { label: "Website", icon: WebsiteIcon },
  zalo: { label: "Zalo", icon: ZaloIcon },
};

function getSocialConfig(platform: string) {
  return (
    SOCIAL_PLATFORMS[platform.toLowerCase()] || { label: platform, icon: null }
  );
}

function getSocialUrl(platform: string, value: string) {
  if (!value) return "";
  if (
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("mailto:")
  ) {
    return value;
  }
  switch (platform.toLowerCase()) {
    case "github":
      return `https://github.com/${value}`;
    case "linkedin":
      return `https://linkedin.com/in/${value}`;
    case "x":
    case "twitter":
      return `https://x.com/${value}`;
    case "zalo":
      return `https://zalo.me/${value}`;
    case "youtube":
      return `https://youtube.com/@${value}`;
    case "instagram":
      return `https://instagram.com/${value}`;
    case "email":
      return `mailto:${value}`;
    default:
      return `https://${value}`;
  }
}

export function SocialLinks({
  socials,
  className,
  isShowLabel = true,
}: {
  socials?: Record<string, string>;
  className?: string;
  isShowLabel?: boolean;
}) {
  if (!socials) return null;
  const entries = Object.entries(socials).filter(([, val]) => Boolean(val));
  if (entries.length === 0) return null;

  return (
    <div className={cn("flex flex-wrap justify-center gap-1.5", className)}>
      {entries.map(([platform, value]) => {
        const { label, icon: IconComp } = getSocialConfig(platform);
        const href = getSocialUrl(platform, value);
        return (
          <a
            key={platform}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            title={label}
            className="inline-flex items-center gap-1.5 rounded-full border
              border-border bg-background px-2.5 py-0.5 text-xs font-medium
              text-foreground no-underline transition-colors
              hover:border-primary/40 hover:bg-muted"
          >
            {IconComp ? (
              <IconComp className="size-3.5 shrink-0" />
            ) : (
              <span className="text-[11px] leading-none">🔗</span>
            )}
            {isShowLabel ?? <span>{label}</span>}
          </a>
        );
      })}
    </div>
  );
}
