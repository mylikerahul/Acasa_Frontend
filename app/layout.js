import "./globals.css";
import Script from "next/script";
import Providers from "./Providers.jsx";
import MobileBottomNav from "./components/MobileBottomNav";

export const metadata = {
  title: "Flavor Starter",
  description: "Premium Real Estate Properties in Dubai & UAE",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0" />
        {/* Scripts wagarah same rahenge */}
      </head>
      
      {/* STEP 1: Body ko screen ki height jitna fix kar diya aur overflow band kar diya.
         Ab body scroll nahi karegi, toh Nav Bar hamesha visible rahega.
      */}
      <body className="antialiased bg-gray-50 text-gray-900 h-screen w-screen overflow-hidden relative">
        
        {/* STEP 2: Scrollable Container 
           Content iske andar scroll karega. 'pb-24' isliye diya taki last content Nav ke peeche na chupe.
        */}
        <div className="h-full w-full overflow-y-auto overflow-x-hidden pb-24">
          <Providers>{children}</Providers>
        </div>

        {/* STEP 3: Mobile Nav Container ke bahar hai
           Isliye ye hamesha upar floating rahega.
        */}
        <MobileBottomNav />
        
      </body>
    </html>
  );
}