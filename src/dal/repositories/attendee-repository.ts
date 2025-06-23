import { Attendee, AttendeeDocument } from "@/infrastructure/mongodb/models/attendee";
import { BaseRepository } from "./base-repository";
import { AttendeeDTO, UpdateAttendeeDTO } from "../dto/attendee.dto";
import { AttendeeDocumentToDTO } from "@/infrastructure/mongodb/models/attendee";

export class AttendeeRepository extends BaseRepository<AttendeeDocument, AttendeeDTO, UpdateAttendeeDTO, typeof AttendeeDocumentToDTO> {
    constructor() {
        super(Attendee, AttendeeDocumentToDTO);
    }

    //READ OPERATIONS
    /**
     * Find an attendee by phone number
     * @param phoneNumber - The phone number of the attendee to find
     * @returns The attendee found
     */
    async findByPhoneNumber(phoneNumber: string): Promise<AttendeeDTO[]> {
        await this.ensureConnection();
        return this.find({phone_number: phoneNumber});
    }
}

export const attendeeRepository = new AttendeeRepository();