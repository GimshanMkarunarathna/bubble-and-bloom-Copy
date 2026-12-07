import Link from 'next/link';
import { cn } from '@/lib/utils';

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: { label: string; href: string };
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col items-center justify-center border border-dashed border-line-strong bg-paper px-6 py-16 text-center', className)}>
      {icon && <div className="mb-5 text-gold">{icon}</div>}
      <h3 className="font-serif text-2xl text-ink">{title}</h3>
      {description && <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">{description}</p>}
      {action && (
        <Link href={action.href} className="btn mt-7">
          {action.label}
        </Link>
      )}
    </div>
  );
}
