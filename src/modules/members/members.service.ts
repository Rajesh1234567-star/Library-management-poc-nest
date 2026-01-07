import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Member, MembershipStatus } from './entities/member.entity';
import { CreateMemberDto } from './dto/create-member.dto';
import { UpdateMemberDto } from './dto/update-member.dto';

@Injectable()
export class MembersService {
  constructor(
    @InjectRepository(Member)
    private readonly memberRepository: Repository<Member>,
  ) {}

  async create(createMemberDto: CreateMemberDto): Promise<Member> {
    // Check if email already exists
    const existingMember = await this.findByEmail(createMemberDto.email);
    if (existingMember) {
      throw new ConflictException(`Member with email ${createMemberDto.email} already exists`);
    }

    // Generate membership number
    const lastMember = await this.memberRepository
      .createQueryBuilder('member')
      .orderBy('member.membershipNumber', 'DESC')
      .getOne();

    let membershipCounter = 1000;
    if (lastMember && lastMember.membershipNumber) {
      const lastNumber = parseInt(lastMember.membershipNumber.replace('LIB', ''), 10);
      membershipCounter = lastNumber;
    }
    const membershipNumber = `LIB${membershipCounter + 1}`;

    const startDate = new Date();
    const endDate = createMemberDto.membershipEndDate
      ? new Date(createMemberDto.membershipEndDate)
      : new Date(startDate.getFullYear() + 1, startDate.getMonth(), startDate.getDate());

    const member = this.memberRepository.create({
      membershipNumber,
      firstName: createMemberDto.firstName,
      lastName: createMemberDto.lastName,
      email: createMemberDto.email,
      phone: createMemberDto.phone,
      address: createMemberDto.address,
      membershipStartDate: startDate,
      membershipEndDate: endDate,
      maxBooksAllowed: createMemberDto.maxBooksAllowed || 5,
    });

    return await this.memberRepository.save(member);
  }

  async findAll(): Promise<Member[]> {
    return await this.memberRepository.find();
  }

  async findOne(id: string): Promise<Member> {
    const member = await this.memberRepository.findOne({ where: { id } });
    if (!member) {
      throw new NotFoundException(`Member with ID ${id} not found`);
    }
    return member;
  }

  async findByEmail(email: string): Promise<Member | null> {
    return await this.memberRepository.findOne({ where: { email } });
  }

  async findByMembershipNumber(membershipNumber: string): Promise<Member | null> {
    return await this.memberRepository.findOne({ where: { membershipNumber } });
  }

  async search(query: string): Promise<Member[]> {
    const lowerQuery = query.toLowerCase();
    return await this.memberRepository
      .createQueryBuilder('member')
      .where(
        'LOWER(member.firstName) LIKE :query OR LOWER(member.lastName) LIKE :query OR LOWER(member.email) LIKE :query OR LOWER(member.membershipNumber) LIKE :query',
        { query: `%${lowerQuery}%` },
      )
      .getMany();
  }

  async update(id: string, updateMemberDto: UpdateMemberDto): Promise<Member> {
    const member = await this.findOne(id);

    // If email is being updated, check for conflicts
    if (updateMemberDto.email && updateMemberDto.email !== member.email) {
      const existingMember = await this.findByEmail(updateMemberDto.email);
      if (existingMember) {
        throw new ConflictException(`Member with email ${updateMemberDto.email} already exists`);
      }
    }

    if (updateMemberDto.membershipEndDate) {
      member.membershipEndDate = new Date(updateMemberDto.membershipEndDate);
    }

    Object.assign(member, updateMemberDto);
    return await this.memberRepository.save(member);
  }

  async remove(id: string): Promise<void> {
    const member = await this.findOne(id);
    if (member.currentBooksCount > 0) {
      throw new ConflictException('Cannot delete member with active loans');
    }
    await this.memberRepository.remove(member);
  }

  async updateBooksCount(id: string, increment: number): Promise<Member> {
    const member = await this.findOne(id);
    const newCount = member.currentBooksCount + increment;

    if (newCount < 0) {
      throw new ConflictException('Books count cannot be negative');
    }
    if (newCount > member.maxBooksAllowed) {
      throw new ConflictException(
        `Member has reached maximum allowed books (${member.maxBooksAllowed})`,
      );
    }

    member.currentBooksCount = newCount;
    return await this.memberRepository.save(member);
  }

  async renewMembership(id: string, months: number = 12): Promise<Member> {
    const member = await this.findOne(id);
    const currentEnd = new Date(member.membershipEndDate);
    const newEnd = new Date(currentEnd);
    newEnd.setMonth(newEnd.getMonth() + months);

    member.membershipEndDate = newEnd;
    member.membershipStatus = MembershipStatus.ACTIVE;
    return await this.memberRepository.save(member);
  }

  async getActiveMembers(): Promise<Member[]> {
    return await this.memberRepository.find({
      where: { membershipStatus: MembershipStatus.ACTIVE },
    });
  }
}
