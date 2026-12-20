import { describe, expect, it } from 'vitest';
import { Application } from '../src/domain/entities/Application';
import { ApplicationState } from '../src/domain/entities/ApplicationState';
import { ListingState } from '../src/domain/entities/ListingState';
import { NotificationType } from '../src/domain/entities/NotificationType';
import { LISTING_ID, NOW, Scenario, VENUE } from './simulators/Scenario';

describe('Notifications for UC09 and UC11', () => {
  it('notifies the venue when an application is registered', () => {
    const scenario = new Scenario();
    scenario.createListing();

    expect(scenario.service.register('artistA', { listingId: LISTING_ID })).toBe(true);

    expect(scenario.notificationRepository.listForRecipient(VENUE)).toEqual([
      expect.objectContaining({
        type: NotificationType.APPLICATION_RECEIVED,
        listingId: LISTING_ID,
        createdAt: NOW,
      }),
    ]);
    expect(scenario.notificationRepository.listForRecipient('artistA')).toHaveLength(0);
  });

  it('notifies the accepted artist and each artist whose application is suspended', () => {
    const scenario = new Scenario();
    const listing = scenario.createListing();
    const acceptedId = scenario.applicationRepository.insert(
      new Application(ApplicationState.PENDING, listing, 'artistA'),
    );
    scenario.applicationRepository.insert(new Application(ApplicationState.PENDING, listing, 'artistB'));
    scenario.applicationRepository.insert(new Application(ApplicationState.PENDING, listing, 'artistC'));

    expect(scenario.service.accept(VENUE, acceptedId)).toBe(true);

    expect(scenario.notificationRepository.listForRecipient('artistA')).toEqual([
      expect.objectContaining({ type: NotificationType.APPLICATION_ACCEPTED, listingId: LISTING_ID }),
    ]);
    for (const artist of ['artistB', 'artistC']) {
      expect(scenario.notificationRepository.listForRecipient(artist)).toEqual([
        expect.objectContaining({ type: NotificationType.APPLICATIONS_SUSPENDED, listingId: LISTING_ID }),
      ]);
    }
    expect(scenario.notificationRepository.listForRecipient(VENUE)).toHaveLength(0);
  });

  it('does not notify again when a duplicate registration or acceptance is refused', () => {
    const scenario = new Scenario();
    scenario.createListing();
    expect(scenario.service.register('artistA', { listingId: LISTING_ID })).toBe(true);
    const applicationId = scenario.applicationRepository.all()[0].getId();
    expect(scenario.service.register('artistA', { listingId: LISTING_ID })).toBe(false);
    expect(scenario.notificationRepository.listForRecipient(VENUE)).toHaveLength(1);

    expect(scenario.service.accept(VENUE, applicationId)).toBe(true);
    expect(scenario.service.accept(VENUE, applicationId)).toBe(false);
    expect(scenario.notificationRepository.listForRecipient('artistA')).toHaveLength(1);
  });

  it('does not notify when the deadline has been reached', () => {
    const scenario = new Scenario();
    const listing = scenario.createListing({ state: ListingState.OPEN });
    const id = scenario.applicationRepository.insert(
      new Application(ApplicationState.PENDING, listing, 'artistA'),
    );
    scenario.clock.set(listing.deadline());

    expect(scenario.service.register('artistB', { listingId: LISTING_ID })).toBe(false);
    expect(scenario.service.accept(VENUE, id)).toBe(false);
    for (const recipient of [VENUE, 'artistA', 'artistB']) {
      expect(scenario.notificationRepository.listForRecipient(recipient)).toHaveLength(0);
    }
  });

  it('does not notify when another venue attempts to accept the application', () => {
    const scenario = new Scenario();
    const listing = scenario.createListing();
    const id = scenario.applicationRepository.insert(
      new Application(ApplicationState.PENDING, listing, 'artistA'),
    );

    expect(scenario.service.accept('otherVenue', id)).toBe(false);
    for (const recipient of [VENUE, 'otherVenue', 'artistA']) {
      expect(scenario.notificationRepository.listForRecipient(recipient)).toHaveLength(0);
    }
    expect(scenario.applicationRepository.get(id)!.getState()).toBe(ApplicationState.PENDING);
    expect(listing.getState()).toBe(ListingState.OPEN);
  });

  it('notifies when registration happens one millisecond before the deadline', () => {
    const scenario = new Scenario();
    const listing = scenario.createListing();
    scenario.clock.set(new Date(listing.deadline().getTime() - 1));

    expect(scenario.service.register('artistA', { listingId: LISTING_ID })).toBe(true);
    expect(scenario.notificationRepository.listForRecipient(VENUE)).toEqual([
      expect.objectContaining({ type: NotificationType.APPLICATION_RECEIVED, listingId: LISTING_ID }),
    ]);
  });

  it('only notifies the accepted artist when there are no other pending applications', () => {
    const scenario = new Scenario();
    const listing = scenario.createListing();
    const id = scenario.applicationRepository.insert(
      new Application(ApplicationState.PENDING, listing, 'artistA'),
    );

    expect(scenario.service.accept(VENUE, id)).toBe(true);
    expect(scenario.notificationRepository.listForRecipient('artistA')).toEqual([
      expect.objectContaining({ type: NotificationType.APPLICATION_ACCEPTED, listingId: LISTING_ID }),
    ]);
    expect(scenario.notificationRepository.listForRecipient(VENUE)).toHaveLength(0);
    expect(scenario.notificationRepository.all().map((notification) => notification.getType()))
      .toEqual([NotificationType.APPLICATION_ACCEPTED]);
  });
});
