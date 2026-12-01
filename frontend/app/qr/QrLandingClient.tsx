"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  MapPin,
  Phone,
  QrCode,
  ShieldCheck,
} from "lucide-react";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { useLanguage } from "@/lib/i18n";
import { QrCampaign } from "@/lib/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";
const DEFAULT_CAMPAIGN_SLUG = "general";

interface QrLandingClientProps {
  campaignSlug?: string;
}

export function QrLandingClient({ campaignSlug }: QrLandingClientProps) {
  const { locale } = useLanguage();
  const isBn = locale === "bn";
  const slug = campaignSlug?.trim() || DEFAULT_CAMPAIGN_SLUG;

  const [campaign, setCampaign] = useState<QrCampaign | null>(null);

  useEffect(() => {
    let cancelled = false;
    const encodedSlug = encodeURIComponent(slug);

    const loadCampaign = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/qr-campaigns/public/${encodedSlug}`);
        if (!res.ok) return;
        const json = await res.json();
        if (!cancelled && json.data) {
          setCampaign(json.data);
        }
      } catch {
        // The form should still work if tracking is temporarily unavailable.
      }
    };

    const recordScan = async () => {
      try {
        await fetch(`${API_BASE_URL}/qr-campaigns/public/${encodedSlug}/scan`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        });
      } catch {
        // Scan counts are non-critical.
      }
    };

    loadCampaign();
    recordScan();

    return () => {
      cancelled = true;
    };
  }, [slug]);

  return (
    <div className="bg-paper min-h-screen pt-[calc(var(--header-h)+24px)] pb-20 border-b border-ink/10">
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="order-2 lg:order-1 lg:col-span-5 space-y-6 lg:sticky lg:top-[calc(var(--header-h)+28px)]">
            <div className="inline-flex items-center gap-2 rounded-full border border-green-900/20 bg-green-900/5 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-green-900">
              <QrCode className="w-3.5 h-3.5" />
              <span>{isBn ? "কিউআর কোড স্ক্যান সম্পন্ন" : "QR Code Scanned"}</span>
            </div>

            <div className="space-y-3">
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-ink leading-tight">
                {isBn ? "সানসেট গ্রুপে বিনিয়োগ করুন" : "Invest with Sunset Group"}
              </h1>
              <p className="text-sm sm:text-base text-grey-700 leading-relaxed">
                {isBn
                  ? "আপনার আগ্রহের প্রকল্পটি বেছে নিন এবং নিচের সংক্ষিপ্ত ফর্মটি পূরণ করুন। আমাদের বিনিয়োগ উপদেষ্টা দল শীঘ্রই আপনার সাথে যোগাযোগ করবে।"
                  : "Choose the project you are interested in and complete the short form below. Our investment advisory team will contact you shortly."}
              </p>
            </div>

            {campaign && (
              <div className="rounded-2xl border border-green-900/15 bg-sand/70 p-4">
                <span className="block text-[10px] uppercase tracking-wider font-semibold text-grey-600">
                  {isBn ? "কিউআর সোর্স" : "QR Source"}
                </span>
                <span className="mt-1 block text-sm font-semibold text-ink">
                  {campaign.name}
                </span>
                {campaign.description && (
                  <p className="mt-1 text-xs text-grey-700">{campaign.description}</p>
                )}
              </div>
            )}

            <div className="rounded-2xl border border-ink/10 bg-white p-5 space-y-4 shadow-xs">
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-green-900 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-ink">
                    {isBn ? "নিরাপদ ও গোপনীয়" : "Secure & Confidential"}
                  </p>
                  <p className="text-xs text-grey-700 mt-0.5">
                    {isBn
                      ? "আপনার তথ্য শুধুমাত্র বিনিয়োগ পরামর্শের জন্য ব্যবহৃত হবে।"
                      : "Your details are used only for investment consultation."}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-ink/10 pt-4">
                <CheckCircle2 className="w-5 h-5 text-green-900 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-ink">
                    {isBn ? "সব প্রকল্প এক জায়গায়" : "All Projects in One Form"}
                  </p>
                  <p className="text-xs text-grey-700 mt-0.5">
                    {isBn
                      ? "কুয়াকাটা, সান কেয়ার, ডিএফআই, দ্য ডেক ও সুপার কম্বো।"
                      : "Kuakata, Sun Care, DFI, The Deck and Super Combo."}
                  </p>
                </div>
              </div>
            </div>

            <div className="text-xs text-grey-700 space-y-2">
              <a href="tel:+8801325074535" className="flex items-center gap-2 hover:text-green-900">
                <Phone className="w-4 h-4 text-green-900" />
                <span>+880 1325 074535</span>
              </a>
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-green-900 flex-shrink-0 mt-0.5" />
                <span>Shaptak Square, Dhanmondi 27, Dhaka</span>
              </div>
            </div>

            <Link
              href="/"
              className="inline-flex text-xs font-semibold text-green-900 hover:underline"
            >
              {isBn ? "ওয়েবসাইটে ফিরে যান →" : "Return to website →"}
            </Link>
          </div>

          <div className="order-1 lg:order-2 lg:col-span-7">
            <InquiryForm
              initialProject="kuakata-hotel"
              initialPackage=""
              leadSource="QR_SCAN"
              qrCampaignId={campaign?.id}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
