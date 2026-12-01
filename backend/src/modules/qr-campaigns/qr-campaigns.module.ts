import { Module } from "@nestjs/common";
import { QrCampaignsController } from "./qr-campaigns.controller";
import { QrCampaignsService } from "./qr-campaigns.service";

@Module({
  controllers: [QrCampaignsController],
  providers: [QrCampaignsService],
  exports: [QrCampaignsService],
})
export class QrCampaignsModule {}
