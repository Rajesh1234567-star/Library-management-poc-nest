import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export enum MembershipStatus {
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
  EXPIRED = 'expired',
}

@Entity('members')
@Index(['email'], { unique: true })
@Index(['membershipNumber'], { unique: true })
export class Member {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 50, unique: true })
  membershipNumber: string;

  @Column({ type: 'varchar', length: 100 })
  firstName: string;

  @Column({ type: 'varchar', length: 100 })
  lastName: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 50 })
  phone: string;

  @Column({ type: 'text' })
  address: string;

  @Column({
    type: 'enum',
    enum: MembershipStatus,
    default: MembershipStatus.ACTIVE,
  })
  membershipStatus: MembershipStatus;

  @Column({ type: 'timestamp' })
  membershipStartDate: Date;

  @Column({ type: 'timestamp' })
  membershipEndDate: Date;

  @Column({ type: 'int', default: 5 })
  maxBooksAllowed: number;

  @Column({ type: 'int', default: 0 })
  currentBooksCount: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  canBorrow(): boolean {
    return (
      this.membershipStatus === MembershipStatus.ACTIVE &&
      this.currentBooksCount < this.maxBooksAllowed &&
      new Date() <= this.membershipEndDate
    );
  }
}

