"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Mail } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface NotificationRow {
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<NotificationRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/notifications")
      .then((r) =>
        r.ok
          ? (r.json() as Promise<{ notifications: NotificationRow[] }>)
          : null
      )
      .then((d) => {
        if (!active) return;
        if (d) {
          setMessages(d.notifications);
        }
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function markAsRead(id: string) {
    const res = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, isRead: true } : m))
      );
      toast.success("Marked as read.");
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Mail className="h-6 w-6 text-[var(--color-veloura-gold)]" />
          <h1 className="font-serif text-3xl font-medium">
            Contact Inquiries &amp; Alerts
          </h1>
        </div>
        <a
          href="/admin/dashboard"
          className="text-sm underline underline-offset-4"
        >
          &larr; Dashboard
        </a>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Messages ({messages.length})</CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-border p-4 text-sm">
          {loading ? (
            <p className="text-muted-foreground">Loading messages...</p>
          ) : messages.length === 0 ? (
            <p className="text-muted-foreground">
              No contact inquiries or alerts yet.
            </p>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className="flex flex-wrap items-start justify-between gap-4 py-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-foreground">
                      {m.title}
                    </span>
                    <Badge variant={m.isRead ? "secondary" : "default"}>
                      {m.isRead ? "Read" : "Unread"}
                    </Badge>
                    <Badge variant="outline">{m.type}</Badge>
                  </div>
                  <p className="whitespace-pre-line text-muted-foreground">
                    {m.message}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(m.createdAt).toLocaleString()}
                  </p>
                </div>

                {!m.isRead && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => markAsRead(m.id)}
                    className="gap-1.5"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Mark Read
                  </Button>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
