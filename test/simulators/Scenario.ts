// preparar (Scenario; Figure 25). Iteration 3, 6.6: builds the service with simulated repositories, a fixed clock, and a simulated transaction.
import { ApplicationService } from '../../src/domain/services/ApplicationService';
import { Listing } from '../../src/domain/entities/Listing';
import { ListingState } from '../../src/domain/entities/ListingState';
import { AgreementRepositoryTest } from './AgreementRepositoryTest';
import { ApplicationRepositoryTest } from './ApplicationRepositoryTest';
import { FixedClock } from './FixedClock';
import { ListingRepositoryTest } from './ListingRepositoryTest';
import { NotificationRepositoryTest } from './NotificationRepositoryTest';
import { TestTransaction } from './TestTransaction';
import { NotificationService } from '../../src/domain/services/NotificationService';

export const NOW = new Date('2026-12-01T10:00:00Z');
/** Fixed test date: the deadline is one week before the 2026-12-20 performance. */
export const GIG_STARTS_AT = new Date('2026-12-20T21:00:00Z');
export const VENUE = 'venue1';
export const LISTING_ID = 1;

export class Scenario {
  readonly clock = new FixedClock(NOW);
  readonly listingRepository = new ListingRepositoryTest();
  readonly applicationRepository = new ApplicationRepositoryTest();
  readonly agreementRepository = new AgreementRepositoryTest();
  readonly notificationRepository = new NotificationRepositoryTest();
  readonly notificationService = new NotificationService(this.notificationRepository, this.clock);
  readonly service: ApplicationService;

  constructor() {
    this.service = new ApplicationService(
      this.listingRepository,
      this.applicationRepository,
      this.agreementRepository,
      this.notificationService,
      this.clock,
      new TestTransaction(),
    );
  }

  createListing(
    options: { state?: ListingState; allowsCounterOffer?: boolean } = {},
  ): Listing {
    const listing = new Listing(
      LISTING_ID,
      options.state ?? ListingState.OPEN,
      GIG_STARTS_AT,
      options.allowsCounterOffer ?? false,
      VENUE,
    );
    this.listingRepository.insert(listing);
    return listing;
  }
}
