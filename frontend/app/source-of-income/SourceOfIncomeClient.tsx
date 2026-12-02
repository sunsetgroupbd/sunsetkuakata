"use client";

import React from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { YouTubeEmbed } from "@/components/ui/YouTubeEmbed";
import { Hotel, Stethoscope, Compass, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

export function SourceOfIncomeClient() {
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  return (
    <div className="bg-paper min-h-screen pt-[calc(var(--header-h)+24px)] pb-24 border-b border-ink/10">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Page Header */}
        <div className="max-w-3xl space-y-4">
          <span className="text-xs uppercase tracking-[0.18em] font-medium text-grey-700">
            {isBn ? "অপারেশনাল আয়ের মডেল" : "Operational Revenue Model"}
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl text-ink">
            {isBn
              ? "আয়ের উৎস ও ব্যবসায়িক কার্যক্রম"
              : "Source of Income & Business Operations"}
          </h1>
          <p className="text-base sm:text-lg text-grey-700 leading-relaxed">
            {isBn
              ? "সানসেট গ্রুপ কোম্পানি আইন ১৯৯৪-এর অধীনে পরিচালিত এবং আমাদের শরীয়াহ সুপারভাইজরি কমিটির দিকনির্দেশনায় বিলাসবহুল হসপিটালিটি এবং ক্লিনিক্যাল স্বাস্থ্যসেবা খাতে বৈধ ও বাস্তবভিত্তিক ব্যবসার মাধ্যমে মুনাফা অর্জন করে।"
              : "Sunset Group generates returns through legitimate, tangible operations in luxury hospitality and clinical healthcare, governed under Company Act 1994 and guided by our Shariah supervisory committee."}
          </p>
        </div>

        {/* 3 Core Income Engines */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Engine 1: Hospitality */}
          <Card variant="white" className="space-y-6">
            <div className="w-12 h-12 bg-sand border border-ink/10 flex items-center justify-center text-green-900">
              <Hotel className="w-6 h-6" />
            </div>
            <h2 className="font-serif text-2xl text-ink">
              {isBn ? "হোটেল ও রিসোর্ট পরিচালনা" : "Hotel & Resort Operations"}
            </h2>
            <p className="text-xs sm:text-sm text-grey-700 leading-relaxed">
              {isBn
                ? "সানসেট কুয়াকাটা হোটেল অ্যান্ড রিসোর্টে পাঁচ তারকা মানের গেস্ট রুম, ফাইন ডাইনিং, কর্পোরেট রিট্রিট এবং পর্যটন সুবিধাসমূহ থেকে অর্জিত আয়।"
                : "Revenue generated from five-star-equivalent guest accommodations, fine dining, corporate retreats, and tourism facilities at Sunset Kuakata Hotel & Resort."}
            </p>
            <ul className="text-xs text-grey-700 space-y-2 border-t border-ink/10 pt-4">
              <li>
                {isBn
                  ? "• গেস্ট রুম ও স্যুট বুকিং"
                  : "• Guest room and suite bookings"}
              </li>
              <li>
                {isBn
                  ? "• কুয়াকাটায় ক্রমবর্ধমান পর্যটক সংখ্যা"
                  : "• Rising tourist volume in Kuakata"}
              </li>
              <li>
                {isBn
                  ? "• ডাইনিং এবং ইভেন্ট হোস্টিং থেকে আয়"
                  : "• Dining and event hosting revenues"}
              </li>
              <li>
                {isBn
                  ? "• নির্ধারিত বার্ষিক আবাসন সুবিধা (১০ থেকে ১১২ দিন)"
                  : "• Defined annual accommodation days (10 to 112 days)"}
              </li>
            </ul>
          </Card>

          {/* Engine 2: Healthcare */}
          <Card variant="white" className="space-y-6">
            <div className="w-12 h-12 bg-sand border border-ink/10 flex items-center justify-center text-green-900">
              <Stethoscope className="w-6 h-6" />
            </div>
            <h2 className="font-serif text-2xl text-ink">
              {isBn
                ? "স্বাস্থ্যসেবা ও ডায়াগনস্টিক বিক্রয়"
                : "Healthcare & Diagnostic Sales"}
            </h2>
            <p className="text-xs sm:text-sm text-grey-700 leading-relaxed">
              {isBn
                ? "ঢাকার মোহাম্মদপুর / বসিলায় অবস্থিত সান কেয়ার হসপিটাল অ্যান্ড ডায়াগনস্টিক সেন্টার লিমিটেডের বিক্রয় ও চিকিৎসা সেবা থেকে বার্ষিক মুনাফা বণ্টন।"
                : "Annual profit sharing from sales and medical services conducted by Sun Care Hospital & Diagnostic Center Ltd. in Mohammadpur / Basila, Dhaka."}
            </p>
            <ul className="text-xs text-grey-700 space-y-2 border-t border-ink/10 pt-4">
              <li>
                {isBn
                  ? "• আধুনিক ডায়াগনস্টিক ল্যাবরেটরি পরীক্ষা"
                  : "• Advanced diagnostic laboratory testing"}
              </li>
              <li>
                {isBn
                  ? "• বিশেষজ্ঞ চিকিৎসকের পরামর্শ সেবা"
                  : "• Specialist doctor consultations"}
              </li>
              <li>
                {isBn
                  ? "• ফার্মেসি, জরুরি বিভাগ এবং অ্যাম্বুলেন্স সেবা"
                  : "• Pharmacy, emergency, and ambulance operations"}
              </li>
              <li>
                {isBn
                  ? "• বিনিয়োগকারী ও ২০ জন মনোনীত ব্যক্তির জন্য সাশ্রয়ী মূল্যে চিকিৎসা"
                  : "• Investor + 20 nominated people get at-cost care"}
              </li>
            </ul>
          </Card>

          {/* Engine 3: Eco Resort & Leisure */}
          <Card variant="white" className="space-y-6">
            <div className="w-12 h-12 bg-sand border border-ink/10 flex items-center justify-center text-green-900">
              <Compass className="w-6 h-6" />
            </div>
            <h2 className="font-serif text-2xl text-ink">
              {isBn
                ? "ইকো রিসোর্ট ও বাণিজ্যিক সম্পদ"
                : "Eco Leisure & Commercial Assets"}
            </h2>
            <p className="text-xs sm:text-sm text-grey-700 leading-relaxed">
              {isBn
                ? "জাতীয় সংসদ ভবন থেকে মাত্র ২০ মিনিটের দূরত্বে ঢাকা ফ্যান্টাসি আইল্যান্ডে (ডিএফআই) বিনোদন, হসপিটালিটি এবং আবাসিক-বাণিজ্যিক বিনিয়োগের সুযোগ।"
                : "Recreational, hospitality, and residential-commercial opportunities at Dhaka Fantasy Island (DFI), 20 minutes from the Parliament House."}
            </p>
            <ul className="text-xs text-grey-700 space-y-2 border-t border-ink/10 pt-4">
              <li>
                {isBn
                  ? "• পারিবারিক বিনোদন ও ইকো-লজিং"
                  : "• Family recreation and eco-lodging"}
              </li>
              <li>
                {isBn
                  ? "• বাণিজ্যিক লিজিং এবং রিটেইল স্পেস"
                  : "• Commercial leasing and retail spaces"}
              </li>
              <li>
                {isBn
                  ? "• সাফ-কবলা রেজিস্ট্রেশন নিশ্চয়তা"
                  : "• Saf-kabala registration backing"}
              </li>
              <li>
                {isBn
                  ? "• স্থায়ী সম্পদ ও আয় বৃদ্ধির মাধ্যম"
                  : "• Permanent wealth generation avenue"}
              </li>
            </ul>
          </Card>
        </div>

        {/* Official Video Presentation: Tourism Investment & Governance */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center border border-ink/10 bg-white p-6 sm:p-10 rounded-2xl shadow-xs">
          <div className="lg:col-span-7">
            <YouTubeEmbed
              videoId="6PWf8ejVec8"
              title={
                isBn
                  ? "সানসেট হোটেল অ্যান্ড রিসোর্ট কুয়াকাটায় পর্যটন বিনিয়োগ"
                  : "Tourism Investment in Sunset Hotel & Resort Kuakata"
              }
            />
          </div>
          <div className="lg:col-span-5 space-y-4">
            <span className="inline-block text-[11px] uppercase tracking-wider font-semibold text-green-900 bg-green-900/10 px-2.5 py-1 rounded-md">
              {isBn ? "অফিশিয়াল ভিডিও ডকুমেন্টারি" : "Official Video Documentary"}
            </span>
            <h3 className="font-serif text-2xl text-ink font-semibold">
              {isBn
                ? "প্রকৃত হসপিটালিটি ও বাস্তব সম্পদের মুনাফা"
                : "Authentic Hospitality & Real Asset Returns"}
            </h3>
            <p className="text-xs sm:text-sm text-grey-700 leading-relaxed">
              {isBn
                ? "কুয়াকাটার পর্যটন প্রবৃদ্ধি, আইনি দলিল রেজিস্ট্রেশন এবং আমাদের হোটেল ও ডায়াগনস্টিক সেন্টার পরিচালনার নৈতিক মুনাফা বণ্টন নীতিমালা সম্পর্কে আমাদের অফিশিয়াল ভিডিও ডকুমেন্টারি দেখুন।"
                : "Watch our official video documentary illustrating the tourism growth in Kuakata, statutory deed registration, and ethical profit-sharing principles governing our hotels and diagnostic centers."}
            </p>
            <div className="pt-2">
              <Button href="/gallery" variant="outline" className="text-xs">
                {isBn ? "সব ভিডিও ফিচার দেখুন" : "Watch All Video Features"}
              </Button>
            </div>
          </div>
        </div>

        {/* Shariah Supervision Notice */}
        <div className="border border-ink/10 bg-sand p-8 sm:p-12 space-y-4">
          <div className="flex items-center gap-3 text-green-900">
            <ShieldCheck className="w-6 h-6" />
            <h3 className="font-serif text-2xl text-ink">
              {isBn
                ? "শরীয়াহ সুপারভাইজরি তত্ত্বাবধান"
                : "Shariah Supervisory Governance"}
            </h3>
          </div>
          <p className="text-xs sm:text-sm text-grey-700 leading-relaxed max-w-3xl">
            {isBn
              ? "হসপিটালিটি কার্যক্রমকে হালাল আয়ের একটি নির্ভরযোগ্য বিকল্প উৎস হিসেবে গড়ে তোলার অঙ্গীকার পূরণে, একটি স্বাধীন শরীয়াহ সুপারভাইজরি কমিটি আমাদের সকল আয়ের খাত তদারকি করে যেন প্রতিটি ব্যবসায়িক কার্যক্রম ইসলামী নৈতিক নীতিমালা অনুযায়ী পরিচালিত হয়।"
              : "To fulfill our commitment that hospitality operations remain an alternative source of halal income, an independent Shariah supervisory committee oversees revenue channels to ensure that all business activities remain compliant with Islamic ethical principles."}
          </p>
          <div className="pt-2">
            <Button href="/contact" variant="primary">
              {isBn
                ? "ব্যবসায়িক কার্যক্রম সম্পর্কে পরামর্শ নিন"
                : "Consult on Business Operations"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
