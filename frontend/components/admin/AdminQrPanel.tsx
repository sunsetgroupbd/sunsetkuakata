"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import QRCode from "qrcode";
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  Loader2,
  Mail,
  Phone,
  Plus,
  QrCode,
  RefreshCw,
  ScanLine,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { QrCampaign } from "@/lib/types";
import { WhatsAppIcon } from "@/components/svg/WhatsAppIcon";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";
const PUBLIC_SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.sunsetkuakatahotel.com"
).replace(/\/+$/, "");

type LeadStatus = "NEW" | "CONTACTED" | "FOLLOW_UP" | "CONVERTED" | "CLOSED";

interface QrLead {
  id: string;
  fullName: string;
  phone: string;
  email?: string | null;
  projectSlug: string;
  packageSlug?: string | null;
  message?: string | null;
  status: LeadStatus;
  notes?: string | null;
  source?: string | null;
  qrCampaignId?: string | null;
  createdAt: string;
}

interface AdminQrPanelProps {
  token: string;
  isBackendConnected?: boolean;
  onSessionExpired?: () => void;
}

const PROJECT_NAMES: Record<string, string> = {
  "kuakata-hotel": "Sunset Kuakata",
  "sun-care": "Sun Care Hospital",
  dfi: "Dhaka Fantasy Island",
  "the-deck": "The Deck (Cox's Bazar)",
  "super-combo": "Super Combo (4-in-1)",
  "mangrove-kuakata": "Mangrove",
  "sunset-group": "Sunset Group (Corporate)",
  general: "Sunset Group (General)",
};

function getProjectName(slug: string) {
  return PROJECT_NAMES[slug] || slug || "Sunset Group";
}

function getStatusBadge(status: LeadStatus) {
  switch (status) {
    case "CONTACTED":
      return "bg-blue-50 text-blue-800 border-blue-200";
    case "FOLLOW_UP":
      return "bg-purple-50 text-purple-800 border-purple-200";
    case "CONVERTED":
      return "bg-emerald-50 text-emerald-800 border-emerald-200";
    case "CLOSED":
      return "bg-gray-100 text-gray-700 border-gray-200";
    default:
      return "bg-amber-50 text-amber-800 border-amber-200";
  }
}

function formatLeadDate(value: string) {
  return new Date(value).toLocaleString([], {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function AdminQrPanel({
  token,
  isBackendConnected = false,
  onSessionExpired,
}: AdminQrPanelProps) {
  const [campaigns, setCampaigns] = useState<QrCampaign[]>([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [qrSvg, setQrSvg] = useState("");
  const [isGeneratingQr, setIsGeneratingQr] = useState(false);

  const [leads, setLeads] = useState<QrLead[]>([]);
  const [isLoadingCampaigns, setIsLoadingCampaigns] = useState(true);
  const [isLoadingLeads, setIsLoadingLeads] = useState(true);
  const [error, setError] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [copied, setCopied] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [createName, setCreateName] = useState("");
  const [createDescription, setCreateDescription] = useState("");
  const [isSavingCampaign, setIsSavingCampaign] = useState(false);
  const [createError, setCreateError] = useState("");

  const loadCampaigns = useCallback(
    async (preferredId?: string) => {
      setIsLoadingCampaigns(true);
      try {
        const res = await fetch(`${API_BASE_URL}/qr-campaigns`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.status === 401) {
          onSessionExpired?.();
          return;
        }

        if (!res.ok) {
          throw new Error("Could not load QR campaigns");
        }

        const json = await res.json();
        const list: QrCampaign[] = Array.isArray(json.data) ? json.data : [];
        setCampaigns(list);
        setSelectedCampaignId((current) => {
          if (preferredId && list.some((item) => item.id === preferredId)) {
            return preferredId;
          }
          if (current && list.some((item) => item.id === current)) {
            return current;
          }
          return (
            list.find((item) => item.slug === "general")?.id || list[0]?.id || null
          );
        });
      } catch {
        setError(
          "QR campaigns could not be loaded. Check the API connection and try again."
        );
      } finally {
        setIsLoadingCampaigns(false);
      }
    },
    [token, onSessionExpired]
  );

  const loadLeads = useCallback(async () => {
    setIsLoadingLeads(true);
    try {
      const res = await fetch(`${API_BASE_URL}/inquiries?source=QR`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 401) {
        onSessionExpired?.();
        return;
      }

      if (!res.ok) {
        throw new Error("Could not load QR leads");
      }

      const json = await res.json();
      setLeads(Array.isArray(json.data) ? json.data : []);
    } catch {
      setError("QR leads could not be loaded. Check the API connection and try again.");
    } finally {
      setIsLoadingLeads(false);
    }
  }, [token, onSessionExpired]);

  useEffect(() => {
    loadCampaigns();
    loadLeads();
  }, [loadCampaigns, loadLeads]);

  const selectedCampaign = useMemo(
    () => campaigns.find((campaign) => campaign.id === selectedCampaignId) || null,
    [campaigns, selectedCampaignId]
  );

  const qrTargetUrl = useMemo(() => {
    if (!selectedCampaign) return `${PUBLIC_SITE_URL}/qr`;
    if (selectedCampaign.slug === "general") return `${PUBLIC_SITE_URL}/qr`;
    return `${PUBLIC_SITE_URL}/qr?campaign=${encodeURIComponent(selectedCampaign.slug)}`;
  }, [selectedCampaign]);

  useEffect(() => {
    let cancelled = false;

    const generateQr = async () => {
      setIsGeneratingQr(true);
      try {
        const options = {
          errorCorrectionLevel: "H" as const,
          margin: 2,
          color: {
            dark: "#111827",
            light: "#FFFFFF",
          },
        };

        const [png, svg] = await Promise.all([
          QRCode.toDataURL(qrTargetUrl, { ...options, width: 1200 }),
          QRCode.toString(qrTargetUrl, { ...options, type: "svg" }),
        ]);

        if (!cancelled) {
          setQrDataUrl(png);
          setQrSvg(svg);
        }
      } catch {
        if (!cancelled) {
          setQrDataUrl("");
          setQrSvg("");
        }
      } finally {
        if (!cancelled) setIsGeneratingQr(false);
      }
    };

    generateQr();

    return () => {
      cancelled = true;
    };
  }, [qrTargetUrl]);

  const filteredLeads = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();

    return leads.filter((lead) => {
      const matchesStatus = statusFilter === "all" || lead.status === statusFilter;
      const matchesQuery =
        !query ||
        lead.fullName.toLowerCase().includes(query) ||
        lead.phone.includes(query) ||
        (lead.email || "").toLowerCase().includes(query) ||
        (lead.message || "").toLowerCase().includes(query);

      return matchesStatus && matchesQuery;
    });
  }, [leads, searchQuery, statusFilter]);

  const qrStats = useMemo(() => {
    return {
      total: leads.length,
      new: leads.filter((lead) => lead.status === "NEW").length,
      converted: leads.filter((lead) => lead.status === "CONVERTED").length,
      scans: campaigns.reduce((sum, campaign) => sum + (campaign.scanCount || 0), 0),
    };
  }, [leads, campaigns]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(qrTargetUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const downloadPng = () => {
    if (!qrDataUrl || !selectedCampaign) return;
    const link = document.createElement("a");
    link.href = qrDataUrl;
    link.download = `sunset-kuakata-qr-${selectedCampaign.slug}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const downloadSvg = () => {
    if (!qrSvg || !selectedCampaign) return;
    const blob = new Blob([qrSvg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `sunset-kuakata-qr-${selectedCampaign.slug}.svg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleCreateCampaign = async (event: React.FormEvent) => {
    event.preventDefault();
    setCreateError("");

    if (createName.trim().length < 2) {
      setCreateError("Please enter a label for this QR code.");
      return;
    }

    setIsSavingCampaign(true);
    try {
      const res = await fetch(`${API_BASE_URL}/qr-campaigns`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: createName.trim(),
          description: createDescription.trim() || undefined,
        }),
      });

      if (res.status === 401) {
        onSessionExpired?.();
        return;
      }

      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.message || "Could not create QR campaign");
      }

      setCreateName("");
      setCreateDescription("");
      setIsCreating(false);
      await loadCampaigns(json.data?.id);
    } catch (err) {
      setCreateError(
        err instanceof Error ? err.message : "Could not create QR campaign"
      );
    } finally {
      setIsSavingCampaign(false);
    }
  };

  const handleDeleteCampaign = async (campaign: QrCampaign) => {
    if (campaign.slug === "general") return;
    const confirmed = window.confirm(
      `Delete the QR label "${campaign.name}"? Existing QR-scanned leads will be preserved.`
    );
    if (!confirmed) return;

    try {
      const res = await fetch(`${API_BASE_URL}/qr-campaigns/${campaign.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        onSessionExpired?.();
        return;
      }
      if (!res.ok) throw new Error("Delete failed");
      await loadCampaigns();
    } catch {
      setError("Could not delete this QR label. Please refresh and try again.");
    }
  };

  const handleStatusChange = async (leadId: string, status: LeadStatus) => {
    const previous = leads;
    setLeads((current) =>
      current.map((lead) => (lead.id === leadId ? { ...lead, status } : lead))
    );

    try {
      const res = await fetch(`${API_BASE_URL}/inquiries/${leadId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (res.status === 401) {
        onSessionExpired?.();
        return;
      }
      if (!res.ok) throw new Error("Status update failed");
    } catch {
      setLeads(previous);
      setError("Status could not be updated. Please try again.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-2xl border border-green-900/20 bg-gradient-to-r from-green-900 via-emerald-800 to-green-900 text-white p-5 sm:p-7 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center flex-shrink-0">
              <QrCode className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold">
                QR Lead Capture
              </h2>
              <p className="mt-1 max-w-2xl text-xs sm:text-sm text-white/80 leading-relaxed">
                One general QR for banners and fairs. Every scan opens the same
                investment inquiry form used on the website, and every submission is
                collected here automatically.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start lg:self-auto">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold ${
                isBackendConnected
                  ? "bg-emerald-500/15 border-emerald-300/30 text-emerald-100"
                  : "bg-amber-500/15 border-amber-300/30 text-amber-100"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isBackendConnected ? "bg-emerald-300" : "bg-amber-300"
                }`}
              />
              {isBackendConnected ? "Live Tracking" : "Offline Mode"}
            </span>
            <a
              href={qrTargetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 hover:bg-white/15 px-3.5 py-2 text-xs font-semibold transition-colors"
            >
              <span>Preview Form</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span className="flex-1">{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            className="p-0.5 text-red-500 hover:text-red-700 cursor-pointer"
            aria-label="Dismiss error"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {[
          {
            label: "QR Scans",
            value: qrStats.scans,
            helper: "All QR labels",
            icon: ScanLine,
          },
          {
            label: "QR Leads",
            value: qrStats.total,
            helper: "Form submissions",
            icon: Users,
          },
          {
            label: "New / Pending",
            value: qrStats.new,
            helper: "Need follow-up",
            icon: QrCode,
          },
          {
            label: "Converted",
            value: qrStats.converted,
            helper: "Closed leads",
            icon: Check,
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-ink/10 bg-white p-3.5 sm:p-5 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] sm:text-[11px] uppercase tracking-wider font-semibold text-grey-700">
                {stat.label}
              </span>
              <stat.icon className="w-4 h-4 text-green-900" />
            </div>
            <div className="mt-1 font-serif text-2xl sm:text-3xl font-extrabold text-ink">
              {stat.value}
            </div>
            <p className="text-[9px] sm:text-[10px] text-grey-600 mt-0.5">
              {stat.helper}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-2xl border border-ink/10 bg-white p-4 sm:p-5 shadow-xs space-y-4">
          <div>
            <span className="text-[10px] uppercase tracking-wider font-semibold text-grey-600">
              Selected QR Code
            </span>
            <h3 className="font-serif text-lg font-bold text-ink">
              {selectedCampaign?.name || "General QR"}
            </h3>
            <p className="text-xs text-grey-600 mt-0.5">
              Print this code on banners, standees, or fair materials.
            </p>
          </div>

          <div className="rounded-2xl border border-ink/10 bg-ash/60 p-4 flex items-center justify-center min-h-[240px]">
            {isGeneratingQr ? (
              <div className="flex flex-col items-center gap-2 text-xs text-grey-600">
                <Loader2 className="w-6 h-6 animate-spin text-green-900" />
                <span>Generating high-resolution QR...</span>
              </div>
            ) : qrDataUrl ? (
              <Image
                src={qrDataUrl}
                alt={`QR code for ${selectedCampaign?.name || "Sunset Kuakata"}`}
                width={240}
                height={240}
                unoptimized
                className="w-full max-w-[240px] h-auto rounded-xl border border-ink/10 bg-white p-2"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-xs text-grey-600">
                <QrCode className="w-8 h-8 text-grey-400" />
                <span>QR preview unavailable</span>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-ink/10 bg-paper p-2.5 flex items-center gap-2">
            <span className="min-w-0 flex-1 truncate font-mono text-[10px] text-grey-700">
              {qrTargetUrl}
            </span>
            <button
              type="button"
              onClick={copyLink}
              className="inline-flex items-center gap-1 rounded-lg border border-ink/10 bg-white hover:bg-ash px-2.5 py-1.5 text-[11px] font-semibold text-green-900 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? "Copied" : "Copy"}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={downloadPng}
              disabled={!qrDataUrl}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-green-900 hover:bg-green-800 px-3 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
            >
              <Download className="w-3.5 h-3.5" />
              <span>PNG</span>
            </button>
            <button
              type="button"
              onClick={downloadSvg}
              disabled={!qrSvg}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-ink/15 bg-white hover:bg-ash px-3 py-2.5 text-xs font-semibold text-ink shadow-xs transition-colors disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
            >
              <FileCode2 className="w-3.5 h-3.5 text-green-900" />
              <span>SVG</span>
            </button>
          </div>

          <p className="text-[10px] leading-relaxed text-grey-500">
            PNG is best for WhatsApp and quick printing. SVG stays sharp at any banner
            size. Both codes open the same general lead form.
          </p>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-ink/10 bg-white p-4 sm:p-5 shadow-xs space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[10px] uppercase tracking-wider font-semibold text-grey-600">
                QR Labels
              </span>
              <h3 className="font-serif text-lg font-bold text-ink">
                Banners & Fair Codes
              </h3>
              <p className="text-xs text-grey-600 mt-0.5">
                Labels identify where a lead came from. They never change the form or
                force a project.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsCreating((value) => !value);
                setCreateError("");
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-green-900/20 bg-green-900/5 hover:bg-green-900/10 px-3 py-2 text-xs font-semibold text-green-900 cursor-pointer"
            >
              {isCreating ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              <span>{isCreating ? "Cancel" : "Add Label"}</span>
            </button>
          </div>

          {isCreating && (
            <form
              onSubmit={handleCreateCampaign}
              className="rounded-2xl border border-green-900/15 bg-green-900/[0.03] p-3.5 space-y-3"
            >
              {createError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-700">
                  {createError}
                </div>
              )}
              <div>
                <label className="block text-[10px] uppercase tracking-wider font-semibold text-grey-700 mb-1">
                  Label Name
                </label>
                <input
                  type="text"
                  value={createName}
                  onChange={(event) => setCreateName(event.target.value)}
                  placeholder="e.g. Dhaka Investment Fair 2026"
                  className="w-full rounded-xl border border-ink/20 bg-white px-3 py-2 text-xs text-ink focus:border-green-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-wider font-semibold text-grey-700 mb-1">
                  Note (Optional)
                </label>
                <input
                  type="text"
                  value={createDescription}
                  onChange={(event) => setCreateDescription(event.target.value)}
                  placeholder="Main entrance banner"
                  className="w-full rounded-xl border border-ink/20 bg-white px-3 py-2 text-xs text-ink focus:border-green-900 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={isSavingCampaign}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-green-900 hover:bg-green-800 px-3 py-2.5 text-xs font-semibold text-white transition-colors disabled:opacity-60 cursor-pointer"
              >
                {isSavingCampaign ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
                <span>{isSavingCampaign ? "Creating..." : "Create QR Label"}</span>
              </button>
            </form>
          )}

          {isLoadingCampaigns ? (
            <div className="flex items-center justify-center gap-2 rounded-xl border border-ink/10 bg-ash/40 py-10 text-xs text-grey-600">
              <Loader2 className="w-4 h-4 animate-spin text-green-900" />
              <span>Loading QR labels...</span>
            </div>
          ) : campaigns.length === 0 ? (
            <div className="rounded-xl border border-dashed border-ink/20 bg-ash/30 py-10 text-center text-xs text-grey-600">
              No QR labels found yet.
            </div>
          ) : (
            <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
              {campaigns.map((campaign) => {
                const isSelected = campaign.id === selectedCampaignId;
                const isGeneral = campaign.slug === "general";
                const activeLeads = campaign._count?.inquiries || 0;

                return (
                  <div
                    key={campaign.id}
                    className={`rounded-2xl border p-3.5 transition-colors ${
                      isSelected
                        ? "border-green-900/40 bg-green-900/[0.04] shadow-2xs"
                        : "border-ink/10 bg-white hover:bg-sand/40"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedCampaignId(campaign.id)}
                        className="min-w-0 flex-1 text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold text-ink truncate">
                            {campaign.name}
                          </span>
                          {isGeneral && (
                            <span className="rounded-full border border-green-900/20 bg-green-900/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-green-900">
                              Primary
                            </span>
                          )}
                          {!campaign.isActive && (
                            <span className="rounded-full border border-gray-200 bg-gray-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-gray-600">
                              Paused
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 truncate font-mono text-[10px] text-grey-500">
                          /qr{campaign.slug === "general" ? "" : `?campaign=${campaign.slug}`}
                        </p>
                        {campaign.description && (
                          <p className="mt-1 text-[11px] text-grey-600 line-clamp-1">
                            {campaign.description}
                          </p>
                        )}
                      </button>

                      {!isGeneral && (
                        <button
                          type="button"
                          onClick={() => handleDeleteCampaign(campaign)}
                          className="rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-600 hover:bg-red-100 transition-colors cursor-pointer"
                          title="Delete QR label"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="mt-2.5 flex items-center gap-3 text-[10px] text-grey-600">
                      <span className="inline-flex items-center gap-1">
                        <ScanLine className="w-3 h-3 text-green-900" />
                        {campaign.scanCount} scans
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3 h-3 text-green-900" />
                        {activeLeads} leads
                      </span>
                      {isSelected && (
                        <span className="ml-auto inline-flex items-center gap-1 font-semibold text-green-900">
                          <Check className="w-3 h-3" />
                          Showing QR
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-ink/10 bg-white shadow-xs overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-ink/10 p-4">
          <div>
            <h3 className="font-serif text-lg font-bold text-ink">
              QR-Scanned Leads
            </h3>
            <p className="text-xs text-grey-600 mt-0.5">
              Every lead submitted through a QR code appears here with its source label.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-grey-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search QR leads..."
                className="w-full sm:w-56 rounded-xl border border-ink/20 bg-paper py-2 pl-9 pr-3 text-xs text-ink focus:border-green-900 focus:outline-none"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-xl border border-ink/20 bg-paper px-2.5 py-2 text-xs font-medium text-ink focus:border-green-900 focus:outline-none cursor-pointer"
            >
              <option value="all">All statuses</option>
              <option value="NEW">New</option>
              <option value="CONTACTED">Contacted</option>
              <option value="FOLLOW_UP">Follow up</option>
              <option value="CONVERTED">Converted</option>
              <option value="CLOSED">Closed</option>
            </select>
            <button
              type="button"
              onClick={() => {
                setError("");
                loadCampaigns(selectedCampaignId || undefined);
                loadLeads();
              }}
              disabled={isLoadingLeads}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-ink/15 bg-white hover:bg-ash px-3 py-2 text-xs font-semibold text-ink cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-green-900 ${isLoadingLeads ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {isLoadingLeads ? (
          <div className="flex items-center justify-center gap-2 py-16 text-xs text-grey-600">
            <Loader2 className="w-5 h-5 animate-spin text-green-900" />
            <span>Loading QR leads...</span>
          </div>
        ) : filteredLeads.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-16 text-center px-4">
            <QrCode className="w-8 h-8 text-grey-300" />
            <p className="text-sm font-semibold text-ink">No QR leads found</p>
            <p className="max-w-sm text-xs text-grey-600">
              When someone scans a printed QR code and submits the form, their inquiry
              will appear here automatically.
            </p>
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-ink/10 bg-ash/50 text-[10px] uppercase tracking-wider text-grey-700 font-semibold">
                    <th scope="col" className="py-3 px-4">No.</th>
                    <th className="py-3 px-4">Lead & Contact</th>
                    <th className="py-3 px-4">Project</th>
                    <th className="py-3 px-4">QR Label</th>
                    <th className="py-3 px-4">Received</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Quick Connect</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/10">
                  {filteredLeads.map((lead, index) => {
                    const campaign = campaigns.find(
                      (item) => item.id === lead.qrCampaignId
                    );
                    const cleanPhone = lead.phone.replace(/[^0-9]/g, "");
                    const waPhone = cleanPhone.startsWith("88")
                      ? cleanPhone
                      : `88${cleanPhone}`;
                    const whatsappMessage = encodeURIComponent(
                      `Assalamu Alaikum ${lead.fullName}, thank you for submitting your investment inquiry with Sunset Group. How may our advisory desk assist you today?`
                    );

                    return (
                      <tr key={lead.id} className="hover:bg-sand/20 transition-colors">
                        <td className="py-3.5 px-4 align-top tabular-nums text-grey-700">
                          {index + 1}
                        </td>
                        <td className="py-3.5 px-4 space-y-1">
                          <div className="font-bold text-ink text-sm">
                            {lead.fullName}
                          </div>
                          <div className="flex items-center gap-1.5 text-[11px] text-grey-600 font-mono">
                            <Phone className="w-3 h-3 text-grey-400" />
                            <span>{lead.phone}</span>
                          </div>
                          {lead.email && (
                            <div className="flex items-center gap-1.5 text-[11px] text-grey-600">
                              <Mail className="w-3 h-3 text-grey-400" />
                              <span>{lead.email}</span>
                            </div>
                          )}
                          {lead.message && (
                            <p className="max-w-xs text-[10px] italic text-grey-500 line-clamp-1">
                              {lead.message}
                            </p>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="inline-block rounded-md bg-green-900/10 px-2 py-0.5 text-[11px] font-semibold text-green-900">
                            {getProjectName(lead.projectSlug)}
                          </span>
                          {lead.packageSlug && (
                            <div className="mt-1 text-[10px] uppercase font-semibold text-grey-600">
                              {lead.packageSlug}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="inline-flex items-center gap-1 rounded-md border border-ink/10 bg-ash px-2 py-1 text-[10px] font-semibold text-grey-700">
                            <QrCode className="w-3 h-3 text-green-900" />
                            {campaign?.name || "General QR"}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-[11px] text-grey-600">
                          {formatLeadDate(lead.createdAt)}
                        </td>
                        <td className="py-3.5 px-4">
                          <select
                            value={lead.status}
                            onChange={(event) =>
                              handleStatusChange(
                                lead.id,
                                event.target.value as LeadStatus
                              )
                            }
                            className={`rounded-lg border px-2 py-1 text-[11px] font-semibold cursor-pointer focus:outline-none ${getStatusBadge(
                              lead.status
                            )}`}
                          >
                            <option value="NEW">NEW</option>
                            <option value="CONTACTED">CONTACTED</option>
                            <option value="FOLLOW_UP">FOLLOW UP</option>
                            <option value="CONVERTED">CONVERTED</option>
                            <option value="CLOSED">CLOSED</option>
                          </select>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center justify-end gap-1.5">
                            <a
                              href={`https://wa.me/${waPhone}?text=${whatsappMessage}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Open WhatsApp chat"
                              className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
                            >
                              <WhatsAppIcon className="w-4 h-4" />
                            </a>
                            <a
                              href={`tel:${lead.phone}`}
                              title="Call lead"
                              className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-900 text-white hover:bg-green-800 transition-colors"
                            >
                              <Phone className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="md:hidden divide-y divide-ink/10">
              {filteredLeads.map((lead, index) => {
                const campaign = campaigns.find(
                  (item) => item.id === lead.qrCampaignId
                );
                const cleanPhone = lead.phone.replace(/[^0-9]/g, "");
                const waPhone = cleanPhone.startsWith("88")
                  ? cleanPhone
                  : `88${cleanPhone}`;
                const whatsappMessage = encodeURIComponent(
                  `Assalamu Alaikum ${lead.fullName}, thank you for submitting your investment inquiry with Sunset Group. How may our advisory desk assist you today?`
                );

                return (
                  <div key={lead.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="flex items-center gap-1.5 font-bold text-sm text-ink">
                          <span className="text-xs tabular-nums text-grey-700">#{index + 1}</span>
                          {lead.fullName}
                        </p>
                        <p className="mt-0.5 text-[10px] text-grey-500">
                          {formatLeadDate(lead.createdAt)}
                        </p>
                      </div>
                      <select
                        value={lead.status}
                        onChange={(event) =>
                          handleStatusChange(lead.id, event.target.value as LeadStatus)
                        }
                        className={`rounded-lg border px-2 py-1 text-[10px] font-semibold cursor-pointer focus:outline-none ${getStatusBadge(
                          lead.status
                        )}`}
                      >
                        <option value="NEW">NEW</option>
                        <option value="CONTACTED">CONTACTED</option>
                        <option value="FOLLOW_UP">FOLLOW UP</option>
                        <option value="CONVERTED">CONVERTED</option>
                        <option value="CLOSED">CLOSED</option>
                      </select>
                    </div>

                    <div className="rounded-xl border border-ink/5 bg-ash/50 p-2.5 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-grey-500">Phone</span>
                        <a
                          href={`tel:${lead.phone}`}
                          className="font-mono font-semibold text-green-900"
                        >
                          {lead.phone}
                        </a>
                      </div>
                      {lead.email && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-grey-500">Email</span>
                          <span className="truncate text-grey-700">{lead.email}</span>
                        </div>
                      )}
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-grey-500">Project</span>
                        <span className="font-semibold text-ink">
                          {getProjectName(lead.projectSlug)}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-md border border-ink/10 bg-ash px-2 py-1 text-[10px] font-semibold text-grey-700">
                        <QrCode className="w-3 h-3 text-green-900" />
                        {campaign?.name || "General QR"}
                      </span>
                      {lead.packageSlug && (
                        <span className="rounded-md bg-green-900/10 px-2 py-1 text-[10px] font-semibold uppercase text-green-900">
                          {lead.packageSlug}
                        </span>
                      )}
                    </div>

                    {lead.message && (
                      <p className="text-[11px] italic text-grey-600 bg-paper p-2 rounded-lg border border-ink/5">
                        {lead.message}
                      </p>
                    )}

                    <div className="grid grid-cols-2 gap-2">
                      <a
                        href={`https://wa.me/${waPhone}?text=${whatsappMessage}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-semibold text-white"
                      >
                        <WhatsAppIcon className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>
                      <a
                        href={`tel:${lead.phone}`}
                        className="flex items-center justify-center gap-1.5 rounded-xl bg-green-900 px-3 py-2.5 text-xs font-semibold text-white"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Call</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-ink/10 bg-white px-4 py-3 text-[11px] text-grey-600">
              Showing <strong className="text-ink">{filteredLeads.length}</strong> of{" "}
              <strong className="text-ink">{leads.length}</strong> QR leads
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default AdminQrPanel;
