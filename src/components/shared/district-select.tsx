"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Search } from "lucide-react";
import { BD_DISTRICTS } from "@/lib/constants/bd-districts";
import { cn } from "@/lib/utils";

interface DistrictSelectProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
}

export function DistrictSelect({
  id,
  value,
  onChange,
  required,
}: DistrictSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [coords, setCoords] = useState({ top: 0, left: 0, width: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function updatePosition() {
      if (!buttonRef.current) return;
      const rect = buttonRef.current.getBoundingClientRect();
      setCoords({
        top: rect.bottom + 6,
        left: rect.left,
        width: rect.width,
      });
    }

    updatePosition();
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);

    function handleClickOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (
        buttonRef.current &&
        !buttonRef.current.contains(target) &&
        menuRef.current &&
        !menuRef.current.contains(target)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return BD_DISTRICTS;
    return BD_DISTRICTS.filter(
      (d) => d.name.toLowerCase().includes(q) || d.bn.includes(query.trim())
    );
  }, [query]);

  const selected = BD_DISTRICTS.find(
    (d) => d.name.toLowerCase() === value.trim().toLowerCase()
  );

  return (
    <div className="relative">
      {required && (
        <input
          tabIndex={-1}
          aria-hidden="true"
          value={value}
          onChange={() => {}}
          required
          className="pointer-events-none absolute inset-0 h-0 w-0 opacity-0"
        />
      )}
      <button
        ref={buttonRef}
        id={id}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex h-9 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-1 text-left text-sm shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      >
        <span className={cn(!value && "text-muted-foreground")}>
          {selected
            ? `${selected.name} (${selected.bn})`
            : value || "Select district / জেলা নির্বাচন করুন"}
        </span>
        <ChevronDown className="h-4 w-4 shrink-0 opacity-60" />
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            style={{
              position: "fixed",
              top: coords.top,
              left: coords.left,
              width: coords.width,
            }}
            className="z-[9999] overflow-hidden rounded-lg border border-border bg-card text-card-foreground shadow-xl"
          >
            <div className="flex items-center border-b border-border bg-muted/30 px-3 py-2">
              <Search className="mr-2 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search (English or বাংলা)..."
                className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
            </div>
            <div className="max-h-56 overflow-y-auto p-1.5">
              {filtered.length === 0 ? (
                <p className="px-3 py-2 text-xs text-muted-foreground">
                  No district found.
                </p>
              ) : (
                filtered.map((district) => {
                  const isSelected =
                    district.name.toLowerCase() === value.trim().toLowerCase();
                  return (
                    <button
                      key={district.name}
                      type="button"
                      onClick={() => {
                        onChange(district.name);
                        setOpen(false);
                        setQuery("");
                      }}
                      className={cn(
                        "flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-sm transition-colors hover:bg-accent hover:text-accent-foreground",
                        isSelected && "bg-accent/70 font-medium"
                      )}
                    >
                      <span>
                        {district.name}{" "}
                        <span className="text-xs text-muted-foreground">
                          ({district.bn})
                        </span>
                      </span>
                      {isSelected && (
                        <Check className="h-3.5 w-3.5 text-primary" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
