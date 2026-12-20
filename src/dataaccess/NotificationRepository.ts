// RepositorioNotificacao (NotificationRepository). Iteration 3, 4.4 and Figure 15: persists and reads notifications.
import { NotificationData } from '../domain/dtos/NotificationData';
import { Notification } from '../domain/entities/Notification';

export interface NotificationRepository {
  insert(notification: Notification): number;
  listForRecipient(username: string): NotificationData[];
}
