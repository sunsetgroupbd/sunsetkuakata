import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { CreateInquiryDto } from "./dto/create-inquiry.dto";
import { UpdateInquiryDto } from "./dto/update-inquiry.dto";

@Injectable()
export class InquiriesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateInquiryDto, ipAddress?: string, origin?: string) {
    // Honeypot check: If bot fills "website", return success silently without database insertion
    if (dto.website && dto.website.length > 0) {
      return { id: "honeypot-ignored" };
    }

    const projectSlug = dto.projectSlug?.trim() || "sunset-group";

    // Explicit source wins. QR submissions are attributed separately so they can
    // be reviewed in their own admin section without parsing the message text.
    let source = dto.source?.trim() || "";
    let qrCampaignId = dto.qrCampaignId?.trim() || null;

    if (qrCampaignId) {
      const campaign = await this.prisma.qrCampaign.findUnique({
        where: { id: qrCampaignId },
        select: { id: true, isActive: true },
      });

      if (!campaign || !campaign.isActive) {
        qrCampaignId = null;
      } else if (!source) {
        source = "QR_SCAN";
      }
    }

    // Detect the first-party website from the request origin. Marketing
    // attribution (Facebook Ad, Google Search, QR, ...) is preserved, but a
    // generic label is replaced with the actual site so the admin can
    // separate Kuakata / Group / Sun Care leads reliably.
    if (origin) {
      const normalizedOrigin = origin.toLowerCase();
      const siteSource = normalizedOrigin.includes("sunsetgroupbd.com")
        ? "Sunset Group Website"
        : normalizedOrigin.includes("sunsetkuakatahotel.com")
        ? "Sunset Kuakata Website"
        : normalizedOrigin.includes("suncarehospital.com")
        ? "Sun Care Hospital Website"
        : null;
      const isGenericSource =
        !source || source.toUpperCase() === "WEBSITE" || source === "Website Direct";
      if (siteSource && isGenericSource) {
        source = siteSource;
      }
    }
    source = source || "WEBSITE";

    const sourceLabel = source === "QR_SCAN" ? "QR Scan" : source;
    let finalMessage = dto.message ? dto.message.trim() : "";
    if (!finalMessage.toLowerCase().includes("[source:")) {
      finalMessage = finalMessage
        ? `${finalMessage} [Source: ${sourceLabel}]`
        : `[Source: ${sourceLabel}]`;
    }

    try {
      return await this.prisma.inquiry.create({
        data: {
          fullName: dto.fullName.trim(),
          phone: dto.phone.trim(),
          email: dto.email ? dto.email.trim().toLowerCase() : null,
          projectSlug,
          packageSlug: dto.packageSlug || null,
          message: finalMessage || null,
          source,
          qrCampaignId,
          ipAddress: ipAddress ? ipAddress.trim() : null,
        },
      });
    } catch (err: any) {
      // If ipAddress column is missing in SQLite (P2022 error), attempt raw SQL alter and retry, or fallback
      if (err?.code === "P2022" || err?.message?.includes("ipAddress")) {
        try {
          await this.prisma.$executeRawUnsafe(`ALTER TABLE "Inquiry" ADD COLUMN "ipAddress" TEXT;`);
          return await this.prisma.inquiry.create({
            data: {
              fullName: dto.fullName.trim(),
              phone: dto.phone.trim(),
              email: dto.email ? dto.email.trim().toLowerCase() : null,
              projectSlug,
              packageSlug: dto.packageSlug || null,
              message: finalMessage || null,
              source,
              qrCampaignId,
              ipAddress: ipAddress ? ipAddress.trim() : null,
            },
          });
        } catch {
          // Fallback insert without ipAddress
          return await this.prisma.inquiry.create({
            data: {
              fullName: dto.fullName.trim(),
              phone: dto.phone.trim(),
              email: dto.email ? dto.email.trim().toLowerCase() : null,
              projectSlug,
              packageSlug: dto.packageSlug || null,
              message: finalMessage || null,
              source,
              qrCampaignId,
            },
          });
        }
      }
      throw err;
    }
  }

  async findAll(projectSlug?: string, status?: string, search?: string, source?: string) {
    const where: any = {};

    if (projectSlug && projectSlug !== "all") {
      where.projectSlug = projectSlug;
    }

    if (status && status !== "all") {
      where.status = status;
    }

    if (source && source !== "all") {
      if (source === "QR" || source === "QR_SCAN" || source === "QR Scan") {
        where.source = { in: ["QR_SCAN", "QR", "QR Scan"] };
      } else {
        where.source = source;
      }
    }

    if (search && search.trim().length > 0) {
      where.OR = [
        { fullName: { contains: search.trim() } },
        { phone: { contains: search.trim() } },
        { email: { contains: search.trim() } },
      ];
    }

    return this.prisma.inquiry.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });
  }

  async findOne(id: string) {
    const inquiry = await this.prisma.inquiry.findUnique({ where: { id } });
    if (!inquiry) {
      throw new NotFoundException(`Inquiry with ID "${id}" not found`);
    }
    return inquiry;
  }

  async update(id: string, dto: UpdateInquiryDto) {
    await this.findOne(id);
    return this.prisma.inquiry.update({
      where: { id },
      data: {
        ...(dto.status ? { status: dto.status } : {}),
        ...(dto.notes !== undefined ? { notes: dto.notes } : {}),
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.inquiry.delete({ where: { id } });
  }

  async getStats() {
    const [total, newCount, contactedCount, convertedCount, qrCount] = await Promise.all([
      this.prisma.inquiry.count(),
      this.prisma.inquiry.count({ where: { status: "NEW" } }),
      this.prisma.inquiry.count({ where: { status: "CONTACTED" } }),
      this.prisma.inquiry.count({ where: { status: "CONVERTED" } }),
      this.prisma.inquiry.count({ where: { source: { in: ["QR_SCAN", "QR", "QR Scan"] } } }),
    ]);

    return {
      total,
      new: newCount,
      contacted: contactedCount,
      converted: convertedCount,
      qr: qrCount,
    };
  }
}
