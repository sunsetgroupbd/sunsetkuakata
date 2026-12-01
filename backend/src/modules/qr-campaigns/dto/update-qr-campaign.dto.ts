import { IsBoolean, IsOptional, IsString, Matches, MaxLength } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class UpdateQrCampaignDto {
  @ApiProperty({ example: "Dhaka Investment Fair 2026", required: false })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  name?: string;

  @ApiProperty({ example: "dhaka-investment-fair-2026", required: false })
  @IsOptional()
  @IsString()
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: "Slug may only contain lowercase letters, numbers, and hyphens",
  })
  @MaxLength(100)
  slug?: string;

  @ApiProperty({ example: "QR code printed on the main fair banner", required: false })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @ApiProperty({ example: true, required: false })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
