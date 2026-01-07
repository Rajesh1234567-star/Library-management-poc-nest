import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Book } from '../../books/entities/book.entity';
import { Member } from '../../members/entities/member.entity';

export enum LoanStatus {
  ACTIVE = 'active',
  RETURNED = 'returned',
  OVERDUE = 'overdue',
}

@Entity('loans')
@Index(['bookId'])
@Index(['memberId'])
@Index(['status'])
export class Loan {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  bookId: string;

  @Column({ type: 'uuid' })
  memberId: string;

  @ManyToOne(() => Book)
  @JoinColumn({ name: 'bookId' })
  book: Book;

  @ManyToOne(() => Member)
  @JoinColumn({ name: 'memberId' })
  member: Member;

  @Column({ type: 'varchar', length: 255 })
  bookTitle: string;

  @Column({ type: 'varchar', length: 255 })
  memberName: string;

  @Column({ type: 'timestamp' })
  loanDate: Date;

  @Column({ type: 'timestamp' })
  dueDate: Date;

  @Column({ type: 'timestamp', nullable: true })
  returnDate?: Date;

  @Column({
    type: 'enum',
    enum: LoanStatus,
    default: LoanStatus.ACTIVE,
  })
  status: LoanStatus;

  @Column({ type: 'int', default: 0 })
  renewalCount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  fine: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  isOverdue(): boolean {
    if (this.status === LoanStatus.RETURNED) {
      return false;
    }
    return new Date() > this.dueDate;
  }

  calculateFine(finePerDay: number = 0.5): number {
    if (!this.isOverdue()) {
      return 0;
    }
    const today = new Date();
    const diffTime = today.getTime() - this.dueDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays * finePerDay;
  }
}

