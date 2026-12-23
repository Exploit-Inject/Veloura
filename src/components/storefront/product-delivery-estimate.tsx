"use client";

import { useEffect, useState } from "react";
import { MapPin, Truck } from "lucide-react";
import { useSession } from "@/lib/auth-client";

interface ProductDeliveryEstimateProps {
  baseDistrict: string;
  insideCharge: number;
  outsideCharge: number;
  freeShippingThreshold: number | null;
  showDeliveryChargeOnProduct: boolean;
}

export function ProductDeliveryEstimate({
  baseDistrict,
  insideCharge,
  outsideCharge,
  freeShippingThreshold,
  showDeliveryChargeOnProduct,
}: ProductDeliveryEstimateProps) {
  const { data: session } = useSession();
  const [savedDistrict, setSavedDistrict] = useState<string | null>(null);

  useEffect(() => {
    if (!showDeliveryChargeOnProduct || !session?.user) return;
    let active = true;
    fetch("/api/account/addresses")
      .then((res) =>
        res.ok
          ? (res.json() as Promise<{
              addresses?: Array<{ city?: string; isDefault?: boolean }>;
            }>)
          : null
      )
      .then((data) => {
        if (!active || !data?.addresses?.length) return;
        const preferred =
          data.addresses.find((a) => a.isDefault) ?? data.addresses[0];
        if (preferred?.city?.trim()) {
          setSavedDistrict(preferred.city.trim());
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [showDeliveryChargeOnProduct, session?.user]);

  if (!showDeliveryChargeOnProduct) {
    return null;
  }

  const isInsideBase =
    savedDistrict !== null &&
    savedDistrict.toLowerCase() === baseDistrict.toLowerCase();
  const estimatedCharge = isInsideBase ? insideCharge : outsideCharge;

  return (
    <div className="rounded-lg border border-border/70 bg-muted/25 p-3.5 text-sm">
      <div className="flex items-start gap-2.5">
        <Truck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <div className="space-y-1">
          {savedDistrict ? (
            <p className="font-medium text-foreground">
              Delivery to{" "}
              <span className="inline-flex items-center gap-1 font-semibold">
                <MapPin className="h-3.5 w-3.5 text-primary" />
                {savedDistrict}
              </span>
              :{" "}
              <span className="font-semibold text-primary">
                ৳{estimatedCharge.toLocaleString("en-BD")}
              </span>
            </p>
          ) : (
            <p className="font-medium text-foreground">
              Delivery Charge: Inside {baseDistrict}{" "}
              <span className="font-semibold text-primary">
                ৳{insideCharge.toLocaleString("en-BD")}
              </span>{" "}
              · Outside {baseDistrict}{" "}
              <span className="font-semibold text-primary">
                ৳{outsideCharge.toLocaleString("en-BD")}
              </span>
            </p>
          )}
          {freeShippingThreshold && (
            <p className="text-xs text-muted-foreground">
              Free delivery on orders over ৳
              {freeShippingThreshold.toLocaleString("en-BD")}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
