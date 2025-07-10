import 'server-only';

import { adLandingPageRepository, AdLandingPageRepository } from '../repositories/ad-landing-page-repository';
import { AdLandingPageModel, AdLandingPageDocument, AdLandingPageDocumentToDTO, AdLandingPageDTOToAdLandingPageDocument } from '@/infrastructure/mongodb/models/ad-landing-page';
import { BaseService, ServiceError } from '@/dal/services/base-service';
import { AdLandingPageDTO } from '../dto/ad-landing-page.dto';

export class AdLandingPageService extends BaseService<AdLandingPageDTO, AdLandingPageDocument, (doc: AdLandingPageDocument) => AdLandingPageDTO, typeof AdLandingPageDTOToAdLandingPageDocument, AdLandingPageRepository> {
  constructor() {
    super(AdLandingPageModel, adLandingPageRepository, AdLandingPageDocumentToDTO, AdLandingPageDTOToAdLandingPageDocument);
  }

  async createAdLandingPage(data: AdLandingPageDTO): Promise<AdLandingPageDTO> {
    try {
      return await this.repository.createAdLandingPage(data);
    } catch (error) {
      console.error(error);
      throw new ServiceError('Failed to create AdLandingPage');
    }
  }

  async updateAdLandingPage(id: string, data: Partial<AdLandingPageDTO>): Promise<AdLandingPageDTO | null> {
    try {
      return await this.repository.updateAdLandingPage(id, data);
    } catch (error) {
      console.error(error);
      throw new ServiceError('Failed to update AdLandingPage');
    }
  }

  async findByPath(path: string): Promise<AdLandingPageDTO | null> {
    try {
      return await this.repository.findOne({ path: `/${path}` });
    } catch (error) {
      console.error(error);
      throw new ServiceError('Failed to find AdLandingPage by path');
    }
  }

  async findAll(): Promise<AdLandingPageDTO[]> {
    try {
      return await this.repository.findAll();
    } catch (error) {
      console.error(error);
      throw new ServiceError('Failed to find all AdLandingPages');
    }
  }

  async deleteById(id: string): Promise<void> {
    try {
      await this.repository.deleteById(id);
    } catch (error) {
      console.error(error);
      throw new ServiceError('Failed to delete AdLandingPage by id');
    }
  }
}

export const adLandingPageService = new AdLandingPageService(); 