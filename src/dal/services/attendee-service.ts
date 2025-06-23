import { BaseService } from "./base-service";
import { AttendeeDTO } from "../dto/attendee.dto";
import { UpdateAttendeeDTO } from "../dto/attendee.dto";
import { AttendeeDocument, AttendeeDocumentToDTO } from "@/infrastructure/mongodb/models/attendee";
import { AttendeeRepository, attendeeRepository } from "../repositories/attendee-repository";
import { Attendee } from "@/infrastructure/mongodb/models/attendee";
import { ServiceError } from "@/dal/services/base-service";

export class AttendeeService extends BaseService<AttendeeDTO, UpdateAttendeeDTO, AttendeeDocument, (doc: AttendeeDocument) => AttendeeDTO, AttendeeRepository> {
    constructor() {
        super(Attendee, attendeeRepository, AttendeeDocumentToDTO);
    }

    async getAttendeeByPhoneNumber(phoneNumber: string): Promise<AttendeeDTO | null> {
        try {
            const attendee = await this.repository.findByPhoneNumber(phoneNumber);
            return attendee && attendee.length > 0 ? attendee[0] : null;
        } catch {
            throw new ServiceError('Failed to get attendee by phone number');
        }
    }
}

export const attendeeService = new AttendeeService();