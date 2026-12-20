import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function _UseCx(styles: Record<string, string>) {
  return (...classes: (string | undefined | null | false)[]) =>
    classes
      .filter(Boolean)
      .map((c) => (c && styles[c] ? styles[c] : c))
      .join(' ');
}
