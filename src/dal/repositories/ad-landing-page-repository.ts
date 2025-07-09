import { AdLandingPageDocument, AdLandingPageDocumentToDTO, AdLandingPageDTOToAdLandingPageDocument } from '@/infrastructure/mongodb/models/ad-landing-page';
import { BaseRepository } from './base-repository';
import { AdLandingPageDTO } from '@/dal/dto/ad-landing-page.dto';

export class AdLandingPageRepository extends BaseRepository<AdLandingPageDocument, AdLandingPageDTO, typeof AdLandingPageDocumentToDTO, typeof AdLandingPageDTOToAdLandingPageDocument> {
  constructor() {
    super('AdLandingPage', AdLandingPageDocumentToDTO, AdLandingPageDTOToAdLandingPageDocument);
  }

  async createAdLandingPage(data: AdLandingPageDTO): Promise<AdLandingPageDTO> {
    await this.ensureConnection();
    return this.create(data);
  }

  async updateAdLandingPage(id: string, data: Partial<AdLandingPageDTO>): Promise<AdLandingPageDTO | null> {
    await this.ensureConnection();
    return this.findOneAndUpdate({ _id: id }, data);
  }
}

export const adLandingPageRepository = new AdLandingPageRepository(); 