import { PartialType } from '@nestjs/mapped-types';
import { IsEnum, IsOptional } from 'class-validator';
import { CreateMemberDto } from './create-member.dto';
import { MembershipStatus } from '../entities/member.entity';

export class UpdateMemberDto extends PartialType(CreateMemberDto) {
  @IsEnum(MembershipStatus)
  @IsOptional()
  membershipStatus?: MembershipStatus;
}

