import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from "class-validator";

import type { MedicationType } from "../../models/types/medication";
export default class UpdateMedicationDto {
  @IsOptional()
  @IsNumber({}, { message: "guideDogId must be a number" })
  @Min(1, { message: "guideDogId must be a positive integer" })
  guideDogId: number | undefined | null;
  @IsOptional()
  @IsNumber({}, { message: "userId must be a number" })
  @Min(1, { message: "userId must be a positive integer" })
  userId: number | null | undefined | null;
  @IsOptional()
  @IsString({ message: "manufacturer must be a string" })
  manufacturer: string | undefined | null;
  @IsOptional()
  @IsDateString({}, { message: "applicationDate must be a valid date string" })
  applicationDate: Date | undefined | null;
  @IsOptional()
  @IsDateString({}, { message: "expirationDate must be a valid date string" })
  expirationDate: Date | null | undefined | null;
  @IsOptional()
  @IsBoolean({ message: "isMandatory must be a boolean" })
  isMandatory: boolean | undefined | null;
  @IsOptional()
  @IsString({ message: "veterinarianCrmv must be a string" })
  veterinarianCrmv: string | undefined | null;
  @IsOptional()
  @IsString({ message: "veterinarianName must be a string" })
  veterinarianName: string | undefined | null;
  @IsOptional()
  @IsEnum(["VACCINE", "DEWORMER", "ANTIPARASITIC"], {
    message: "medicationType must be one of: VACCINE, DEWORMER, ANTIPARASITIC",
  })
  medicationType: MedicationType | undefined | null;
  @IsOptional()
  @IsString({ message: "name must be a string" })
  @MaxLength(100, { message: "name must be at most 100 characters long" })
  name?: string | null | undefined;

  constructor(
    guideDogId?: number | undefined | null,
    userId?: number | null | undefined | null,
    manufacturer?: string | undefined | null,
    applicationDate?: Date | undefined | null,
    expirationDate?: Date | null | undefined,
    isMandatory?: boolean | undefined | null,
    veterinarianCrmv?: string | undefined | null,
    veterinarianName?: string | undefined | null,
    medicationType?: MedicationType | undefined | null,
    name?: string | null | undefined,
  ) {
    this.guideDogId = guideDogId !== undefined ? guideDogId : null;
    this.userId = userId !== undefined ? userId : null;
    this.manufacturer = manufacturer !== undefined ? manufacturer : null;
    this.applicationDate =
      applicationDate !== undefined ? applicationDate : null;
    this.expirationDate = expirationDate !== undefined ? expirationDate : null;
    this.isMandatory = isMandatory !== undefined ? isMandatory : null;
    this.veterinarianCrmv =
      veterinarianCrmv !== undefined ? veterinarianCrmv : null;
    this.veterinarianName =
      veterinarianName !== undefined ? veterinarianName : null;
    this.medicationType = medicationType !== undefined ? medicationType : null;
    this.name = (typeof name === "string" ? name.trim() : name) ?? null;
  }
}
