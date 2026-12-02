import { Suspense } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";
import { siteConfig } from "@/config/site";
import { CartProvider } from "@/components/shop/CartProvider";
import { getProducts } from "@/lib/products";
import { AuthProvider } from "@/components/account/AuthProvider";
import HideOn from "@/components/layout/HideOn";
import Navbar from "@/components/layout/Navbar";
import BottomTabs from "@/components/layout/BottomTabs";
import Footer from "@/components/layout/Footer";
import CartBar from "@/components/shop/CartBar";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata = {
  title: `${siteConfig.fullName} — ${siteConfig.tagline}`,
  description: siteConfig.description,
};

// Runs before first paint: skip the splash if it already played this session,
// otherwise (on the home page) hide the navbar until it finishes. No flash either way.
const splashScript = `try{var d=document.documentElement;if(sessionStorage.getItem("agrova-splash-seen")==="1")d.dataset.splash="seen";else if(location.pathname==="/")d.dataset.splash="playing"}catch(e){}`;

export default async function RootLayout({ children }) {
  const products = await getProducts();
  return (
    <html lang="en" className={jakarta.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script
          type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: splashScript }}
        />
      </head>
      <body>
        <AuthProvider>
          <CartProvider products={products}>
            {/* These read the URL, so they sit in Suspense (needed for dynamic pages like /orders/[code]) */}
            <Suspense fallback={null}>
              <Navbar />
            </Suspense>
            {children}
            <Suspense fallback={null}>
              <HideOn>
                <Footer />
                <CartBar />
              </HideOn>
              <BottomTabs />
            </Suspense>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
