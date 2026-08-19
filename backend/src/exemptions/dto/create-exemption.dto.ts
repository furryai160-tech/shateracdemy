export enum ExemptionTypeDto {
  FULL_EXEMPTION = 'FULL_EXEMPTION',
  DISCOUNT = 'DISCOUNT',
}

export class CreateExemptionDto {
  type?: ExemptionTypeDto;
  discountPercentage?: number;
  reason: string;
  fileUrl?: string;
  courseId?: string;
  tenantId?: string;
}
