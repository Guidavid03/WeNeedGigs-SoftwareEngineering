// DadosNotificacao (NotificationData). Iteration 3, 4.4: data shown in the notification menu.
import { NotificationType } from '../entities/NotificationType';

export type NotificationData = {
  readonly id: number;
  readonly type: NotificationType;
  readonly message: string;
  readonly createdAt: Date;
  readonly listingId: number;
  readonly listingTitle: string;
};
