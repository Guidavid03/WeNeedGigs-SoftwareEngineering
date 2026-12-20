// No direct equivalent in Iteration 3: creates the demonstration accounts, listings, applications, and agreements used during development.
import bcrypt from 'bcrypt';
import Database from 'better-sqlite3';
import { ApplicationState } from '../domain/entities/ApplicationState';
import { ListingState } from '../domain/entities/ListingState';

export const DEMO_PASSWORD = 'password';
const DAY_MS = 24 * 60 * 60 * 1000;

const venues = [
  { username: 'venue1', name: 'Bar do Porto' },
  { username: 'venue2', name: 'Caf\u00e9 Central' },
  { username: 'venue3', name: 'Casa do Largo' },
  { username: 'venue4', name: 'Clube Aurora' },
  { username: 'venue5', name: 'Ponto de Encontro' },
] as const;

const artists = [
  { username: 'artist1', name: 'The Blue Notes' },
  { username: 'artist2', name: 'DJ Mar\u00e9s' },
  { username: 'artist3', name: 'Maria Silva' },
  { username: 'artist4', name: 'Trio Atl\u00e2ntico' },
  { username: 'artist5', name: 'Luz de Maio' },
  { username: 'artist6', name: 'Os Ventos' },
  { username: 'artist7', name: 'Ritmo Local' },
  { username: 'artist8', name: 'Noite El\u00e9trica' },
] as const;

type ListingSeed = {
  title: string;
  description: string;
  location: string;
  payment: number;
  daysFromNow: number;
  durationHours: number;
  allowsCounterOffer: boolean;
  genres: string[];
  numberElements: number | null;
  material: string | null;
  venueUsername: string;
  state: ListingState;
};

const listings: ListingSeed[] = [
  { title: 'Noite de jazz', description: 'Um trio de jazz para acompanhar o jantar e criar um ambiente intimista.', location: 'Porto', payment: 120, daysFromNow: 18, durationHours: 2, allowsCounterOffer: false, genres: ['Jazz', 'Blues'], numberElements: 3, material: 'Sistema de som do espaço', venueUsername: 'venue1', state: ListingState.OPEN },
  { title: 'Sexta de DJ set', description: 'DJ set de música eletrónica para a noite de sexta-feira.', location: 'Porto', payment: 80, daysFromNow: 24, durationHours: 3, allowsCounterOffer: false, genres: ['Eletrónica', 'House'], numberElements: null, material: 'Controlador e computador do artista', venueUsername: 'venue1', state: ListingState.OPEN },
  { title: 'Blues ao vivo', description: 'Concerto de blues com repertório original e versões clássicas.', location: 'Porto', payment: 135, daysFromNow: 31, durationHours: 2, allowsCounterOffer: false, genres: ['Blues', 'Rock'], numberElements: 4, material: null, venueUsername: 'venue1', state: ListingState.OPEN },
  { title: 'Concerto intimista', description: 'Atuação acústica em formato reduzido.', location: 'Porto', payment: 110, daysFromNow: 38, durationHours: 2, allowsCounterOffer: false, genres: ['Acústica', 'Cantautor'], numberElements: 2, material: 'Dois microfones', venueUsername: 'venue1', state: ListingState.OPEN },
  { title: 'Sunset acústico', description: 'Música ao vivo no terraço durante o pôr do sol.', location: 'Lisboa', payment: 150, daysFromNow: 45, durationHours: 2, allowsCounterOffer: false, genres: ['Acústica', 'Pop'], numberElements: 2, material: 'Sistema de som do espaço', venueUsername: 'venue2', state: ListingState.OPEN },
  { title: 'Fado no pátio', description: 'Noite de fado tradicional no pátio interior do café.', location: 'Lisboa', payment: 180, daysFromNow: 52, durationHours: 2, allowsCounterOffer: false, genres: ['Fado'], numberElements: 3, material: 'Aparelhagem do espaço', venueUsername: 'venue2', state: ListingState.OPEN },
  { title: 'Indie de sábado', description: 'Banda de indie rock para a programação de sábado.', location: 'Lisboa', payment: 160, daysFromNow: 59, durationHours: 2, allowsCounterOffer: false, genres: ['Indie', 'Rock'], numberElements: 4, material: 'Bateria e amplificadores do espaço', venueUsername: 'venue2', state: ListingState.OPEN },
  { title: 'Noite de covers', description: 'Repertório de covers conhecidos para uma noite animada.', location: 'Lisboa', payment: 100, daysFromNow: 66, durationHours: 2, allowsCounterOffer: false, genres: ['Pop', 'Rock'], numberElements: 3, material: null, venueUsername: 'venue2', state: ListingState.OPEN },
  { title: 'Jazz de domingo', description: 'Concerto de jazz ao final da tarde, em formato de quarteto.', location: 'Matosinhos', payment: 125, daysFromNow: 73, durationHours: 2, allowsCounterOffer: false, genres: ['Jazz'], numberElements: 4, material: 'Sistema de som do espaço', venueUsername: 'venue3', state: ListingState.OPEN },
  { title: 'Música no jardim', description: 'Atuação ao ar livre para acompanhar o brunch de domingo.', location: 'Matosinhos', payment: 140, daysFromNow: 80, durationHours: 2, allowsCounterOffer: false, genres: ['Soul', 'Acústica'], numberElements: 2, material: 'Extensão elétrica disponível', venueUsername: 'venue3', state: ListingState.OPEN },
  { title: 'Rock ao vivo', description: 'Concerto de rock com repertório original.', location: 'Matosinhos', payment: 200, daysFromNow: 87, durationHours: 2, allowsCounterOffer: false, genres: ['Rock', 'Metal'], numberElements: 5, material: 'Bateria e amplificadores do espaço', venueUsername: 'venue3', state: ListingState.OPEN },
  { title: 'Eletrónica ao fim da tarde', description: 'Seleção de música eletrónica para o final da tarde.', location: 'Matosinhos', payment: 175, daysFromNow: 94, durationHours: 3, allowsCounterOffer: false, genres: ['Eletrónica', 'Techno'], numberElements: null, material: 'Mesa de mistura do espaço', venueUsername: 'venue3', state: ListingState.OPEN },
  { title: 'Palco aberto', description: 'Espaço para uma atuação de novos artistas locais.', location: 'Almada', payment: 90, daysFromNow: 101, durationHours: 2, allowsCounterOffer: false, genres: ['Pop', 'Acústica'], numberElements: null, material: 'Sistema de som do espaço', venueUsername: 'venue4', state: ListingState.OPEN },
  { title: 'Música ao fim da tarde', description: 'Atuação ao ar livre ao fim da tarde. O prazo para candidaturas já terminou.', location: 'Almada', payment: 100, daysFromNow: 5, durationHours: 2, allowsCounterOffer: false, genres: ['Pop'], numberElements: 2, material: null, venueUsername: 'venue4', state: ListingState.OPEN },
  { title: 'Concerto acústico', description: 'Duo acústico confirmado para uma noite especial.', location: 'Almada', payment: 150, daysFromNow: 25, durationHours: 2, allowsCounterOffer: false, genres: ['Acústica', 'Pop'], numberElements: 2, material: 'Sistema de som do espaço', venueUsername: 'venue4', state: ListingState.AGREED },
  { title: 'Festival de inverno', description: 'Atuação de banda confirmada para o festival de inverno.', location: 'Almada', payment: 240, daysFromNow: 35, durationHours: 3, allowsCounterOffer: false, genres: ['Rock', 'Indie'], numberElements: 5, material: 'Palco e amplificação do espaço', venueUsername: 'venue4', state: ListingState.AGREED },
  { title: 'Vozes da cidade', description: 'Concerto de canções originais já acordado com o artista.', location: 'Setúbal', payment: 190, daysFromNow: 50, durationHours: 2, allowsCounterOffer: false, genres: ['Cantautor', 'Fado'], numberElements: 1, material: 'Microfone e coluna', venueUsername: 'venue5', state: ListingState.AGREED },
  { title: 'Noite de música portuguesa', description: 'Atuação de música portuguesa confirmada.', location: 'Setúbal', payment: 210, daysFromNow: 65, durationHours: 2, allowsCounterOffer: false, genres: ['Fado', 'Pop'], numberElements: 4, material: 'Sistema de som do espaço', venueUsername: 'venue5', state: ListingState.AGREED },
  { title: 'Espetáculo cancelado', description: 'Anúncio encerrado; o espetáculo já não está disponível.', location: 'Setúbal', payment: 130, daysFromNow: 75, durationHours: 2, allowsCounterOffer: false, genres: ['Jazz'], numberElements: 3, material: null, venueUsername: 'venue5', state: ListingState.CLOSED },
  { title: 'Arraial de verão', description: 'Anúncio encerrado após alteração da programação do espaço.', location: 'Setúbal', payment: 220, daysFromNow: 85, durationHours: 4, allowsCounterOffer: false, genres: ['Popular', 'Dança'], numberElements: 5, material: 'Palco exterior', venueUsername: 'venue5', state: ListingState.CLOSED },
];

/** Adds demonstration data on first startup without changing an existing database. */
export function seedDatabase(db: Database.Database, now = new Date()): void {
  const { n } = db.prepare('SELECT COUNT(*) AS n FROM user').get() as { n: number };
  if (n > 0) return;

  db.transaction(() => insertDemoData(db, now))();
}

/** Clears every domain table and recreates the demonstration data. */
export function resetDatabase(db: Database.Database, now = new Date()): void {
  db.transaction(() => {
    db.exec(`
      DELETE FROM notification;
      DELETE FROM agreement;
      DELETE FROM application;
      DELETE FROM listing_genre;
      DELETE FROM listing;
      DELETE FROM user;
      DELETE FROM sqlite_sequence;
    `);
    insertDemoData(db, now);
  })();
}

function insertDemoData(db: Database.Database, now: Date): void {
  const passwordHash = bcrypt.hashSync(DEMO_PASSWORD, 10);
  const insertUser = db.prepare(
    'INSERT INTO user (username, name, email, password_hash, account_type) VALUES (?, ?, ?, ?, ?)',
  );

  for (const venue of venues) {
    insertUser.run(venue.username, venue.name, `${venue.username}@example.com`, passwordHash, 'VENUE');
  }
  for (const artist of artists) {
    insertUser.run(artist.username, artist.name, `${artist.username}@example.com`, passwordHash, 'ARTIST');
  }

  const startsAt = (daysFromNow: number): Date =>
    new Date(now.getTime() + daysFromNow * DAY_MS);
  const insertListing = db.prepare(
    `INSERT INTO listing
       (state, title, description, location, payment, starts_at, ends_at, allows_counter_offer,
        number_elements, material, venue_username)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  const insertGenre = db.prepare('INSERT INTO listing_genre (listing_id, genre) VALUES (?, ?)');
  const listingIds = listings.map((listing) => {
    const start = startsAt(listing.daysFromNow);
    const end = new Date(start.getTime() + listing.durationHours * 60 * 60 * 1000);
    const id = Number(insertListing.run(
      listing.state,
      listing.title,
      listing.description,
      listing.location,
      listing.payment,
      start.toISOString(),
      end.toISOString(),
      listing.allowsCounterOffer ? 1 : 0,
      listing.numberElements,
      listing.material,
      listing.venueUsername,
    ).lastInsertRowid);
    for (const genre of listing.genres) insertGenre.run(id, genre);
    return id;
  });

  const insertApplication = db.prepare(
    'INSERT INTO application (state, listing_id, artist_username) VALUES (?, ?, ?)',
  );
  const addApplication = (
    state: ApplicationState,
    listingId: number,
    artistUsername: string,
  ): number => Number(insertApplication.run(state, listingId, artistUsername).lastInsertRowid);

  // Two pending applications on each of the 13 listings still accepting applications.
  for (let listingIndex = 0; listingIndex < 13; listingIndex += 1) {
    const firstArtist = (listingIndex * 2) % artists.length;
    const secondArtist = (firstArtist + 1) % artists.length;
    addApplication(ApplicationState.PENDING, listingIds[listingIndex], artists[firstArtist].username);
    addApplication(ApplicationState.PENDING, listingIds[listingIndex], artists[secondArtist].username);
  }

  // Keep the accepted applications, suspended alternatives, and agreements consistent.
  for (let listingIndex = 14; listingIndex < 18; listingIndex += 1) {
    const acceptedArtist = listingIndex % artists.length;
    const applicationId = addApplication(
      ApplicationState.ACCEPTED,
      listingIds[listingIndex],
      artists[acceptedArtist].username,
    );
    addApplication(ApplicationState.SUSPENDED, listingIds[listingIndex], artists[(acceptedArtist + 1) % artists.length].username);
    addApplication(ApplicationState.SUSPENDED, listingIds[listingIndex], artists[(acceptedArtist + 2) % artists.length].username);
    db.prepare(
      "INSERT INTO agreement (application_id, created_at, state, cancellation_reason) VALUES (?, ?, 'ACTIVE', NULL)",
    ).run(applicationId, now.toISOString());
  }

  // Two historical applications demonstrate the CLOSED state after the deadline has passed.
  addApplication(ApplicationState.CLOSED, listingIds[13], artists[0].username);
  addApplication(ApplicationState.CLOSED, listingIds[13], artists[1].username);
}
