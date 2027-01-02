import { Inter, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import "swiper/css";
import "swiper/css/effect-coverflow";
import Navbar from "@/components/Navbar";
import FloatingMobileNav from "@/components/navigation/FloatingMobileNav";
import Cursor from "@/components/Cursor";
import { LumoraProvider } from "@/context/LumoraContext";
import SavedBooksDrawer from "@/components/SavedBooksDrawer";
import CartDrawer from "@/components/CartDrawer";
import ProfileModal from "@/components/ProfileModal";
import LuxuryToast from "@/components/LuxuryToast";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const cormorantGaramond = Cormorant_Garamond({
  variable: "--font-cormorant-garamond",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata = {
  title: "Lumora - Enter the World of Stories",
  description: "Lumora is an immersive book discovery platform where books feel like physical objects inside a beautiful digital library.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${cormorantGaramond.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans text-near-black bg-ivory overflow-x-hidden pb-28 md:pb-0 selection:bg-black/10">
        <LumoraProvider>
          <Cursor />
          <Navbar />
          <FloatingMobileNav />
          {children}
          <SavedBooksDrawer />
          <CartDrawer />
          <ProfileModal />
          <LuxuryToast />
        </LumoraProvider>
      </body>
    </html>
  );
}
