"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MembersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const member_entity_1 = require("./entities/member.entity");
let MembersService = class MembersService {
    constructor(memberRepository) {
        this.memberRepository = memberRepository;
    }
    async create(createMemberDto) {
        const existingMember = await this.findByEmail(createMemberDto.email);
        if (existingMember) {
            throw new common_1.ConflictException(`Member with email ${createMemberDto.email} already exists`);
        }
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
    async findAll() {
        return await this.memberRepository.find();
    }
    async findOne(id) {
        const member = await this.memberRepository.findOne({ where: { id } });
        if (!member) {
            throw new common_1.NotFoundException(`Member with ID ${id} not found`);
        }
        return member;
    }
    async findByEmail(email) {
        return await this.memberRepository.findOne({ where: { email } });
    }
    async findByMembershipNumber(membershipNumber) {
        return await this.memberRepository.findOne({ where: { membershipNumber } });
    }
    async search(query) {
        const lowerQuery = query.toLowerCase();
        return await this.memberRepository
            .createQueryBuilder('member')
            .where('LOWER(member.firstName) LIKE :query OR LOWER(member.lastName) LIKE :query OR LOWER(member.email) LIKE :query OR LOWER(member.membershipNumber) LIKE :query', { query: `%${lowerQuery}%` })
            .getMany();
    }
    async update(id, updateMemberDto) {
        const member = await this.findOne(id);
        if (updateMemberDto.email && updateMemberDto.email !== member.email) {
            const existingMember = await this.findByEmail(updateMemberDto.email);
            if (existingMember) {
                throw new common_1.ConflictException(`Member with email ${updateMemberDto.email} already exists`);
            }
        }
        if (updateMemberDto.membershipEndDate) {
            member.membershipEndDate = new Date(updateMemberDto.membershipEndDate);
        }
        Object.assign(member, updateMemberDto);
        return await this.memberRepository.save(member);
    }
    async remove(id) {
        const member = await this.findOne(id);
        if (member.currentBooksCount > 0) {
            throw new common_1.ConflictException('Cannot delete member with active loans');
        }
        await this.memberRepository.remove(member);
    }
    async updateBooksCount(id, increment) {
        const member = await this.findOne(id);
        const newCount = member.currentBooksCount + increment;
        if (newCount < 0) {
            throw new common_1.ConflictException('Books count cannot be negative');
        }
        if (newCount > member.maxBooksAllowed) {
            throw new common_1.ConflictException(`Member has reached maximum allowed books (${member.maxBooksAllowed})`);
        }
        member.currentBooksCount = newCount;
        return await this.memberRepository.save(member);
    }
    async renewMembership(id, months = 12) {
        const member = await this.findOne(id);
        const currentEnd = new Date(member.membershipEndDate);
        const newEnd = new Date(currentEnd);
        newEnd.setMonth(newEnd.getMonth() + months);
        member.membershipEndDate = newEnd;
        member.membershipStatus = member_entity_1.MembershipStatus.ACTIVE;
        return await this.memberRepository.save(member);
    }
    async getActiveMembers() {
        return await this.memberRepository.find({
            where: { membershipStatus: member_entity_1.MembershipStatus.ACTIVE },
        });
    }
};
exports.MembersService = MembersService;
exports.MembersService = MembersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(member_entity_1.Member)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], MembersService);
//# sourceMappingURL=members.service.js.map