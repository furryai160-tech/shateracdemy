export enum RequestStatusDto {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export class UpdateExemptionStatusDto {
  status: RequestStatusDto;
  teacherNotes?: string;
  autoEnroll?: boolean;
  grantWalletCredit?: number;
}
