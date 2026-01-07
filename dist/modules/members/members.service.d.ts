import { Repository } from 'typeorm';
import { Member } from './entities/member.entity';
import { CreateMemberDto } from './dto/create-member.dto';
import { UpdateMemberDto } from './dto/update-member.dto';
export declare class MembersService {
    private readonly memberRepository;
    constructor(memberRepository: Repository<Member>);
    create(createMemberDto: CreateMemberDto): Promise<Member>;
    findAll(): Promise<Member[]>;
    findOne(id: string): Promise<Member>;
    findByEmail(email: string): Promise<Member | null>;
    findByMembershipNumber(membershipNumber: string): Promise<Member | null>;
    search(query: string): Promise<Member[]>;
    update(id: string, updateMemberDto: UpdateMemberDto): Promise<Member>;
    remove(id: string): Promise<void>;
    updateBooksCount(id: string, increment: number): Promise<Member>;
    renewMembership(id: string, months?: number): Promise<Member>;
    getActiveMembers(): Promise<Member[]>;
}
