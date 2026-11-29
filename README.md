# WG Easy

WG Easy bündelt den WG-Alltag in einer responsiven Web-App. Das Frontend nutzt Angular, das Backend Java 21 mit Spring Boot. PostgreSQL speichert Benutzerkonten, WGs, Aufgaben, Einkäufe und Ausgaben.

## Funktionen

- **Dashboard:** offene Putzaufgaben, Einkaufsliste und gemeinsame WG-Ausgaben im Überblick.
- **WG gründen und beitreten:** nach dem Erstellen eines Kontos kannst du eine WG anlegen oder mit einem achtstelligen Einladungscode beitreten. Die gründende Person erhält die Adminrolle. Der Code lässt sich im Profil kopieren und neu erstellen.
- **Putzplan:** Aufgaben einem Raum, einer Person und einem Fälligkeitsdatum zuweisen. „Meine Aufgaben“ filtert die eigene Liste. Wöchentliche, zweiwöchentliche und monatliche Aufgaben werden nach dem Abhaken automatisch erstellt und der nächsten Person zugewiesen. Die Fairness-Übersicht zählt erledigte Aufgaben der vergangenen 30 Tage.
- **Einkaufsliste:** Artikel nach Kategorien sortieren, Mengen erfassen, Erledigtes abhaken, wieder öffnen oder gesammelt entfernen. Die Kategorien stehen in [`docs/einkaufskategorien.md`](docs/einkaufskategorien.md).
- **WG-Kosten:** gemeinsame Ausgaben erfassen und den gleichmäßigen rechnerischen Anteil pro Mitglied einsehen.
- **Profil und Sicherheit:** Anzeigenamen ändern, Passwort aktualisieren, WG-Namen ändern, Mitglieder und Einladungscode verwalten oder die WG verlassen. Passwörter werden mit BCrypt gespeichert; schreibende API-Aufrufe sind CSRF-geschützt.
- **Datentrennung:** jede WG sieht nur ihre eigenen Listen und Ausgaben. Beim Upgrade ordnet die neue Migration bestehende Einzel-WG-Daten automatisch der bisherigen WG zu.

## Lokal mit Docker starten

Voraussetzung: Docker Engine oder Docker Desktop mit Docker Compose.

1. `.env.example` nach `.env` kopieren.
2. In `.env` ein langes, eindeutiges `POSTGRES_PASSWORD` festlegen.
3. Im Projektverzeichnis `docker compose up --build -d` ausführen.
4. `http://localhost:8081` öffnen und ein Konto erstellen.
5. Eine neue WG gründen oder mit dem Einladungscode einer bestehenden WG beitreten.
6. API-Healthcheck: `http://localhost:8081/actuator/health`.

Für „Passwort vergessen“ muss ein SMTP-Postfach eingerichtet sein. Trage Host, Port, Benutzername, Passwort und Absender in `.env` ein. Die Reset-Links sind 30 Minuten gültig. `APP_PUBLIC_URL` muss auf die von den Nutzern erreichbare App-Adresse zeigen.

Die Datenbank liegt im benannten Volume `postgres_data` und übersteht Container-Neustarts. `docker compose down` stoppt die App, behält aber die Daten. `docker compose down -v` entfernt auch das Volume und alle gespeicherten Daten.

## Auf einem Server veröffentlichen

Das Repository kann auf einer Linux-VM oder einem Container-Host mit Docker Compose laufen. Projekt auf den Server kopieren, eine `.env` mit eigenem starkem Datenbankpasswort anlegen und `docker compose up --build -d` ausführen. Die Domain auf den Server zeigen lassen und HTTPS mit einem Reverse Proxy wie Caddy oder Traefik aktivieren. Frontend und API laufen hinter derselben Domain; Nginx leitet `/api` intern an Spring Boot weiter. Den Datenbankport nicht öffentlich freigeben und regelmäßige PostgreSQL-Backups einrichten.

Jede WG kann ihr eigenes Konto und ihre WG auf derselben Installation erstellen. Einladungscodes sind WG-spezifisch. Eine WG kann mehrere Mitglieder enthalten, aber jedes Benutzerkonto kann gleichzeitig nur einer WG angehören.

## Lokale Entwicklung

PostgreSQL starten: `docker compose up database -d`. Im Ordner `backend` mit Java 21 und Maven `mvn spring-boot:run` ausführen. Spring Boot lädt die Datenbankwerte aus der `.env` im Projektordner, auch wenn du den Befehl im Ordner `backend` startest. Im Ordner `frontend` `npm install` und danach `npm start` ausführen. Angular läuft unter `http://localhost:4200` und leitet API-Aufrufe über `proxy.conf.json` an das lokale Backend auf Port 8080 weiter. Wenn du Spring Boot stattdessen über Docker Compose startest, ruf die App unter `http://localhost:8081` auf; dort übernimmt Nginx das API-Routing.

## API-Überblick

Geschützte Endpunkte verwenden eine Login-Session. Nach der Anmeldung müssen Mitglieder einer WG angehören, bevor sie Haushaltsdaten abrufen.

| Methode | Pfad | Zweck |
|---|---|---|
| POST | `/api/auth/register` | Benutzerkonto anlegen (`name`, `email`, `password`) |
| POST | `/api/auth/login` | Anmelden (`email`, `password`) |
| POST | `/api/auth/logout` | Abmelden |
| POST | `/api/auth/password-reset/request` | Passwort-Reset-Link per E-Mail anfordern (SMTP erforderlich) |
| POST | `/api/auth/password-reset/confirm` | Passwort mit einem gültigen Reset-Token ändern |
| GET | `/api/auth/me` | Profil und WG-Zugehörigkeit laden |
| GET | `/api/auth/csrf` | CSRF-Cookie initialisieren |
| PATCH | `/api/auth/profile` | Anzeigenamen ändern |
| PATCH | `/api/auth/password` | Passwort aktualisieren |
| POST | `/api/houses` | WG gründen |
| POST | `/api/houses/join` | WG per Einladungscode beitreten |
| GET | `/api/houses/current` | Eigene WG-Informationen laden |
| GET | `/api/houses/members` | Mitglieder der eigenen WG auflisten |
| PATCH | `/api/houses/current` | WG-Namen ändern (Admin) |
| POST | `/api/houses/current/invite/rotate` | Einladungscode erneuern (Admin) |
| POST | `/api/houses/current/leave` | WG verlassen |
| GET, POST | `/api/tasks` | Putzplan abrufen und Aufgabe erstellen |
| PATCH | `/api/tasks/{id}/complete` | Aufgabe erledigen oder wieder öffnen |
| DELETE | `/api/tasks/{id}` | Aufgabe löschen |
| GET, POST | `/api/groceries` | Einkaufsliste abrufen und Artikel hinzufügen |
| PATCH | `/api/groceries/{id}/purchased` | Einkauf abhaken oder wieder öffnen |
| DELETE | `/api/groceries/{id}` | Artikel entfernen |
| DELETE | `/api/groceries/purchased` | Erledigte Einkäufe entfernen |
| GET, POST | `/api/expenses` | WG-Ausgaben abrufen und erfassen |
| DELETE | `/api/expenses/{id}` | Ausgabe entfernen |
| GET | `/actuator/health` | Healthcheck |

Flyway verwaltet Schemaänderungen versioniert. Hibernate validiert das Datenbankschema beim Start.
