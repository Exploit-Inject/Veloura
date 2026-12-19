import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Separator } from "@/components/ui/separator";

interface InfoPageShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export function InfoPageShell({
  title,
  subtitle,
  children,
}: InfoPageShellProps) {
  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: title }]} />
      <div className="mt-4 space-y-2">
        <h1 className="font-serif text-3xl font-medium tracking-tight sm:text-4xl">
          {title}
        </h1>
        <p className="text-base text-muted-foreground">{subtitle}</p>
      </div>
      <Separator className="my-6" />
      <div className="space-y-6 text-sm leading-relaxed text-muted-foreground">
        {children}
      </div>
    </main>
  );
}
