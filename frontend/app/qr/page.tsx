import { Metadata } from "next";
import { QrLandingClient } from "./QrLandingClient";

export const metadata: Metadata = {
  title: "Investment Inquiry | Sunset Kuakata",
  description:
    "Scan-to-submit investment inquiry form for Sunset Group projects, including Sunset Kuakata Hotel & Resort.",
  robots: {
    index: false,
    follow: false,
  },
};

interface QrPageProps {
  searchParams: Promise<{ campaign?: string | string[] }>;
}

export default async function QrPage({ searchParams }: QrPageProps) {
  const { campaign } = await searchParams;
  const campaignSlug = Array.isArray(campaign) ? campaign[0] : campaign;

  return <QrLandingClient campaignSlug={campaignSlug} />;
}
