import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12 text-foreground">
      <div className="w-full max-w-xl">
        <Card className="border-border/60 shadow-sm">
          <CardHeader className="space-y-3 text-center">
            <div className="flex justify-center">
              <Badge variant="secondary" className="tracking-wide uppercase">
                Phase 01 · Foundation
              </Badge>
            </div>
            <CardTitle className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Veloura
            </CardTitle>
            <CardDescription className="text-base">
              Premium Beauty &amp; Cosmetics E-commerce Platform
            </CardDescription>
          </CardHeader>
          <Separator />
          <CardContent className="space-y-4 pt-6 text-center text-sm text-muted-foreground">
            <p>
              Project initialization is complete. Core infrastructure including
              Next.js App Router, strict TypeScript, Tailwind CSS, shadcn/ui,
              MongoDB connectivity, and Better Auth is configured and ready for
              Phase 02 development.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              <Badge variant="outline">Next.js</Badge>
              <Badge variant="outline">TypeScript</Badge>
              <Badge variant="outline">Tailwind CSS</Badge>
              <Badge variant="outline">shadcn/ui</Badge>
              <Badge variant="outline">MongoDB</Badge>
              <Badge variant="outline">Better Auth</Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
