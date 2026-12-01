import { IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class CreateQrCampaignDto {
  @ApiProperty({ example: "Dhaka Investment Fair 2026" })
  @IsString()
  @IsNotEmpty({ message: "Campaign name is required" })
  @MaxLength(120)
  name: string;

  @ApiProperty({
    example: "dhaka-investment-fair-2026",
    required: false,
    description: "URL-safe identifier. Generated from the name when omitted.",
  })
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
}
