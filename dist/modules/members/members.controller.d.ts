import { MembersService } from './members.service';
import { CreateMemberDto } from './dto/create-member.dto';
import { UpdateMemberDto } from './dto/update-member.dto';
export declare class MembersController {
    private readonly membersService;
    constructor(membersService: MembersService);
    create(createMemberDto: CreateMemberDto): Promise<import(".").Member>;
    findAll(search?: string): Promise<import(".").Member[]>;
    getActiveMembers(): Promise<import(".").Member[]>;
    findOne(id: string): Promise<import(".").Member>;
    update(id: string, updateMemberDto: UpdateMemberDto): Promise<import(".").Member>;
    renewMembership(id: string, months?: string): Promise<import(".").Member>;
    remove(id: string): void;
}
