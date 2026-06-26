import { Outfit } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/context/AppContext"; // Changed from AppContextProvider to AppProvider
import { Toaster } from "react-hot-toast";
import { ClerkProvider } from "@clerk/nextjs";
import { ReactNode } from "react";

const outfit = Outfit({ 
  subsets: ['latin'], 
  weight: ["300", "400", "500"] 
});

export const metadata = {
  title: "QuickCart - GreatStack",
  description: "E-Commerce with Next.js ",
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className={`${outfit.className} antialiased text-gray-700`}>
          <Toaster />
          <AppProvider> {/* Changed from AppContextProvider to AppProvider */}
            {children}
          </AppProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}