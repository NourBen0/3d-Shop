import Navbar from "@/components/sections/Navbar";
import Products from "@/components/sections/Products";
import Reviews from "@/components/sections/Reviews";
import Features from "@/components/sections/Features";
import Hero from "@/components/sections/Hero";
import Sale from "@/components/sections/Sale";

import Image from "next/image";
import Footer from "@/components/sections/Footer";
import Preview from "@/components/sections/Preview";
import { Toaster } from "react-hot-toast";
import Cart from "@/components/sections/Cart";
import KeyboardConfigurator from "@/components/sections/KeyboardConfigurator";

export default function Home() {
  return (
    <div className="text-slate-100">
      <Toaster />
      <Cart />
      <Navbar />
      <Hero />
      <Products />
      <KeyboardConfigurator />
      <Features />
      <Reviews />
      <div className="bg-stone-800">
        <Sale />
        <Footer />
      </div>
    </div>
  );
}
