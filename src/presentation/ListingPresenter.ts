/** Apresentação (ListingPresenter; no direct equivalent in Iteration 3): serves listing search and Venue application queries. */
import { Request, Response } from 'express';
import { ConsultationService } from '../domain/services/ConsultationService';
import { slugify } from './slugify';

export class ListingPresenter {
  constructor(private readonly consultationService: ConsultationService) {}

  showSearch(request: Request, response: Response): void {
    const { username, accountType } = request.session;
    if (username === undefined || accountType === undefined) {
      response.redirect('/login');
      return;
    }

    response.render('listings', {
      username,
      accountType,
      listings: this.consultationService.listOpenListings().map((listing) => ({
        ...listing,
        venueSlug: slugify(listing.venueName),
        listingSlug: slugify(listing.title),
      })),
    });
  }

  showVenueApplications(request: Request, response: Response): void {
    const venueUsername = request.session.username!;
    const listingId = Number(request.params.id);
    const listing = Number.isInteger(listingId)
      ? this.consultationService.getVenueListingData(listingId, venueUsername)
      : null;

    if (listing === null || slugify(listing.venueName) !== String(request.params.venueSlug ?? '')) {
      response.status(404).send('Anúncio não encontrado.');
      return;
    }

    const acceptanceResult = request.query.acceptance;
    const acceptanceMessage = acceptanceResult === 'success'
      ? 'Candidatura aceite. O anúncio foi acordado.'
      : acceptanceResult === 'error'
        ? 'Não foi possível concluir a aceitação. Atualize a página e tente novamente.'
        : null;

    response.render('listingApplications', {
      venueUsername,
      listing,
      acceptanceMessage,
      acceptanceKind: acceptanceResult === 'success' ? 'success' : 'error',
      applications: this.consultationService.listApplicationsForListing(listingId, venueUsername),
    });
  }
}
