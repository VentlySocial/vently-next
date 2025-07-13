import 'server-only';

import { AdLandingPageModel, AdLandingPageDocument, AdLandingPageDocumentToDTO, AdLandingPageDTOToAdLandingPageDocument } from '@/infrastructure/mongodb/models/ad-landing-page';
import { BaseService, ServiceError } from '@/dal/services/base-service';
import { AdLandingPageDTO } from '../dto/ad-landing-page.dto';

export class AdLandingPageService extends BaseService<AdLandingPageDTO, AdLandingPageDocument, typeof AdLandingPageDocumentToDTO, typeof AdLandingPageDTOToAdLandingPageDocument> {
  constructor() {
    super(AdLandingPageModel, AdLandingPageDocumentToDTO, AdLandingPageDTOToAdLandingPageDocument);
  }

  async createAdLandingPage(data: AdLandingPageDTO): Promise<AdLandingPageDTO> {
    try {
      return await this.create(data);
    } catch (error) {
      console.error(error);
      throw new ServiceError('Failed to create AdLandingPage');
    }
  }

  async updateAdLandingPage(id: string, data: Partial<AdLandingPageDTO>): Promise<AdLandingPageDTO | null> {
    try {
      return await this.update(id, data as AdLandingPageDTO);
    } catch (error) {
      console.error(error);
      throw new ServiceError('Failed to update AdLandingPage');
    }
  }

  async findByPath(path: string): Promise<AdLandingPageDTO | null> {
    try {
      return await this.findOne({ path: `/${path}` });
    } catch (error) {
      console.error(error);
      throw new ServiceError('Failed to find AdLandingPage by path');
    }
  }

  async getAllAdLandingPages(): Promise<AdLandingPageDTO[]> {
    try {
      return await this.findAll();
    } catch (error) {
      console.error(error);
      throw new ServiceError('Failed to find all AdLandingPages');
    }
  }

  async deleteAdLandingPageById(id: string): Promise<void> {
    try {
      await this.deleteById(id);
    } catch (error) {
      console.error(error);
      throw new ServiceError('Failed to delete AdLandingPage by id');
    }
  }
}

export const adLandingPageService = new AdLandingPageService(); 