// Notificacao (Notification). Iteration 3, 2.1 and 4.4: a message addressed to a user and linked to a listing.
import { Listing } from './Listing';
import { NotificationType } from './NotificationType';

export class Notification {
  private readonly message: string;

  constructor(
    private readonly type: NotificationType,
    private readonly recipient: string,
    private readonly listing: Listing,
    private readonly createdAt: Date,
  ) {
    this.message = Notification.buildMessage(type, listing);
  }

  getType(): NotificationType {
    return this.type;
  }

  getRecipient(): string {
    return this.recipient;
  }

  getListing(): Listing {
    return this.listing;
  }

  getMessage(): string {
    return this.message;
  }

  getCreatedAt(): Date {
    return this.createdAt;
  }

  private static buildMessage(type: NotificationType, listing: Listing): string {
    const title = `«${listing.getTitle()}»`;
    switch (type) {
      case NotificationType.APPLICATION_RECEIVED:
        return `O anúncio ${title} recebeu uma nova candidatura.`;
      case NotificationType.APPLICATION_ACCEPTED:
        return `A sua candidatura ao anúncio ${title} foi aceite.`;
      case NotificationType.APPLICATIONS_SUSPENDED:
        return `A sua candidatura ao anúncio ${title} foi suspensa após a aceitação de outra candidatura.`;
      case NotificationType.AGREEMENT_CANCELLED:
        return `O acordo relativo ao anúncio ${title} foi cancelado.`;
      case NotificationType.REVIEWS_AVAILABLE:
        return `Já pode avaliar a atuação do anúncio ${title}.`;
      case NotificationType.REVIEW_REMINDER:
        return `Não se esqueça de avaliar a atuação do anúncio ${title}.`;
      default:
        throw new Error(`Unsupported notification type: ${type}`);
    }
  }
}
