export declare enum MembershipStatus {
    ACTIVE = "active",
    SUSPENDED = "suspended",
    EXPIRED = "expired"
}
export declare class Member {
    id: string;
    membershipNumber: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    address: string;
    membershipStatus: MembershipStatus;
    membershipStartDate: Date;
    membershipEndDate: Date;
    maxBooksAllowed: number;
    currentBooksCount: number;
    createdAt: Date;
    updatedAt: Date;
    get fullName(): string;
    canBorrow(): boolean;
}
