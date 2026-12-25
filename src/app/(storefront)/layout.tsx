import { CartProvider } from "@/components/storefront/cart-provider";
import { FloatingWhatsApp } from "@/components/storefront/floating-whatsapp";
import { StorefrontFooter } from "@/components/storefront/footer";
import { StorefrontHeader } from "@/components/storefront/header";

export default function StorefrontLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <CartProvider>
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <StorefrontHeader />
        <div className="flex-1">{children}</div>
        <StorefrontFooter />
        <FloatingWhatsApp />
      </div>
    </CartProvider>
  );
}
