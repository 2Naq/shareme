'use client';

import React from 'react';
import { Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function ShareLinkButton({
  onShare,
  className,
  label = 'Chia sẻ link',
}: {
  onShare: () => void;
  className?: string;
  label?: string;
}) {
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={onShare}
      className={className ?? 'gap-1.5'}
      title="Sao chép link chứa toàn bộ thông số hiện tại"
    >
      <Share2 className="size-4" />
      {label}
    </Button>
  );
}
