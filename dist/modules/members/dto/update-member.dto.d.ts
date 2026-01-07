import { CreateMemberDto } from './create-member.dto';
import { MembershipStatus } from '../entities/member.entity';
declare const UpdateMemberDto_base: import("@nestjs/mapped-types").MappedType<Partial<CreateMemberDto>>;
export declare class UpdateMemberDto extends UpdateMemberDto_base {
    membershipStatus?: MembershipStatus;
}
export {};
