"use client";

import { useState } from "react";
import Image from "next/image";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { 
  Check, 
  ChevronDown, 
  Upload, 
  Database, 
  Users, 
  Home,
  Phone,
  Calendar,
  Monitor,
  Search,
  FileCheck,
  Award
} from "lucide-react";
import toast from "react-hot-toast";

// ═══════════════════════════════════════════════════════════════════════════════
// REUSABLE UI COMPONENTS
// ═══════════════════════════════════════════════════════════════════════════════

const InputField = ({ label, name, type = "text", placeholder, required = false }) => (
  <div className="mb-5">
    <label className="block text-sm text-gray-600 mb-2 font-medium">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    <input
      type={type}
      name={name}
      placeholder={placeholder}
      className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-sm focus:ring-black focus:border-black block p-3.5 outline-none transition-colors"
    />
  </div>
);

const SelectField = ({ label, options }) => (
  <div className="mb-5">
    <label className="block text-sm text-gray-600 mb-2 font-medium">{label}</label>
    <div className="relative">
      <select className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-sm focus:ring-black focus:border-black block p-3.5 appearance-none outline-none cursor-pointer">
        {options.map((opt, idx) => (
          <option key={idx} value={opt}>{opt}</option>
        ))}
      </select>
      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
    </div>
  </div>
);

const StepCard = ({ number, text }) => (
  <div className="p-6 border border-gray-100 bg-white hover:shadow-lg transition-shadow duration-300">
    <div className="text-sm font-bold text-gray-400 mb-3 tracking-widest uppercase">Step {number}</div>
    <p className="text-gray-700 leading-relaxed text-sm">{text}</p>
  </div>
);

const UniqueCard = ({ icon: Icon, title, description }) => (
  <div className="text-center p-6">
    <div className="w-16 h-16 mx-auto bg-gray-50 rounded-full flex items-center justify-center mb-6">
      <Icon className="w-8 h-8 text-black" strokeWidth={1.5} />
    </div>
    <h3 className="text-xl font-serif font-medium mb-3">{title}</h3>
    <p className="text-gray-500 text-sm leading-relaxed">{description}</p>
  </div>
);

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════════════════════

export default function SellPage() {
  const [agreed, setAgreed] = useState(false);
  const [newsletter, setNewsletter] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!agreed) {
      toast.error("Please accept the Terms & Conditions");
      return;
    }
    toast.success("Request submitted successfully!");
  };

  return (
    <div className="min-h-screen bg-white font-sans text-gray-900">
      <Navbar />

      {/* 1. HERO SECTION */}
      <section className="relative py-16 md:py-24 px-6 bg-white">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          
          <div className="order-2 md:order-1">
            <h1 className="text-4xl md:text-5xl font-serif font-medium mb-6 leading-tight text-black">
              Ready to sell with us?
            </h1>
            <p className="text-gray-500 leading-relaxed mb-8 max-w-lg text-sm md:text-base">
              We have the experience, network and personal approach to help you through 
              every step of the sales process. We work with you from start to finish 
              to help you successfully sell your property with the greatest efficiency 
              at the maximum price.
            </p>
            <button 
              onClick={() => document.getElementById('sell-form').scrollIntoView({ behavior: 'smooth' })}
              className="bg-black text-white px-10 py-3.5 rounded-full text-sm font-medium hover:bg-gray-800 transition-colors uppercase tracking-wide"
            >
              Get Started
            </button>
          </div>

          <div className="order-1 md:order-2 relative h-[400px] md:h-[500px] w-full overflow-hidden rounded-sm">
            <Image
              src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=1000&auto=format&fit=crop" 
              alt="Luxury Interior"
              fill
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* 2. FORM SECTION */}
      <section id="sell-form" className="bg-gray-50 py-20 px-6">
        <div className="max-w-3xl mx-auto bg-white p-8 md:p-12 shadow-sm rounded-sm">
          <div className="mb-10 text-center md:text-left">
            <h2 className="text-2xl font-serif font-medium mb-2">Sell your property</h2>
            <p className="text-gray-500 text-sm">Please complete the following fields and our team will contact you within the next <span className="font-semibold text-black">24 hours</span>.</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid md:grid-cols-2 gap-6">
              <InputField label="First name" required />
              <InputField label="Last name" required />
            </div>
            
            <InputField label="Email" type="email" required />
            
            {/* Mobile with Flag Mock */}
            <div className="mb-5">
              <label className="block text-sm text-gray-600 mb-2 font-medium">Mobile <span className="text-red-500">*</span></label>
              <div className="flex">
                <div className="bg-gray-50 border border-gray-200 border-r-0 rounded-l-sm px-3 flex items-center justify-center min-w-[60px]">
                  <span className="text-lg">🇦🇪</span>
                  <ChevronDown className="w-3 h-3 ml-1 text-gray-400" />
                </div>
                <input
                  type="tel"
                  placeholder="Mobile"
                  className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-r-sm focus:ring-black focus:border-black block p-3.5 outline-none"
                />
              </div>
            </div>

            <InputField label="Address" required />
            <InputField label="Town/City" required />
            
            <SelectField 
              label="Community" 
              options={["Select", "Dubai Marina", "Downtown Dubai", "Palm Jumeirah", "Business Bay"]} 
            />

            <InputField label="Do you have an idea of the price you’re aiming to achieve?" />
            
            <div className="mb-5">
              <label className="block text-sm text-gray-600 mb-2 font-medium">Additional information</label>
              <textarea
                rows={4}
                className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-sm focus:ring-black focus:border-black block p-3.5 outline-none resize-none"
              ></textarea>
            </div>

            <div className="grid grid-cols-2 gap-6">
               <SelectField label="Bedrooms" options={["Select", "Studio", "1 Bedroom", "2 Bedrooms", "3 Bedrooms", "4+ Bedrooms"]} />
               <InputField label="Sq ft" />
            </div>

            <InputField label="Building name" />

            {/* File Upload */}
            <div className="mb-6">
              <label className="block text-sm text-gray-600 mb-2 font-medium">Add Documents</label>
              <div className="border border-gray-200 bg-gray-50 rounded-sm p-3 flex items-center">
                <button type="button" className="bg-[#e5e7eb] text-gray-700 px-4 py-1.5 rounded-sm text-xs font-medium hover:bg-gray-300 transition">
                  Choose file
                </button>
                <span className="text-gray-400 text-xs ml-3 flex-1 truncate">No file chosen</span>
              </div>
              <p className="text-[10px] text-gray-400 mt-2">
                maximum upload file size: 2mb.<br/>
                only pptx, jpg, jpeg, png, doc, docx, pdf, xls and xlsx are allowed.
              </p>
            </div>

            <SelectField label="Unit type" options={["Apartments", "Villas", "Townhouses", "Penthouses"]} />

            {/* Checkboxes */}
            <div className="space-y-4 mb-8 mt-6">
              <label className="flex items-start gap-3 cursor-pointer group">
                <div className={`w-5 h-5 rounded-sm border flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${agreed ? 'bg-black border-black' : 'border-gray-300 bg-white group-hover:border-gray-400'}`}>
                  {agreed && <Check className="w-3.5 h-3.5 text-white" />}
                  <input type="checkbox" className="hidden" onChange={() => setAgreed(!agreed)} />
                </div>
                <span className="text-sm text-gray-600">
                  I accept all the <a href="#" className="underline hover:text-black">Terms & Conditions</a> and <a href="#" className="underline hover:text-black">Privacy Policy</a>
                </span>
              </label>

              <label className="flex items-start gap-3 cursor-pointer group">
                <div className={`w-5 h-5 rounded-sm border flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${newsletter ? 'bg-black border-black' : 'border-gray-300 bg-white group-hover:border-gray-400'}`}>
                  {newsletter && <Check className="w-3.5 h-3.5 text-white" />}
                  <input type="checkbox" className="hidden" onChange={() => setNewsletter(!newsletter)} />
                </div>
                <span className="text-sm text-gray-600">
                  I'd like to subscribe to the newsletter to receive exclusive content.
                </span>
              </label>
            </div>

            {/* Recaptcha Mock */}
            <div className="mb-8 p-2 bg-[#f9f9f9] border border-[#d3d3d3] rounded-sm w-fit shadow-sm flex items-center gap-8 min-w-[200px]">
               <div className="flex items-center gap-3">
                 <div className="w-6 h-6 border-2 border-[#c1c1c1] bg-white rounded-sm"></div>
                 <span className="text-xs font-medium text-gray-700">I'm not a robot</span>
               </div>
               <div className="flex flex-col items-center">
                  <Image src="https://www.gstatic.com/recaptcha/api2/logo_48.png" width={20} height={20} alt="captcha"/>
                  <span className="text-[8px] text-gray-500 mt-0.5">reCAPTCHA</span>
               </div>
            </div>

            <button 
              type="submit"
              className="w-full bg-black text-white font-medium py-4 rounded-full hover:bg-gray-800 transition-all text-sm uppercase tracking-widest"
            >
              Submit Message
            </button>

          </form>
        </div>
      </section>

      {/* 3. 6 QUICK STEPS */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-serif text-center mb-16">
            6 Quick Steps to Sell your Property<br />for the Maximum Price
          </h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <StepCard 
              number="01" 
              text="Contact us by email, phone or through the online booking form."
            />
            <StepCard 
              number="02" 
              text="An experienced agent will meet with you at your convenience property to undertake a marketing appraisal."
            />
            <StepCard 
              number="03" 
              text="Get your property in front of the right buyers. Your property is promptly listed on our unique marketing platform."
            />
            <StepCard 
              number="04" 
              text="Our agents do what they do best – show buyers the true value of your property and the charms of the local neighbourhood."
            />
            <StepCard 
              number="05" 
              text="You move from an agreed price to a completed sale, we make sure everything runs smoothly and you get the best offer."
            />
            <StepCard 
              number="06" 
              text="Congratulations, you have now sold your Dubai property!"
            />
          </div>
        </div>
      </section>

      {/* 4. WHY MAKES US UNIQUE? */}
      <section className="py-20 px-6 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-serif mb-4">WHY MAKES US UNIQUE?</h2>
            <div className="w-16 h-0.5 bg-black mx-auto"></div>
          </div>

          <div className="grid md:grid-cols-3 gap-10">
            <UniqueCard 
              icon={Database}
              title="Accurate data"
              description="Get data and expertise specific to your area so that you can strategically price and position your property for sale in Dubai to find the right buyer."
            />
            <UniqueCard 
              icon={Users}
              title="Thousands of buyers"
              description="With thousands of registered buyers and qualified leads in our network, we enable you to secure the best property prices in Dubai, from investors across the world."
            />
            <UniqueCard 
              icon={Home}
              title="One stop shop"
              description="We make your life easier, not just by enabling you to sell your property, but by helping you to buy your next property through us too."
            />
          </div>
        </div>
      </section>

      {/* 5. BOTTOM CTA */}
      <section className="py-24 px-6 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-serif mb-6">Ready to sell with us?</h2>
          <p className="text-gray-500 mb-10 leading-relaxed max-w-2xl mx-auto">
            We have the experience, network and personal approach to help you through every step of the sales process. 
            We work with you from start to finish to help you successfully sell your property with the greatest efficiency at the maximum price.
          </p>
          <button 
            onClick={() => document.getElementById('sell-form').scrollIntoView({ behavior: 'smooth' })}
            className="bg-black text-white px-10 py-3.5 rounded-full text-sm font-medium hover:bg-gray-800 transition-colors uppercase tracking-wide"
          >
            Get Started
          </button>
        </div>
      </section>

      <Footer />
    </div>
  );
}