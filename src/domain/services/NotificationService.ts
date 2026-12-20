// ServicoNotificacao (NotificationService). Iteration 3, 4.4: creates and persists notifications for use-case events.
import { NotificationRepository } from '../../dataaccess/NotificationRepository';
import { NotificationData } from '../dtos/NotificationData';
import { Listing } from '../entities/Listing';
import { Notification } from '../entities/Notification';
import { NotificationType } from '../entities/NotificationType';
import { Clock } from './Clock';

export class NotificationService {
  constructor(
    private readonly notificationRepository: NotificationRepository,
    private readonly clock: Clock,
  ) {}

  notify(type: NotificationType, recipient: string, listing: Listing): boolean {
    const notification = new Notification(type, recipient, listing, this.clock.now());
    return this.notificationRepository.insert(notification) > 0;
  }

  listForRecipient(username: string): NotificationData[] {
    return this.notificationRepository.listForRecipient(username);
  }
}
