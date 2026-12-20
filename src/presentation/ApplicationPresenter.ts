// ApresentadorCandidatura (ApplicationPresenter). Iteration 3, 4.1 and 6.2: handles UC09 on the web.
import { Request, Response } from 'express';
import { ListingData } from '../domain/dtos/ListingData';
import { ApplicationService } from '../domain/services/ApplicationService';
import { ConsultationService } from '../domain/services/ConsultationService';
import { slugify } from './slugify';

export class ApplicationPresenter {
  // A single instance shared by all users; it keeps no state between requests (6.2).
  constructor(
    private readonly applicationService: ApplicationService,
    private readonly consultationService: ConsultationService,
  ) {}

  /** Iniciar (start). GET /listings/:venueSlug/:listingSlug renders the application form. */
  start(request: Request, response: Response): void {
    if (request.session.username === undefined || request.session.accountType === undefined) {
      response.redirect('/login');
      return;
    }
    const listing = this.findListing(request);
    if (listing === null) {
      response.status(404).send('Anúncio não encontrado.');
      return;
    }
    response.render('application', this.viewData(request, listing, null));
  }

  /**
   * Confirmar (confirm). POST /listings/:venueSlug/:listingSlug validates the body, builds ApplicationData,
   * and calls the service. Success: Post/Redirect/Get; error: the form again with the message.
   */
  confirm(request: Request, response: Response): void {
    const listing = this.findListing(request);
    if (listing === null) {
      response.status(404).send('Anúncio não encontrado.');
      return;
    }

    // The route middleware guarantees an authenticated session here.
    const username = request.session.username!;
    const succeeded = this.applicationService.register(username, { listingId: listing.id });
    if (succeeded) {
      request.session.flash = 'Candidatura apresentada com sucesso.';
      response.redirect('/');
      return;
    }
    response.status(400).render('application', this.viewData(
      request,
      listing,
      'Não foi possível concluir a candidatura. Atualize a página e tente novamente.',
    ));
  }

  private findListing(request: Request): ListingData | null {
    const venueSlug = ApplicationPresenter.routeSegment(request.params.venueSlug);
    const listingSlug = ApplicationPresenter.routeSegment(request.params.listingSlug);
    if (request.method === 'POST') {
      const id = Number(request.body?.listingId);
      const listing = Number.isInteger(id) ? this.consultationService.getListingData(id) : null;
      return listing !== null && this.matchesPath(listing, venueSlug, listingSlug) ? listing : null;
    }

    return this.consultationService.listOpenListings().find(
      (listing) => this.matchesPath(listing, venueSlug, listingSlug),
    ) ?? null;
  }

  private viewData(request: Request, listing: ListingData, message: string | null) {
    const accountType = request.session.accountType!;
    const existingApplication = accountType === 'ARTIST'
      ? this.consultationService.listArtistApplications(request.session.username!)
        .find((application) => application.listingId === listing.id && application.state !== 'CLOSED') ?? null
      : null;
    const canApply = accountType === 'ARTIST' && existingApplication === null &&
      this.consultationService.listOpenListings().some((openListing) => openListing.id === listing.id);
    return {
      username: request.session.username!,
      accountType,
      listing,
      venueSlug: slugify(listing.venueName),
      listingSlug: slugify(listing.title),
      canApply,
      existingApplication,
      message,
      kind: 'error',
    };
  }

  private matchesPath(listing: ListingData, venueSlug: string, listingSlug: string): boolean {
    return slugify(listing.venueName) === venueSlug && slugify(listing.title) === listingSlug;
  }

  private static routeSegment(value: string | string[] | undefined): string {
    return Array.isArray(value) ? value[0] ?? '' : value ?? '';
  }

}
