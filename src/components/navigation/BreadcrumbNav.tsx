import { IntentLink } from "@/components/navigation/IntentLink";
import { cn } from "@/lib/utils";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbNavProps {
  items: BreadcrumbItem[];
  label: string;
  className?: string;
  currentClassName?: string;
  linkClassName?: string;
}

/** Breadcrumb navigation shared by directory, listing and policy pages. */
export function BreadcrumbNav({
  items,
  label,
  className,
  currentClassName,
  linkClassName,
}: BreadcrumbNavProps): React.JSX.Element {
  return (
    <nav aria-label={label} className={className}>
      <ol className="flex flex-wrap items-center gap-2">
        {items.map((item, index) => (
          <li
            key={`${index}-${item.label}`}
            className={
              index > 0 ? "flex min-w-0 items-center gap-2" : "min-w-0"
            }
          >
            {index > 0 && <span aria-hidden="true">/</span>}
            {item.href ? (
              <IntentLink
                href={item.href}
                className={cn(
                  "truncate transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground",
                  linkClassName,
                )}
              >
                {item.label}
              </IntentLink>
            ) : (
              <span
                aria-current={index === items.length - 1 ? "page" : undefined}
                className={cn("truncate text-foreground", currentClassName)}
              >
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
