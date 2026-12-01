import {
  ConflictException,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { CreateQrCampaignDto } from "./dto/create-qr-campaign.dto";
import { UpdateQrCampaignDto } from "./dto/update-qr-campaign.dto";

const DEFAULT_CAMPAIGN = {
  name: "General QR (All Banners & Fairs)",
  slug: "general",
  description: "The main site QR. Every scan opens the general investment inquiry form.",
};

@Injectable()
export class QrCampaignsService implements OnModuleInit {
  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    await this.ensureDefaultCampaign();
  }

  async ensureDefaultCampaign() {
    const existing = await this.prisma.qrCampaign.findUnique({
      where: { slug: DEFAULT_CAMPAIGN.slug },
    });

    if (existing) return existing;

    return this.prisma.qrCampaign.create({ data: DEFAULT_CAMPAIGN });
  }

  async findAll() {
    await this.ensureDefaultCampaign();

    return this.prisma.qrCampaign.findMany({
      orderBy: [{ createdAt: "desc" }],
      include: {
        _count: {
          select: { inquiries: true },
        },
      },
    });
  }

  async findPublicBySlug(slug: string) {
    const campaign = await this.prisma.qrCampaign.findFirst({
      where: { slug, isActive: true },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
      },
    });

    if (!campaign) {
      throw new NotFoundException("QR campaign not found or inactive");
    }

    return campaign;
  }

  async create(dto: CreateQrCampaignDto) {
    const slug = await this.buildUniqueSlug(dto.slug || dto.name);

    return this.prisma.qrCampaign.create({
      data: {
        name: dto.name.trim(),
        slug,
        description: dto.description?.trim() || null,
      },
    });
  }

  async update(id: string, dto: UpdateQrCampaignDto) {
    const existing = await this.prisma.qrCampaign.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`QR campaign with ID "${id}" not found`);
    }

    let slug: string | undefined;
    if (dto.slug && dto.slug !== existing.slug) {
      slug = await this.buildUniqueSlug(dto.slug, id);
    }

    return this.prisma.qrCampaign.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
        ...(slug ? { slug } : {}),
        ...(dto.description !== undefined
          ? { description: dto.description.trim() || null }
          : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
      },
    });
  }

  async remove(id: string) {
    const existing = await this.prisma.qrCampaign.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`QR campaign with ID "${id}" not found`);
    }

    if (existing.slug === DEFAULT_CAMPAIGN.slug) {
      throw new ConflictException("The default general QR campaign cannot be deleted");
    }

    return this.prisma.qrCampaign.delete({ where: { id } });
  }

  async recordScan(slug: string) {
    const result = await this.prisma.qrCampaign.updateMany({
      where: { slug, isActive: true },
      data: { scanCount: { increment: 1 } },
    });

    if (result.count === 0) {
      throw new NotFoundException("QR campaign not found or inactive");
    }

    return { tracked: true };
  }

  private async buildUniqueSlug(value: string, ignoreId?: string) {
    const base =
      value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || `qr-${Date.now().toString(36)}`;

    let candidate = base;
    let suffix = 2;

    while (true) {
      const existing = await this.prisma.qrCampaign.findUnique({
        where: { slug: candidate },
      });

      if (!existing || existing.id === ignoreId) {
        return candidate;
      }

      candidate = `${base}-${suffix}`;
      suffix += 1;
    }
  }
}
