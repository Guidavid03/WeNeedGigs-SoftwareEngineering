// RepositorioNotificacaoTeste (NotificationRepositoryTest). Iteration 3, 6.6: keeps notifications in memory for service scenarios.
import { NotificationData } from '../../src/domain/dtos/NotificationData';
import { Notification } from '../../src/domain/entities/Notification';
import { NotificationRepository } from '../../src/dataaccess/NotificationRepository';

export class NotificationRepositoryTest implements NotificationRepository {
  private readonly items: Notification[] = [];

  /** Exposes stored notifications to verify the complete set of side effects. */
  all(): Notification[] {
    return [...this.items];
  }

  insert(notification: Notification): number {
    this.items.push(notification);
    return this.items.length;
  }

  listForRecipient(username: string): NotificationData[] {
    return this.items
      .filter((notification) => notification.getRecipient() === username)
      .map((notification, index) => ({
        id: index + 1,
        type: notification.getType(),
        message: notification.getMessage(),
        createdAt: notification.getCreatedAt(),
        listingId: notification.getListing().getId(),
        listingTitle: notification.getListing().getTitle(),
      }));
  }
}
