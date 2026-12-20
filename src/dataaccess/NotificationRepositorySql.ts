// RepositorioNotificacaoSQL (NotificationRepositorySql). Iteration 3, 6.3 and Figure 22: stores notifications in SQLite.
import Database from 'better-sqlite3';
import { NotificationData } from '../domain/dtos/NotificationData';
import { Notification } from '../domain/entities/Notification';
import { NotificationType } from '../domain/entities/NotificationType';
import { NotificationRepository } from './NotificationRepository';

type NotificationRow = {
  id: number;
  type: string;
  message: string;
  created_at: string;
  listing_id: number;
  listing_title: string;
};

export class NotificationRepositorySql implements NotificationRepository {
  constructor(private readonly db: Database.Database) {}

  insert(notification: Notification): number {
    const result = this.db.prepare(`
      INSERT INTO notification (type, recipient, message, created_at, listing_id)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      notification.getType(),
      notification.getRecipient(),
      notification.getMessage(),
      notification.getCreatedAt().toISOString(),
      notification.getListing().getId(),
    );
    return Number(result.lastInsertRowid);
  }

  listForRecipient(username: string): NotificationData[] {
    const rows = this.db.prepare(`
      SELECT n.id, n.type, n.message, n.created_at, n.listing_id, l.title AS listing_title
      FROM notification n
      JOIN listing l ON l.id = n.listing_id
      WHERE n.recipient = ?
      ORDER BY n.created_at DESC, n.id DESC
      LIMIT 20
    `).all(username) as NotificationRow[];

    return rows.map((row) => ({
      id: row.id,
      type: row.type as NotificationType,
      message: row.message,
      createdAt: new Date(row.created_at),
      listingId: row.listing_id,
      listingTitle: row.listing_title,
    }));
  }
}
