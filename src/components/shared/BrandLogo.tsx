import Image from 'next/image';
import Link from 'next/link';
import { APP_NAME } from '@/lib/constants';
import { cn } from '@/lib/utils';

interface BrandLogoProps {
  size?: number;
  href?: string;
  onClick?: () => void;
  className?: string;
  priority?: boolean;
}

export function BrandLogo({
  size = 88,
  href,
  onClick,
  className,
  priority = true,
}: BrandLogoProps) {
  const imageNode = (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center dark:rounded-2xl dark:bg-white/95 dark:p-1.5',
        className
      )}
    >
      <Image
        src="/Logo2.png"
        alt={APP_NAME}
        width={size}
        height={size}
        priority={priority}
        className="h-auto w-auto object-contain"
        style={{ width: size, height: size }}
      />
    </span>
  );

  if (href) {
    return (
      <Link
        href={href}
        onClick={onClick}
        aria-label={`${APP_NAME} home`}
        className="inline-flex shrink-0 items-center rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {imageNode}
      </Link>
    );
  }

  return imageNode;
}
