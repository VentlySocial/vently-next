import 'server-only'

import { BaseService, NotFoundError, ServiceError } from '@/dal/services/base-service';
import { Report, ReportDocument } from '@/infrastructure/mongodb/models/mobile/reports';
import { HydratedDocument } from 'mongoose';
import { MobileReportDTO } from '@/dal/dto/mobile-report.dto';

function ReportDocumentToDTO(doc: ReportDocument): MobileReportDTO {
    return {
        id: doc._id?.toString(),
        user_id: doc.user_id,
        report_type: doc.report_type as MobileReportDTO['report_type'],
        entity_id: doc.entity_id,
        comment: doc.comment,
        status: doc.status as MobileReportDTO['status'],
        created_at: doc.created_at,
        updated_at: doc.updated_at,
    }
}

function ReportDTOToDocument(dto: MobileReportDTO): HydratedDocument<ReportDocument> {
    const model = new Report({
        _id: dto.id,
        user_id: dto.user_id,
        report_type: dto.report_type,
        entity_id: dto.entity_id,
        comment: dto.comment,
        status: dto.status,
    });
    return model as unknown as HydratedDocument<ReportDocument>;
}

export class ReportService extends BaseService<MobileReportDTO, ReportDocument, typeof ReportDocumentToDTO, typeof ReportDTOToDocument> {
    constructor() {
        super(Report, ReportDocumentToDTO, ReportDTOToDocument);
    }

    async createReport(data: MobileReportDTO): Promise<MobileReportDTO> {
        try {
            return await this.create(data);
        } catch (error) {
            console.error('Failed to create report', error);
            throw new ServiceError('Failed to create report');
        }
    }

    async getReportById(id: string): Promise<MobileReportDTO | null> {
        try {
            return await this.findById(id);
        } catch (error) {
            console.error('Failed to get report by ID', error);
            throw new ServiceError('Failed to get report by ID');
        }
    }

    async getReportsForEntity(entity_id: string): Promise<MobileReportDTO[]> {
        try {
            return await this.find({ entity_id });
        } catch (error) {
            console.error('Failed to get reports for entity', error);
            throw new ServiceError('Failed to get reports for entity');
        }
    }

    async getReportsForUser(user_id: string): Promise<MobileReportDTO[]> {
        try {
            return await this.find({ user_id });
        } catch (error) {
            console.error('Failed to get reports for user', error);
            throw new ServiceError('Failed to get reports for user');
        }
    }

    async updateReportStatus(id: string, status: MobileReportDTO['status']): Promise<MobileReportDTO> {
        try {
            const updated = await this.update(id, { status });
            if (!updated) throw new NotFoundError('Report', id);
            return updated;
        } catch (error) {
            if (error instanceof ServiceError) throw error;
            console.error('Failed to update report status', error);
            throw new ServiceError('Failed to update report status');
        }
    }

    async deleteReport(id: string): Promise<void> {
        try {
            await this.deleteById(id);
        } catch (error) {
            if (error instanceof ServiceError) throw error;
            console.error('Failed to delete report', error);
            throw new ServiceError('Failed to delete report');
        }
    }
}

export const reportService = new ReportService();


