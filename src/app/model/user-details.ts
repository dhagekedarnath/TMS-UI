export interface UserDetails {
    userId: number;
    role:string;
    name: string;
    email: string;
    password: string;
    createdDate: Date;
    updatedDate: Date;
    isDeleted: boolean;
    token: string;// optional token property for login response
}