export interface TicketHistory {
    ticketHistoryId: number;
    ticketId: number;
    title: string;
    priority: string;
    description: string;
    statusCRUD: string;
    name: string;
    email: string;
    status: string;
    dueDate: Date;
    createdDate: Date;
    updatedDate: Date;
    createdBy: string;
    updatedBy: string;
}