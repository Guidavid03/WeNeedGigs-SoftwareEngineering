// ServicoCandidatura (ApplicationService). Iteration 3, 4.2 and 6.5: coordinates UC09 and UC11, including notifications, in a transaction (RNF08).
import { AgreementRepository } from '../../dataaccess/AgreementRepository';
import { ApplicationRepository } from '../../dataaccess/ApplicationRepository';
import { Transaction } from '../../dataaccess/Transaction';
import { ListingRepository } from '../../dataaccess/ListingRepository';
import { Listing } from '../entities/Listing';
import { NotificationType } from '../entities/NotificationType';
import { ApplicationData } from '../dtos/ApplicationData';
import { Agreement } from '../entities/Agreement';
import { Application } from '../entities/Application';
import { ApplicationState } from '../entities/ApplicationState';
import { Clock } from './Clock';
import { NotificationService } from './NotificationService';

export class ApplicationService {
  constructor(
    private readonly listingRepository: ListingRepository,
    private readonly applicationRepository: ApplicationRepository,
    private readonly agreementRepository: AgreementRepository,
    private readonly notificationService: NotificationService,
    private readonly clock: Clock,
    private readonly transaction: Transaction,
  ) {}

  /**
   * UC09 - Apresentar candidatura (registar, Figure 6). Returns true on success and false on error.
   * All checks precede any change, so a failed check leaves the system as it was.
   */
  register(username: string, data: ApplicationData): boolean {
    return this.inTransaction(() => {
      const now = this.clock.now();
      const listing = this.listingRepository.get(data.listingId);
      if (listing === null) return false;
      if (!listing.isOpen(now)) return false;
      if (this.applicationRepository.hasActive(username, data.listingId)) return false;

      const application = new Application(
        ApplicationState.PENDING,
        listing,
        username,
      );
      this.applicationRepository.insert(application);
      this.notifyOrFail(NotificationType.APPLICATION_RECEIVED, listing.getVenueUsername(), listing);
      return true;
    });
  }

  /**
   * UC11 - Aceitar candidatura (aceitar, Figure 10). Returns true on success and false on error.
   * Order: check, change states, record changes. The Venue must own the listing (RNF02).
   */
  accept(venueUsername: string, applicationId: number): boolean {
    return this.inTransaction(() => {
      const now = this.clock.now();
      const application = this.applicationRepository.get(applicationId);
      if (application === null) return false;

      const listing = application.getListing();
      if (listing.getVenueUsername() !== venueUsername) return false;
      if (!application.canBeAccepted(now)) return false;

      // Apply domain state transitions.
      application.accept();
      const agreement = new Agreement(application, now);
      listing.agree();
      const otherPending = this.applicationRepository.getOtherPending(application);
      otherPending.forEach((pending) => pending.suspend());

      // Persist the agreement and state changes.
      this.agreementRepository.insert(agreement);
      this.listingRepository.update(listing);
      this.applicationRepository.update([application, ...otherPending]);
      this.notifyOrFail(
        NotificationType.APPLICATION_ACCEPTED,
        application.getArtistUsername(),
        listing,
      );
      otherPending.forEach((pending) => {
        this.notifyOrFail(
          NotificationType.APPLICATIONS_SUSPENDED,
          pending.getArtistUsername(),
          listing,
        );
      });

      return true;
    });
  }

  /** Any failure rolls the transaction back and yields an error result (6.5). The error is logged so bugs stay visible. */
  private inTransaction(operation: () => boolean): boolean {
    try {
      return this.transaction.execute(operation);
    } catch (error) {
      console.error(error);
      return false;
    }
  }

  private notifyOrFail(type: NotificationType, recipient: string, listing: Listing): void {
    if (!this.notificationService.notify(type, recipient, listing)) {
      throw new Error(`Could not persist ${type} notification for ${recipient}`);
    }
  }
}
