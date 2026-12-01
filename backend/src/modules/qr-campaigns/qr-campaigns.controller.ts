import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { ApiResponse } from "../../common/dto/api-response.dto";
import { QrCampaignsService } from "./qr-campaigns.service";
import { CreateQrCampaignDto } from "./dto/create-qr-campaign.dto";
import { UpdateQrCampaignDto } from "./dto/update-qr-campaign.dto";

@ApiTags("QR Campaigns (Lead Capture)")
@Controller("qr-campaigns")
export class QrCampaignsController {
  constructor(private readonly qrCampaignsService: QrCampaignsService) {}

  // 1. PUBLIC: Resolve a QR label before showing the inquiry form
  @Get("public/:slug")
  @ApiOperation({ summary: "Public: Get active QR campaign details by slug" })
  async findPublic(@Param("slug") slug: string) {
    const data = await this.qrCampaignsService.findPublicBySlug(slug);
    return ApiResponse.success(data, "QR campaign retrieved successfully");
  }

  // 2. PUBLIC: Record one scan when the QR landing page opens
  @Post("public/:slug/scan")
  @ApiOperation({ summary: "Public: Increment the scan count for a QR campaign" })
  async recordScan(@Param("slug") slug: string) {
    const data = await this.qrCampaignsService.recordScan(slug);
    return ApiResponse.success(data, "QR scan recorded");
  }

  // 3. ADMIN: List all QR labels and their lead/scan counts
  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Admin: List QR campaigns with scan and lead counts" })
  async findAll() {
    const data = await this.qrCampaignsService.findAll();
    return ApiResponse.success(data, "QR campaigns retrieved successfully");
  }

  // 4. ADMIN: Create a labelled QR campaign
  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Admin: Create a QR campaign label" })
  async create(@Body() dto: CreateQrCampaignDto) {
    const data = await this.qrCampaignsService.create(dto);
    return ApiResponse.success(data, "QR campaign created successfully");
  }

  // 5. ADMIN: Rename, re-slug, or pause a QR campaign
  @Patch(":id")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Admin: Update a QR campaign" })
  async update(@Param("id") id: string, @Body() dto: UpdateQrCampaignDto) {
    const data = await this.qrCampaignsService.update(id, dto);
    return ApiResponse.success(data, "QR campaign updated successfully");
  }

  // 6. ADMIN: Delete a QR campaign label (recorded leads are preserved)
  @Delete(":id")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Admin: Delete a QR campaign label" })
  async remove(@Param("id") id: string) {
    await this.qrCampaignsService.remove(id);
    return ApiResponse.success(null, "QR campaign removed successfully");
  }
}
