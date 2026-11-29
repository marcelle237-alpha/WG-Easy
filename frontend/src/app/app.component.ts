import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { CommonModule, registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import localeEnGb from '@angular/common/locales/en-GB';
import { FormsModule } from '@angular/forms';
import { Expense, GroceryItem, House, Resident, Task, TaskService } from './task.service';

type Page = 'dashboard' | 'cleaning' | 'shopping' | 'expenses' | 'members';
type GroceryView = 'open' | 'purchased';
type Language = 'de' | 'fr' | 'en';

registerLocaleData(localeFr, 'fr-FR');
registerLocaleData(localeEnGb, 'en-GB');

const TRANSLATIONS: Record<Exclude<Language, 'de'>, Record<string, string>> = {
  fr: {
    'Sprache': 'Langue', 'ZUSAMMEN LEBEN. EINFACHER MACHEN': 'VIVRE ENSEMBLE. PLUS SIMPLEMENT.',
    'Zu viele fehlgeschlagene Anmeldeversuche. Bitte warte 15 Minuten.': 'Trop de tentatives de connexion échouées. Veuillez patienter 15 minutes.',
    'Der Einladungscode ist ungültig oder abgelaufen.': 'Le code d’invitation est invalide ou expiré.',
    'Zu viele ungültige Einladungscode-Versuche. Bitte warte 15 Minuten.': 'Trop de codes d’invitation invalides. Veuillez patienter 15 minutes.',
    'Nur Admins können den Einladungscode sehen.': 'Seuls les administrateurs peuvent voir le code d’invitation.', 'Code gültig bis': 'Code valable jusqu’au',
    'WILLKOMMEN ZUHAUSE': 'BIENVENUE CHEZ VOUS', 'Zusammen wird Wohnen leichter.': 'Vivre ensemble, c’est plus simple.',
    'Organisiert euren WG-Alltag an einem Ort.': 'Organisez votre colocation au même endroit.', 'Weitere Informationen': 'Informations complémentaires',
    'Impressum': 'Mentions légales', 'Datenschutz': 'Confidentialité', 'Barrierefreiheit': 'Accessibilité', 'Schließen': 'Fermer',
    'Gemeinsam wohnen, einfacher organisieren': 'Vivre ensemble, mieux s’organiser',
    'WG Easy ist eine App zur Organisation des WG-Alltags. Betreiber- und Kontaktdaten müssen vor einer öffentlichen Bereitstellung ergänzt werden.': 'WG Easy aide à organiser la vie en colocation. Les informations sur l’éditeur et ses coordonnées doivent être ajoutées avant toute mise en ligne publique.',
    'WG Easy verarbeitet Kontodaten und WG-Inhalte, um Anmeldung und gemeinsame Funktionen bereitzustellen. Ergänzt vor einer öffentlichen Nutzung eine vollständige Datenschutzerklärung mit Angaben zu Betreiber, Hosting und Aufbewahrung.': 'WG Easy traite les données de compte et de colocation pour fournir la connexion et les fonctions communes. Avant toute mise en ligne publique, ajoutez une politique de confidentialité complète sur l’éditeur, l’hébergement et la conservation.',
    'Die Oberfläche unterstützt Tastaturbedienung, sichtbare Fokusmarkierungen und reduzierte Animationen. Wenn etwas schwer zugänglich ist, gebt uns bitte Bescheid.': 'L’interface prend en charge la navigation au clavier, des repères de focus visibles et la réduction des animations. Signalez-nous tout problème d’accessibilité.',
    'Neues Passwort festlegen': 'Définir un nouveau mot de passe', 'Passwort zurücksetzen': 'Réinitialiser le mot de passe',
    'Dein WG-Alltag beginnt hier.': 'Votre colocation commence ici.', 'Willkommen zurück.': 'Bon retour.',
    'Wähle ein neues, sicheres Passwort für dein Konto.': 'Choisissez un nouveau mot de passe sécurisé.',
    'Wir senden dir einen Link, mit dem du dein Passwort zurücksetzen kannst.': 'Nous vous enverrons un lien pour réinitialiser votre mot de passe.',
    'Erstelle dein Konto. Danach gründest du eine WG oder trittst einer bei.': 'Créez votre compte, puis créez ou rejoignez une colocation.',
    'Melde dich an, um deinen WG-Alltag zu organisieren.': 'Connectez-vous pour organiser votre colocation.',
    'Dein Name': 'Votre nom', 'E-Mail-Adresse': 'Adresse e-mail', 'Passwort': 'Mot de passe',
    'Konto erstellen': 'Créer un compte', 'Anmelden': 'Se connecter', 'Passwort vergessen?': 'Mot de passe oublié ?',
    'Reset-Link senden': 'Envoyer le lien', 'Neues Passwort': 'Nouveau mot de passe',
    'Neues Passwort wiederholen': 'Confirmer le nouveau mot de passe', 'Passwort speichern': 'Enregistrer le mot de passe',
    'Zurück zur Anmeldung': 'Retour à la connexion', 'Dashboard': 'Tableau de bord', 'Putzplan': 'Ménage',
    'Einkaufsliste': 'Liste de courses', 'WG-Kosten': 'Dépenses communes', 'Profil & WG': 'Profil et colocation',
    'ÜBERSICHT': 'APERÇU', 'Mitglieder zuhause': 'membres à la maison', 'Hallo': 'Bonjour',
    'schön, dass du da bist.': 'heureux de vous retrouver.', 'Hier ist euer Zuhause auf einen Blick.': 'Toute votre colocation en un coup d’œil.',
    'Aufgaben offen': 'tâches en attente', 'Dinge auf der Liste': 'articles sur la liste', 'Gemeinsame Ausgaben gesamt': 'dépenses communes au total',
    'Ansehen →': 'Voir →', 'Als Nächstes dran': 'À faire ensuite', 'Zum Putzplan →': 'Voir le ménage →',
    'Kostenübersicht': 'Résumé des dépenses', 'Eure WG-Ausgaben im Überblick': 'Les dépenses de votre colocation',
    'Ausgaben verwalten': 'Gérer les dépenses', 'Euer Putzplan': 'Votre planning de ménage',
    'Wer macht was und bis wann? Wiederkehrende Aufgaben rotieren automatisch.': 'Qui fait quoi et pour quand ? Les tâches récurrentes tournent automatiquement.',
    'Alle Aufgaben': 'Toutes les tâches', 'Meine Aufgaben': 'Mes tâches', '＋ Aufgabe': '＋ Tâche',
    'Noch keine Aufgaben. Leg die erste an zum Beispiel „Bad putzen“.': 'Aucune tâche. Ajoutez la première, par exemple « Nettoyer la salle de bains ».',
    'Fairness-Übersicht': 'Répartition équitable', 'Erledigte Aufgaben der letzten 30 Tage': 'Tâches terminées ces 30 derniers jours',
    'Gemeinsam planen, wer was mitbringt nach Kategorien sortiert.': 'Planifiez ensemble les achats, classés par catégorie.',
    'Artikel': 'Article', 'Menge': 'Quantité', 'Kategorie': 'Catégorie', '＋ Hinzufügen': '＋ Ajouter',
    'Die Liste ist leer alles da!': 'La liste est vide : tout est là !', 'Im Korb': 'Dans le panier',
    'Erledigte entfernen': 'Supprimer les articles terminés', 'hinzugefügt von': 'ajouté par', 'gekauft von': 'acheté par',
    'Gemeinsame Ausgaben erfassen und den Überblick behalten.': 'Enregistrez les dépenses communes et gardez une vue d’ensemble.',
    'AUSGABEN INSGESAMT': 'TOTAL DES DÉPENSES', 'ANTEIL PRO PERSON': 'PART PAR PERSONNE',
    'NEUE AUSGABE': 'NOUVELLE DÉPENSE', 'Gemeinsamen Einkauf eintragen': 'Ajouter un achat commun',
    'Bezahlt:': 'Payé par :', '＋ Speichern': '＋ Enregistrer', 'ALLE EINTRÄGE': 'TOUTES LES DÉPENSES',
    'Letzte Ausgaben': 'Dépenses récentes', 'Wer hat wie viel vorgestreckt?': 'Qui a avancé combien ?',
    'Verwalte dein Konto, deine Sicherheit und deine Wohngemeinschaft.': 'Gérez votre compte, votre sécurité et votre colocation.',
    'Mein Konto': 'Mon compte', 'Anzeigename': 'Nom affiché', 'Speichern': 'Enregistrer',
    'Passwort ändern': 'Changer le mot de passe', 'Aktuelles Passwort': 'Mot de passe actuel', 'Wiederholen': 'Confirmer',
    'Meine WG': 'Ma colocation', 'Name der WG': 'Nom de la colocation', 'Einladungscode': 'Code d’invitation',
    'WG verlassen': 'Quitter la colocation', 'Mitglied': 'membre', 'Mitglieder': 'membres', 'Allgemein': 'Général',
    'Küche': 'Cuisine', 'Bad': 'Salle de bains', 'Wohnzimmer': 'Salon', 'Flur': 'Couloir', 'Balkon': 'Balcon',
    'Obst & Gemüse': 'Fruits et légumes', 'Milchprodukte': 'Produits laitiers', 'Backwaren': 'Boulangerie',
    'Getränke': 'Boissons', 'Vorrat': 'Épicerie', 'Tiefkühl': 'Surgelés', 'Haushalt & Putzmittel': 'Maison et entretien', 'Sonstiges': 'Autres',
    'Ein Zuhause wird schöner, wenn alle mit anpacken.': 'La maison est plus agréable quand chacun participe.',
    'Mit Liebe für den WG-Alltag gemacht': 'Conçu pour faciliter la colocation', 'Abmelden': 'Se déconnecter',
    'fällig': 'à faire', 'Einmalig': 'Ponctuelle', 'wöchentlich': 'chaque semaine', 'alle 2 Wochen': 'toutes les 2 semaines', 'monatlich': 'chaque mois',
    'heute': 'aujourd’hui', 'morgen': 'demain', 'von': 'sur', 'erledigt': 'terminées',
    'Einen Moment …': 'Un instant…', 'Schon ein Konto?': 'Vous avez déjà un compte ?', 'Neu bei WG Easy?': 'Nouveau sur WG Easy ?',
    'Wird geladen …': 'Chargement…', 'WG gründen': 'Créer la colocation', 'WG beitreten': 'Rejoindre une colocation',
    'Du wirst Admin und kannst Mitbewohner:innen einladen.': 'Vous serez administrateur et pourrez inviter des colocataires.',
    'Den Code findest du im Profil eines WG-Mitglieds.': 'Vous trouverez le code dans le profil d’un colocataire.', 'Beitreten': 'Rejoindre',
    'Müll entsorgen': 'Sortir les poubelles', 'Zusammen klappt’s leichter.': 'Ensemble, c’est plus facile.',
    'Jeder kleine Beitrag macht euren Alltag ein bisschen besser.': 'Chaque petit geste améliore le quotidien.',
    'fällig am': 'à faire avant le',
    'PUTZPLAN': 'MÉNAGE', 'EINKAUFSLISTE': 'COURSES', 'WG-KASSE': 'DÉPENSES',
    'KLEINE SCHRITTE, GUTES GEFÜHL': 'PETITS GESTES, GRAND BIEN', 'Gemeinsam geplant': 'Planifié ensemble',
    'Noch keine Aufgaben. Erstellt euren Putzplan gemeinsam.': 'Aucune tâche. Créez votre planning ensemble.',
    'Erfasst eure erste gemeinsame Ausgabe.': 'Ajoutez votre première dépense commune.',
    'ORDNUNG, DIE SICH GUT ANFÜHLT': 'UN INTÉRIEUR AGRÉABLE', 'GEMEINSAM FAIR': 'ENSEMBLE, ÉQUITABLEMENT',
    'GEMEINSAM PLANEN': 'PLANIFIER ENSEMBLE', 'TRANSPARENT UND FAIR': 'TRANSPARENT ET ÉQUITABLE',
    'EURE WG, EUER TEAM': 'VOTRE COLOCATION, VOTRE ÉQUIPE',
    'Bad putzen': 'Nettoyer la salle de bains', 'Aufgabe': 'Tâche', 'Raum': 'Pièce', 'Zuständig': 'Responsable',
    'Wiederholung': 'Récurrence', 'Fällig am': 'À faire avant le', 'Wöchentlich': 'Chaque semaine', 'Alle 2 Wochen': 'Toutes les 2 semaines',
    'Noch keine Ausgaben eingetragen.': 'Aucune dépense enregistrée.', 'Erfasste Ausgaben': 'Dépenses enregistrées',
    'fair geteilt durch': 'partagé équitablement entre', 'bekommt zurück': 'doit recevoir', 'hat noch offen': 'doit encore',
    'Teile den Code mit neuen Mitbewohner:innen, damit sie beitreten können.': 'Partagez ce code pour inviter de nouveaux colocataires.',
    'Einladungscode kopieren': 'Copier le code d’invitation', 'Neuen Einladungscode erzeugen': 'Générer un nouveau code',
    'Neue Putzaufgabe': 'Nouvelle tâche ménagère', 'Wiederkehrende Aufgaben werden nach dem Erledigen automatisch weitergegeben.': 'Les tâches récurrentes passent automatiquement à la personne suivante une fois terminées.',
    'Zuhause wird schöner': 'Un foyer est plus agréable',
    'DEIN ZUHAUSE, DEINE ENTSCHEIDUNG': 'VOTRE FOYER, VOTRE CHOIX',
    'Gründe eine neue WG oder tritt mit einem Einladungscode einer bestehenden bei.': 'Créez une colocation ou rejoignez-en une avec un code d’invitation.',
    'Neue WG gründen': 'Créer une colocation', 'WG Easy wird geladen …': 'WG Easy se charge…',
    'FAIRE AUFTEILUNG': 'RÉPARTITION ÉQUITABLE', 'Monatlich': 'Chaque mois',
    'GEMEINSAMER WOHNEN': 'VIVRE ENSEMBLE', 'Mitglieder werden geladen.': 'Chargement des colocataires.',
    '(du)': '(vous)', 'Admin': 'Admin', 'Alles erledigt': 'Tout est terminé',
    'z. B. Hafermilch': 'ex. lait', 'z. B. 2 l': 'ex. 2 l', 'Betrag in €': 'Montant en €',
    'Einblicke in den WG-Putzalltag': 'Dans les coulisses du ménage en colocation',
    'Gemeinsam sauber halten': 'Garder les espaces propres ensemble', 'Fenster putzen': 'Nettoyer les fenêtres',
    'Wäsche & Bügeln': 'Linge et repassage', 'Putzroutine': 'Routine de ménage', 'Gemeinsam anpacken': 'Chacun met la main à la pâte',
    'Gemeinsam sparen': 'Économiser ensemble', 'Kassenstand im Blick': 'Suivre la caisse commune', 'Ausgaben teilen': 'Partager les dépenses',
    'Einnahmen & Ausgaben': 'Recettes et dépenses', 'Fair abrechnen': 'Comptes équitables',
    'Vorheriges Bild': 'Image précédente', 'Nächstes Bild': 'Image suivante', 'Bild auswählen': 'Choisir cette image',
    'Gemeinsam einkaufen': 'Faire les courses ensemble', 'Frische Lebensmittel': 'Produits frais',
    'Einkauf fair teilen': 'Partager les achats équitablement', 'Einkäufe planen': 'Planifier les achats', 'Alles für den Alltag': 'Tout pour le quotidien',
    'Anzeigen': 'Afficher', 'Verbergen': 'Masquer',
  },
  en: {
    'Sprache': 'Language', 'ZUSAMMEN LEBEN. EINFACHER MACHEN': 'LIVE TOGETHER. MAKE IT EASIER.',
    'Zu viele fehlgeschlagene Anmeldeversuche. Bitte warte 15 Minuten.': 'Too many failed sign-in attempts. Please wait 15 minutes.',
    'Der Einladungscode ist ungültig oder abgelaufen.': 'The invitation code is invalid or expired.',
    'Zu viele ungültige Einladungscode-Versuche. Bitte warte 15 Minuten.': 'Too many invalid invitation-code attempts. Please wait 15 minutes.',
    'Nur Admins können den Einladungscode sehen.': 'Only admins can view the invite code.', 'Code gültig bis': 'Code valid until',
    'WILLKOMMEN ZUHAUSE': 'WELCOME HOME', 'Zusammen wird Wohnen leichter.': 'Shared living, made easier.',
    'Organisiert euren WG-Alltag an einem Ort.': 'Organise your shared home in one place.', 'Weitere Informationen': 'More information',
    'Impressum': 'Legal notice', 'Datenschutz': 'Privacy', 'Barrierefreiheit': 'Accessibility', 'Schließen': 'Close',
    'Gemeinsam wohnen, einfacher organisieren': 'Live together, organise more easily',
    'WG Easy ist eine App zur Organisation des WG-Alltags. Betreiber- und Kontaktdaten müssen vor einer öffentlichen Bereitstellung ergänzt werden.': 'WG Easy helps organise shared-home life. Owner and contact details must be added before making the app publicly available.',
    'WG Easy verarbeitet Kontodaten und WG-Inhalte, um Anmeldung und gemeinsame Funktionen bereitzustellen. Ergänzt vor einer öffentlichen Nutzung eine vollständige Datenschutzerklärung mit Angaben zu Betreiber, Hosting und Aufbewahrung.': 'WG Easy processes account details and shared-home content to provide sign-in and shared features. Before public use, add a complete privacy notice covering the operator, hosting, and data retention.',
    'Die Oberfläche unterstützt Tastaturbedienung, sichtbare Fokusmarkierungen und reduzierte Animationen. Wenn etwas schwer zugänglich ist, gebt uns bitte Bescheid.': 'The interface supports keyboard navigation, visible focus indicators, and reduced motion. Please let us know if anything is hard to access.',
    'Neues Passwort festlegen': 'Set a new password', 'Passwort zurücksetzen': 'Reset password',
    'Dein WG-Alltag beginnt hier.': 'Your shared-home life starts here.', 'Willkommen zurück.': 'Welcome back.',
    'Wähle ein neues, sicheres Passwort für dein Konto.': 'Choose a new, secure password for your account.',
    'Wir senden dir einen Link, mit dem du dein Passwort zurücksetzen kannst.': 'We’ll send you a link to reset your password.',
    'Erstelle dein Konto. Danach gründest du eine WG oder trittst einer bei.': 'Create your account, then start or join a shared home.',
    'Melde dich an, um deinen WG-Alltag zu organisieren.': 'Sign in to organise your shared home.',
    'Dein Name': 'Your name', 'E-Mail-Adresse': 'Email address', 'Passwort': 'Password',
    'Konto erstellen': 'Create account', 'Anmelden': 'Sign in', 'Passwort vergessen?': 'Forgot password?',
    'Reset-Link senden': 'Send reset link', 'Neues Passwort': 'New password',
    'Neues Passwort wiederholen': 'Confirm new password', 'Passwort speichern': 'Save password',
    'Zurück zur Anmeldung': 'Back to sign in', 'Dashboard': 'Dashboard', 'Putzplan': 'Cleaning plan',
    'Einkaufsliste': 'Shopping list', 'WG-Kosten': 'Shared expenses', 'Profil & WG': 'Profile & home',
    'ÜBERSICHT': 'OVERVIEW', 'Mitglieder zuhause': 'members at home', 'Hallo': 'Hello',
    'schön, dass du da bist.': 'glad you’re here.', 'Hier ist euer Zuhause auf einen Blick.': 'Your shared home at a glance.',
    'Aufgaben offen': 'tasks open', 'Dinge auf der Liste': 'items on the list', 'Gemeinsame Ausgaben gesamt': 'total shared expenses',
    'Ansehen →': 'View →', 'Als Nächstes dran': 'Up next', 'Zum Putzplan →': 'View cleaning plan →',
    'Kostenübersicht': 'Expense overview', 'Eure WG-Ausgaben im Überblick': 'Your shared expenses at a glance',
    'Ausgaben verwalten': 'Manage expenses', 'Euer Putzplan': 'Your cleaning plan',
    'Wer macht was – und bis wann? Wiederkehrende Aufgaben rotieren automatisch.': 'Who does what, and when? Recurring tasks rotate automatically.',
    'Alle Aufgaben': 'All tasks', 'Meine Aufgaben': 'My tasks', '＋ Aufgabe': '＋ Task',
    'Noch keine Aufgaben. Leg die erste an – zum Beispiel „Bad putzen“.': 'No tasks yet. Add the first one, for example “Clean the bathroom”.',
    'Fairness-Übersicht': 'Fairness overview', 'Erledigte Aufgaben der letzten 30 Tage': 'Tasks completed in the last 30 days',
    'Gemeinsam planen, wer was mitbringt – nach Kategorien sortiert.': 'Plan shared shopping together, sorted by category.',
    'Artikel': 'Item', 'Menge': 'Quantity', 'Kategorie': 'Category', '＋ Hinzufügen': '＋ Add',
    'Die Liste ist leer – alles da!': 'The list is empty — all stocked up!', 'Im Korb': 'In the basket',
    'Erledigte entfernen': 'Remove completed', 'hinzugefügt von': 'added by', 'gekauft von': 'bought by',
    'Gemeinsame Ausgaben erfassen und den Überblick behalten.': 'Record shared expenses and keep track together.',
    'AUSGABEN INSGESAMT': 'TOTAL EXPENSES', 'ANTEIL PRO PERSON': 'SHARE PER PERSON',
    'NEUE AUSGABE': 'NEW EXPENSE', 'Gemeinsamen Einkauf eintragen': 'Add a shared purchase',
    'Bezahlt:': 'Paid by:', '＋ Speichern': '＋ Save', 'ALLE EINTRÄGE': 'ALL ENTRIES',
    'Letzte Ausgaben': 'Recent expenses', 'Wer hat wie viel vorgestreckt?': 'Who has paid upfront?',
    'Verwalte dein Konto, deine Sicherheit und deine Wohngemeinschaft.': 'Manage your account, security, and shared home.',
    'Mein Konto': 'My account', 'Anzeigename': 'Display name', 'Speichern': 'Save',
    'Passwort ändern': 'Change password', 'Aktuelles Passwort': 'Current password', 'Wiederholen': 'Confirm',
    'Meine WG': 'My home', 'Name der WG': 'Home name', 'Einladungscode': 'Invite code',
    'WG verlassen': 'Leave shared home', 'Mitglied': 'member', 'Mitglieder': 'members', 'Allgemein': 'General',
    'Küche': 'Kitchen', 'Bad': 'Bathroom', 'Wohnzimmer': 'Living room', 'Flur': 'Hallway', 'Balkon': 'Balcony',
    'Obst & Gemüse': 'Fruit & vegetables', 'Milchprodukte': 'Dairy', 'Backwaren': 'Bakery',
    'Getränke': 'Drinks', 'Vorrat': 'Pantry', 'Tiefkühl': 'Frozen', 'Haushalt & Putzmittel': 'Household & cleaning', 'Sonstiges': 'Other',
    'Ein Zuhause wird schöner, wenn alle mit anpacken.': 'Home feels better when everyone pitches in.',
    'Mit Liebe für den WG-Alltag gemacht': 'Made for shared-home life', 'Abmelden': 'Sign out',
    'fällig': 'due', 'Einmalig': 'One-time', 'wöchentlich': 'weekly', 'alle 2 Wochen': 'every 2 weeks', 'monatlich': 'monthly',
    'heute': 'today', 'morgen': 'tomorrow', 'von': 'of', 'erledigt': 'completed',
    'Einen Moment …': 'One moment…', 'Schon ein Konto?': 'Already have an account?', 'Neu bei WG Easy?': 'New to WG Easy?',
    'Wird geladen …': 'Loading…', 'WG gründen': 'Create shared home', 'WG beitreten': 'Join shared home',
    'Du wirst Admin und kannst Mitbewohner:innen einladen.': 'You’ll be an admin and can invite housemates.',
    'Den Code findest du im Profil eines WG-Mitglieds.': 'You can find the code in a housemate’s profile.', 'Beitreten': 'Join',
    'Müll entsorgen': 'Take out the rubbish', 'Zusammen klappt’s leichter.': 'Together makes it easier.',
    'Jeder kleine Beitrag macht euren Alltag ein bisschen besser.': 'Every small contribution makes daily life a little better.',
    'PUTZPLAN': 'CLEANING', 'EINKAUFSLISTE': 'SHOPPING LIST', 'WG-KASSE': 'SHARED EXPENSES',
    'KLEINE SCHRITTE, GUTES GEFÜHL': 'SMALL STEPS, GOOD FEELING', 'Gemeinsam geplant': 'Planned together',
    'Noch keine Aufgaben. Erstellt euren Putzplan gemeinsam.': 'No tasks yet. Create your cleaning plan together.',
    'Erfasst eure erste gemeinsame Ausgabe.': 'Add your first shared expense.',
    'ORDNUNG, DIE SICH GUT ANFÜHLT': 'A HOME THAT FEELS GOOD', 'GEMEINSAM FAIR': 'FAIR, TOGETHER',
    'GEMEINSAM PLANEN': 'PLAN TOGETHER', 'TRANSPARENT UND FAIR': 'TRANSPARENT AND FAIR',
    'EURE WG, EUER TEAM': 'YOUR HOME, YOUR TEAM',
    'Aufgabe': 'Task', 'Raum': 'Room', 'Zuständig': 'Assigned to', 'Wiederholung': 'Repeat',
    'Wöchentlich': 'Weekly', 'Alle 2 Wochen': 'Every 2 weeks', 'Noch keine Ausgaben eingetragen.': 'No expenses recorded yet.',
    'Erfasste Ausgaben': 'Recorded expenses', 'fair geteilt durch': 'fairly split between',
    'bekommt zurück': 'is owed', 'hat noch offen': 'still owes',
    'Teile den Code mit neuen Mitbewohner:innen, damit sie beitreten können.': 'Share this code to invite new housemates.',
    'Einladungscode kopieren': 'Copy invite code', 'Neuen Einladungscode erzeugen': 'Generate a new invite code',
    'Neue Putzaufgabe': 'New cleaning task', 'Wiederkehrende Aufgaben werden nach dem Erledigen automatisch weitergegeben.': 'Recurring tasks automatically move to the next person when completed.',
    'Fällig am': 'Due date',
    'DEIN ZUHAUSE, DEINE ENTSCHEIDUNG': 'YOUR HOME, YOUR CHOICE',
    'Gründe eine neue WG oder tritt mit einem Einladungscode einer bestehenden bei.': 'Create a shared home or join one with an invite code.',
    'Neue WG gründen': 'Create a shared home', 'WG Easy wird geladen …': 'Loading WG Easy…',
    'FAIRE AUFTEILUNG': 'FAIR SHARES', 'Monatlich': 'Monthly',
    'GEMEINSAMER WOHNEN': 'LIVING BETTER TOGETHER', 'Mitglieder werden geladen.': 'Loading housemates.',
    '(du)': '(you)', 'Admin': 'Admin', 'Alles erledigt': 'All done',
    'z. B. Hafermilch': 'e.g. oat milk', 'z. B. 2 l': 'e.g. 2 L', 'Betrag in €': 'Amount in €',
    'Einblicke in den WG-Putzalltag': 'Cleaning around the shared home',
    'Gemeinsam sauber halten': 'Keeping shared spaces clean', 'Fenster putzen': 'Cleaning the windows',
    'Wäsche & Bügeln': 'Laundry & ironing', 'Putzroutine': 'Cleaning routine', 'Gemeinsam anpacken': 'Everyone pitches in',
    'Gemeinsam sparen': 'Save together', 'Kassenstand im Blick': 'Track the shared fund', 'Ausgaben teilen': 'Split expenses',
    'Einnahmen & Ausgaben': 'Income & expenses', 'Fair abrechnen': 'Settle up fairly',
    'Vorheriges Bild': 'Previous image', 'Nächstes Bild': 'Next image', 'Bild auswählen': 'Select this image',
    'Gemeinsam einkaufen': 'Shop together', 'Frische Lebensmittel': 'Fresh groceries',
    'Einkauf fair teilen': 'Split shopping fairly', 'Einkäufe planen': 'Plan the shopping', 'Alles für den Alltag': 'Everyday essentials',
    'Anzeigen': 'Show', 'Verbergen': 'Hide',
  }
};

// Offline translations for common WG task titles; unknown free-form titles stay as entered.
const TASK_TITLE_TRANSLATIONS: Record<Exclude<Language, 'de'>, Record<string, string>> = {
  fr: {
    'aufgabe': 'Tâche', 'bad putzen': 'Nettoyer la salle de bains', 'bad reinigen': 'Nettoyer la salle de bains',
    'badezimmer putzen': 'Nettoyer la salle de bains', 'küche putzen': 'Nettoyer la cuisine',
    'küche reinigen': 'Nettoyer la cuisine', 'küche aufräumen': 'Ranger la cuisine',
    'müll entsorgen': 'Sortir les poubelles', 'müll rausbringen': 'Sortir les poubelles',
    'staubsaugen': 'Passer l’aspirateur', 'boden wischen': 'Laver le sol', 'wäsche waschen': 'Faire une lessive',
    'wäsche aufhängen': 'Étendre le linge', 'fenster putzen': 'Nettoyer les fenêtres',
    'geschirr spülen': 'Faire la vaisselle', 'geschirrspüler ausräumen': 'Vider le lave-vaisselle',
    'einkaufen': 'Faire les courses', 'pflanzen gießen': 'Arroser les plantes',
    'wohnzimmer aufräumen': 'Ranger le salon', 'flur putzen': 'Nettoyer le couloir'
  },
  en: {
    'aufgabe': 'Task', 'bad putzen': 'Clean the bathroom', 'bad reinigen': 'Clean the bathroom',
    'badezimmer putzen': 'Clean the bathroom', 'küche putzen': 'Clean the kitchen',
    'küche reinigen': 'Clean the kitchen', 'küche aufräumen': 'Tidy the kitchen',
    'müll entsorgen': 'Take out the rubbish', 'müll rausbringen': 'Take out the rubbish',
    'staubsaugen': 'Vacuum', 'boden wischen': 'Mop the floor', 'wäsche waschen': 'Do the laundry',
    'wäsche aufhängen': 'Hang up the laundry', 'fenster putzen': 'Clean the windows',
    'geschirr spülen': 'Wash the dishes', 'geschirrspüler ausräumen': 'Empty the dishwasher',
    'einkaufen': 'Go grocery shopping', 'pflanzen gießen': 'Water the plants',
    'wohnzimmer aufräumen': 'Tidy the living room', 'flur putzen': 'Clean the hallway'
  }
};

@Component({
  selector: 'app-root', standalone: true, imports: [CommonModule, FormsModule],
  template: `
    <section class="auth-screen" *ngIf="!resident && !checkingSession">
      <div class="auth-layout">
      <aside class="auth-photo" aria-label="Ein Zuhause für die WG">
        <img src="assets/login-house.jpg" alt="Haus im warmen Abendlicht" class="auth-house-image">
        <div class="auth-photo-shade"></div>
        <div class="auth-photo-copy"><span class="auth-photo-kicker">{{ tr('WILLKOMMEN ZUHAUSE') }}</span><h2>{{ tr('Zusammen wird Wohnen leichter.') }}</h2><p>{{ tr('Organisiert euren WG-Alltag an einem Ort.') }}</p></div>
      </aside>
      <main class="auth-main">
      <div class="auth-card">
        <a class="brand" href="#"><img class="brand-logo" src="assets/wg-easy-logo.png" alt="WG Easy"></a>
        <h1>{{ tr(resetPasswordMode ? 'Neues Passwort festlegen' : forgotPasswordMode ? 'Passwort zurücksetzen' : registerMode ? 'Dein WG-Alltag beginnt hier.' : 'Willkommen zurück.') }}</h1>
        <p class="muted">{{ tr(resetPasswordMode ? 'Wähle ein neues, sicheres Passwort für dein Konto.' : forgotPasswordMode ? 'Wir senden dir einen Link, mit dem du dein Passwort zurücksetzen kannst.' : registerMode ? 'Erstelle dein Konto. Danach gründest du eine WG oder trittst einer bei.' : 'Melde dich an, um deinen WG-Alltag zu organisieren.') }}</p>
        <form *ngIf="!forgotPasswordMode && !resetPasswordMode" (ngSubmit)="authenticate()" autocomplete="off">
          <label *ngIf="registerMode">{{ tr('Dein Name') }}<input [(ngModel)]="authName" name="name" placeholder="z. B. Mia Sommer" required maxlength="100"></label>
          <label>{{ tr('E-Mail-Adresse') }}<input [(ngModel)]="authEmail" name="email" type="email" autocomplete="off" placeholder="name@beispiel.de" required></label>
          <label>{{ tr('Passwort') }}<div class="password-field"><input [(ngModel)]="authPassword" name="password" [type]="showAuthPassword ? 'text' : 'password'" [attr.autocomplete]="registerMode ? 'new-password' : 'off'" placeholder="Mindestens 8 Zeichen" required minlength="8"><button type="button" class="password-visibility" (click)="showAuthPassword = !showAuthPassword" [attr.aria-pressed]="showAuthPassword">{{ tr(showAuthPassword ? 'Verbergen' : 'Anzeigen') }}</button></div></label>
          <button class="primary wide" [disabled]="busy">{{ busy ? tr('Einen Moment …') : registerMode ? tr('Konto erstellen') : tr('Anmelden') }}</button>
        </form>
        <button class="forgot-link" *ngIf="!registerMode && !forgotPasswordMode && !resetPasswordMode" type="button" (click)="openPasswordReset()">{{ tr('Passwort vergessen?') }}</button>
        <form *ngIf="forgotPasswordMode" (ngSubmit)="requestPasswordReset()">
          <label>{{ tr('E-Mail-Adresse') }}<input [(ngModel)]="authEmail" name="resetEmail" type="email" placeholder="name@beispiel.de" required></label>
          <button class="primary wide" [disabled]="busy">{{ busy ? tr('Einen Moment …') : tr('Reset-Link senden') }}</button>
        </form>
        <form *ngIf="resetPasswordMode" (ngSubmit)="submitPasswordReset()">
          <label>{{ tr('Neues Passwort') }}<div class="password-field"><input [(ngModel)]="resetPassword" name="resetPassword" [type]="showResetPassword ? 'text' : 'password'" minlength="8" required autocomplete="new-password"><button type="button" class="password-visibility" (click)="showResetPassword = !showResetPassword" [attr.aria-pressed]="showResetPassword">{{ tr(showResetPassword ? 'Verbergen' : 'Anzeigen') }}</button></div></label>
          <label>{{ tr('Neues Passwort wiederholen') }}<div class="password-field"><input [(ngModel)]="resetPasswordConfirm" name="resetPasswordConfirm" [type]="showResetPasswordConfirm ? 'text' : 'password'" minlength="8" required autocomplete="new-password"><button type="button" class="password-visibility" (click)="showResetPasswordConfirm = !showResetPasswordConfirm" [attr.aria-pressed]="showResetPasswordConfirm">{{ tr(showResetPasswordConfirm ? 'Verbergen' : 'Anzeigen') }}</button></div></label>
          <button class="primary wide" [disabled]="busy">{{ busy ? tr('Einen Moment …') : tr('Passwort speichern') }}</button>
        </form>
        <p class="switch-auth" *ngIf="!forgotPasswordMode && !resetPasswordMode">{{ registerMode ? tr('Schon ein Konto?') : tr('Neu bei WG Easy?') }} <button (click)="registerMode = !registerMode">{{ registerMode ? tr('Anmelden') : tr('Konto erstellen') }}</button></p>
        <p class="switch-auth" *ngIf="forgotPasswordMode || resetPasswordMode"><button (click)="returnToLogin()">{{ tr('Zurück zur Anmeldung') }}</button></p>
        <div class="language-picker auth-language-picker"><label class="sr-only" for="auth-language">{{ tr('Sprache') }}</label><select id="auth-language" [(ngModel)]="language" name="authLanguage" (ngModelChange)="setLanguage($event)" [attr.aria-label]="tr('Sprache')"><option value="de">Deutsch (de)</option><option value="fr">Français (fr)</option><option value="en">English (en)</option></select></div>
        <p class="success-message" *ngIf="notice">{{ notice }}</p>
        <p class="error" *ngIf="error">{{ tr(error) }}</p>
      </div>
      </main>
      </div>
    </section>
    <div class="session-loading" *ngIf="checkingSession">{{ tr('WG Easy wird geladen …') }}</div>

    <section class="onboarding-screen" *ngIf="resident && !resident.houseId">
      <div class="onboarding-wrap">
        <span class="kicker">{{ tr('DEIN ZUHAUSE, DEINE ENTSCHEIDUNG') }}</span>
        <h1>{{ tr('Hallo') }} {{ firstName }}, lass uns deine WG einrichten.</h1>
        <p class="onboarding-lead">{{ tr('Gründe eine neue WG oder tritt mit einem Einladungscode einer bestehenden bei.') }}</p>
        <div class="onboarding-grid">
          <article class="onboarding-card"><span class="onboarding-icon mint">＋</span><h2>{{ tr('Neue WG gründen') }}</h2><p>{{ tr('Du wirst Admin und kannst Mitbewohner:innen einladen.') }}</p>
            <form (ngSubmit)="createHouse()"><label>{{ tr('Name der WG') }}<input name="houseName" [(ngModel)]="newHouseName" placeholder="z. B. Lindenstraße 12" required maxlength="100"></label><button class="primary wide" [disabled]="busy">{{ tr('WG gründen') }}</button></form>
          </article>
          <article class="onboarding-card"><span class="onboarding-icon amber">⌑</span><h2>{{ tr('WG beitreten') }}</h2><p>{{ tr('Den Code findest du im Profil eines WG-Mitglieds.') }}</p>
            <form (ngSubmit)="joinHouse()"><label>{{ tr('Einladungscode') }}<input name="joinCode" [(ngModel)]="joinCode" placeholder="A1B2C3D4" required minlength="8" maxlength="8" autocapitalize="characters"></label><button class="primary secondary wide" [disabled]="busy">{{ tr('Beitreten') }}</button></form>
          </article>
        </div>
        <button class="onboarding-logout" (click)="signOut()">{{ tr('Abmelden') }}</button>
        <p class="error" *ngIf="error">{{ tr(error) }}</p>
      </div>
    </section>

    <div class="app-layout" *ngIf="resident && resident.houseId" [style.--sidebar-width]="sidebarWidth + 'px'">
      <aside class="sidebar" [class.overview-collapsed]="overviewCollapsed">
        <a class="brand sidebar-brand-logo" href="#"><img class="sidebar-full-logo" src="assets/wg-easy-logo.png" alt="WG Easy"><img class="sidebar-compact-logo" src="assets/wg-easy-icon-footer.png" alt=""></a>
        <button class="home-switch" type="button" (click)="toggleOverview()" [attr.aria-expanded]="!overviewCollapsed" aria-controls="overview-navigation"><span class="home-symbol">⌂</span><span class="home-switch-copy"><b>{{ resident.houseName }}</b><small>{{ residents.length }} {{ tr('Mitglieder zuhause') }}</small></span><svg class="home-chevron" [class.collapsed]="overviewCollapsed" viewBox="0 0 20 20" aria-hidden="true"><path d="m5 7 5 5 5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        <div class="overview-navigation" id="overview-navigation" *ngIf="!overviewCollapsed">
          <span class="nav-caption">{{ tr('ÜBERSICHT') }}</span>
          <nav><button *ngFor="let item of navigation" [class.current]="page === item.id" (click)="page = item.id"><span class="nav-icon">{{ item.icon }}</span>{{ tr(item.label) }}<span class="nav-count" *ngIf="item.id === 'cleaning' && openTasks.length">{{ openTasks.length }}</span></button></nav>
        </div>
        <div class="sidebar-bottom"><div class="sidebar-tip"><span>✳</span><p>{{ tr('Ein Zuhause wird schöner, wenn alle mit anpacken.') }}</p></div><button class="profile-button" (click)="page = 'members'"><span class="avatar">{{ initials(resident.name) }}</span><span class="profile-label"><b>{{ resident.name }}</b><small>{{ resident.email }}</small></span><span class="chevron">···</span></button><button class="logout" (click)="signOut()">{{ tr('Abmelden') }} <span>↗</span></button></div>
        <div class="sidebar-resize-handle" role="separator" aria-orientation="vertical" aria-label="Breite der Seitenleiste ändern" [attr.aria-valuenow]="sidebarWidth" aria-valuemin="220" aria-valuemax="420" tabindex="0" (pointerdown)="startSidebarResize($event)" (pointermove)="resizeSidebar($event)" (pointerup)="stopSidebarResize($event)" (pointercancel)="stopSidebarResize($event)" (keydown)="resizeSidebarWithKeyboard($event)"></div>
      </aside>
      <main class="main-area">
        <header class="topbar"><div class="breadcrumb">{{ resident.houseName }} <span>/</span> {{ tr(pageTitle) }}</div><div class="top-actions"><label class="language-picker top-language-picker"><span class="sr-only">{{ tr('Sprache') }}</span><select [ngModel]="language" name="topLanguage" (ngModelChange)="setLanguage($event)" [attr.aria-label]="tr('Sprache')"><option value="de">DE</option><option value="fr">FR</option><option value="en">EN</option></select></label><span class="today">{{ today | date:'EEEE, d. MMMM':'':locale }}</span><button class="avatar small-avatar" (click)="page = 'members'">{{ initials(resident.name) }}</button></div></header>
        <div class="content" *ngIf="page === 'dashboard'">
          <section class="welcome"><div class="welcome-copy"><span class="kicker">{{ today | date:'EEEE, d. MMMM':'':locale | uppercase }}</span><h1>{{ tr('Hallo') }} {{ firstName }},<br>{{ tr('schön, dass du da bist.') }} <span>✳</span></h1><p>{{ tr('Hier ist euer Zuhause auf einen Blick.') }}</p></div></section>
          <div class="stats-grid">
            <article class="stat-card sage"><div class="stat-carousel" role="group" aria-roledescription="carousel" [attr.aria-label]="tr('Einblicke in den WG-Putzalltag')" (mouseenter)="cleaningCarouselPaused = true" (mouseleave)="cleaningCarouselPaused = false" (focusin)="cleaningCarouselPaused = true" (focusout)="cleaningCarouselPaused = false"><img [src]="cleaningSlides[cleaningSlideIndex].src" [alt]="tr(cleaningSlides[cleaningSlideIndex].title)" loading="lazy"><div class="stat-carousel-shade"></div><div class="stat-carousel-title"><span>{{ tr('Putzplan') }}</span><b>{{ tr(cleaningSlides[cleaningSlideIndex].title) }}</b></div><div class="stat-carousel-controls"><button type="button" (click)="previousCleaningSlide()" [attr.aria-label]="tr('Vorheriges Bild')">‹</button><button type="button" (click)="nextCleaningSlide()" [attr.aria-label]="tr('Nächstes Bild')">›</button></div><div class="stat-carousel-dots"><button type="button" *ngFor="let slide of cleaningSlides; let i = index" [class.active]="i === cleaningSlideIndex" (click)="showCleaningSlide(i)" [attr.aria-label]="tr('Bild auswählen') + ' ' + (i + 1)" [attr.aria-current]="i === cleaningSlideIndex ? 'true' : null"></button></div></div><strong>{{ openTasks.length }}</strong><p>{{ tr('Aufgaben offen') }}</p><div class="stat-foot">{{ doneTasks.length }} {{ tr('von') }} {{ tasks.length }} {{ tr('erledigt') }} <button (click)="page='cleaning'">{{ tr('Ansehen →') }}</button></div></article>
            <article class="stat-card cream"><div class="stat-carousel" role="group" aria-roledescription="carousel" [attr.aria-label]="tr('Einkaufsliste')" (mouseenter)="shoppingCarouselPaused = true" (mouseleave)="shoppingCarouselPaused = false" (focusin)="shoppingCarouselPaused = true" (focusout)="shoppingCarouselPaused = false"><img [src]="shoppingSlides[shoppingSlideIndex].src" [alt]="tr(shoppingSlides[shoppingSlideIndex].title)" loading="lazy"><div class="stat-carousel-shade"></div><div class="stat-carousel-title"><span>{{ tr('Einkaufsliste') }}</span><b>{{ tr(shoppingSlides[shoppingSlideIndex].title) }}</b></div><div class="stat-carousel-controls"><button type="button" (click)="previousShoppingSlide()" [attr.aria-label]="tr('Vorheriges Bild')">‹</button><button type="button" (click)="nextShoppingSlide()" [attr.aria-label]="tr('Nächstes Bild')">›</button></div><div class="stat-carousel-dots"><button type="button" *ngFor="let slide of shoppingSlides; let i = index" [class.active]="i === shoppingSlideIndex" (click)="showShoppingSlide(i)" [attr.aria-label]="tr('Bild auswählen') + ' ' + (i + 1)" [attr.aria-current]="i === shoppingSlideIndex ? 'true' : null"></button></div></div><strong>{{ openGroceries.length }}</strong><p>{{ tr('Dinge auf der Liste') }}</p><div class="stat-foot">{{ tr('Gemeinsam geplant') }} <button (click)="page='shopping'">{{ tr('Ansehen →') }}</button></div></article>
            <article class="stat-card lilac"><div class="stat-carousel" role="group" aria-roledescription="carousel" [attr.aria-label]="tr('WG-KASSE')" (mouseenter)="cashCarouselPaused = true" (mouseleave)="cashCarouselPaused = false" (focusin)="cashCarouselPaused = true" (focusout)="cashCarouselPaused = false"><img [src]="cashSlides[cashSlideIndex].src" [alt]="tr(cashSlides[cashSlideIndex].title)" loading="lazy"><div class="stat-carousel-shade"></div><div class="stat-carousel-title"><span>{{ tr('WG-KASSE') }}</span><b>{{ tr(cashSlides[cashSlideIndex].title) }}</b></div><div class="stat-carousel-controls"><button type="button" (click)="previousCashSlide()" [attr.aria-label]="tr('Vorheriges Bild')">‹</button><button type="button" (click)="nextCashSlide()" [attr.aria-label]="tr('Nächstes Bild')">›</button></div><div class="stat-carousel-dots"><button type="button" *ngFor="let slide of cashSlides; let i = index" [class.active]="i === cashSlideIndex" (click)="showCashSlide(i)" [attr.aria-label]="tr('Bild auswählen') + ' ' + (i + 1)" [attr.aria-current]="i === cashSlideIndex ? 'true' : null"></button></div></div><strong>{{ totalExpenses | currency:'EUR':'symbol':'1.2-2':locale }}</strong><p>{{ tr('Gemeinsame Ausgaben gesamt') }}</p><div class="stat-foot">{{ expenses.length }} {{ tr('gemeinsame Einkäufe') }} <button (click)="page='expenses'">{{ tr('Ansehen →') }}</button></div></article>
          </div>
          <div class="dashboard-grid"><section class="panel chore-panel"><div class="panel-head"><div><span class="kicker">{{ tr('KLEINE SCHRITTE, GUTES GEFÜHL') }}</span><h2>{{ tr('Als Nächstes dran') }}</h2></div><button class="text-link" (click)="page='cleaning'">{{ tr('Zum Putzplan →') }}</button></div><div class="compact-task" *ngFor="let task of tasks.slice(0,4)"><button class="check" [class.checked]="task.completed" (click)="toggleTask(task)">{{ task.completed ? '✓' : '' }}</button><span class="compact-copy" [class.struck]="task.completed"><b>{{ translateTaskTitle(task.title) }}</b><small>{{ task.assignee }} <span>·</span> {{ dueLabel(task.dueDate) }}</small></span><span class="task-tag">{{ tr(task.room) }}</span></div><div class="empty" *ngIf="!tasks.length">{{ tr('Noch keine Aufgaben. Erstellt euren Putzplan gemeinsam.') }}</div></section>
            <section class="panel balance-panel"><div class="panel-head"><div><span class="kicker">{{ tr('GEMEINSAM FAIR') }}</span><h2>{{ tr('Kostenübersicht') }}</h2></div><button class="round-link" (click)="page='expenses'">↗</button></div><p class="muted small-copy">{{ tr('Eure WG-Ausgaben im Überblick') }}</p><div class="balance-row" *ngFor="let member of residents"><span class="avatar member-avatar">{{ initials(member.name) }}</span><b>{{ member.name }}</b><span class="balance-value" [class.positive]="balance(member.name) >= 0">{{ balance(member.name) >= 0 ? '+' : '' }}{{ balance(member.name) | currency:'EUR':'symbol':'1.2-2':locale }}</span></div><div class="empty" *ngIf="!expenses.length">{{ tr('Erfasst eure erste gemeinsame Ausgabe.') }}</div><button class="outline wide" (click)="page='expenses'">{{ tr('Ausgaben verwalten') }}</button></section></div>
          <div class="bottom-banner"><span class="banner-star">✳</span><div><b>{{ tr('Zusammen klappt’s leichter.') }}</b><p>{{ tr('Jeder kleine Beitrag macht euren Alltag ein bisschen besser.') }}</p></div><span class="banner-flower">✿</span></div>
        </div>

        <div class="content" *ngIf="page === 'cleaning'">
          <section class="page-intro"><span class="kicker">{{ tr('ORDNUNG, DIE SICH GUT ANFÜHLT') }}</span><h1>{{ tr('Euer Putzplan') }}</h1><p>{{ tr('Wer macht was und bis wann? Wiederkehrende Aufgaben rotieren automatisch.') }}</p></section>
          <div class="cleaning-layout"><section class="cleaning-main"><div class="module-toolbar"><div class="segmented"><button [class.selected]="taskFilter === 'all'" (click)="taskFilter='all'">{{ tr('Alle Aufgaben') }}</button><button [class.selected]="taskFilter === 'mine'" (click)="taskFilter='mine'">{{ tr('Meine Aufgaben') }}</button></div><button class="primary" (click)="showTaskForm=true">{{ tr('＋ Aufgabe') }}</button></div>
              <div class="panel task-board"><div class="full-task cleaning-row" *ngFor="let task of visibleTasks"><button class="check" [class.checked]="task.completed" (click)="toggleTask(task)">{{ task.completed ? '✓' : '' }}</button><div class="full-task-copy" [class.struck]="task.completed"><b>{{ translateTaskTitle(task.title) }}</b><small>{{ tr(task.room) }} · {{ task.assignee }} · fällig {{ dueLabel(task.dueDate) }}<span *ngIf="task.recurrence !== 'NONE'"> · {{ recurrenceLabel(task.recurrence) }}</span></small></div><button class="icon-button" (click)="deleteTask(task.id)" aria-label="Aufgabe löschen">×</button></div><div class="empty roomy" *ngIf="!visibleTasks.length">{{ tr('Noch keine Aufgaben. Leg die erste an – zum Beispiel „Bad putzen“.') }}</div></div>
            </section><aside class="panel fairness-panel"><h2><span>♜</span> {{ tr('Fairness-Übersicht') }}</h2><p>{{ tr('Erledigte Aufgaben der letzten 30 Tage') }}</p><div class="fairness-member" *ngFor="let member of residents"><div class="fairness-label"><span class="avatar member-avatar">{{ initials(member.name) }}</span><b>{{ member.name }}</b><span>{{ completedRecently(member.name) }}</span></div><div class="fairness-track"><span [style.width.%]="fairnessPercent(member.name)"></span></div></div><div class="empty" *ngIf="!residents.length">{{ tr('Mitglieder werden geladen.') }}</div></aside></div>
        </div>

        <div class="content" *ngIf="page === 'shopping'">
          <section class="page-intro"><span class="kicker">{{ tr('GEMEINSAM PLANEN') }}</span><h1>{{ tr('Einkaufsliste') }}</h1><p>{{ tr('Gemeinsam planen, wer was mitbringt nach Kategorien sortiert.') }}</p></section>
          <section class="panel module-panel shopping-form-panel"><form class="inline-form shopping-form" (ngSubmit)="addGrocery()"><label>{{ tr('Artikel') }}<input name="groceryName" [(ngModel)]="newGroceryName" placeholder="z. B. Hafermilch" required maxlength="120"></label><label>{{ tr('Menge') }}<input name="quantity" [(ngModel)]="newGroceryQuantity" placeholder="z. B. 2 l" required maxlength="80"></label><label>{{ tr('Kategorie') }}<select name="groceryCategory" [(ngModel)]="newGroceryCategory"><option *ngFor="let category of groceryCategories" [value]="category">{{ tr(category) }}</option></select></label><button class="primary">{{ tr('＋ Hinzufügen') }}</button></form></section>
          <section class="shopping-empty" *ngIf="!openGroceries.length">{{ tr('Die Liste ist leer alles da!') }}</section>
          <section class="panel module-panel category-list" *ngFor="let category of groceryCategoriesInUse"><div class="category-heading"><h2>{{ tr(category) }}</h2><span>{{ groceriesForCategory(category).length }} Artikel</span></div><div class="full-task grocery-row" *ngFor="let item of groceriesForCategory(category)"><button class="check" [class.checked]="item.purchased" (click)="toggleGrocery(item)">{{ item.purchased ? '✓' : '' }}</button><div class="full-task-copy"><b>{{ item.name }} <span class="grocery-quantity">{{ item.quantity }}</span></b><small>hinzugefügt von {{ item.addedBy }}</small></div><button class="icon-button" (click)="deleteGrocery(item.id)" aria-label="Artikel löschen">×</button></div></section>
          <section class="basket-section" *ngIf="purchasedGroceries.length"><div class="basket-heading"><span>Im Korb ({{ purchasedGroceries.length }})</span><button (click)="clearPurchased()">{{ tr('Erledigte entfernen') }}</button></div><div class="panel purchased-list"><div class="full-task grocery-row" *ngFor="let item of purchasedGroceries"><button class="check checked" (click)="toggleGrocery(item)" aria-label="Wieder auf die Einkaufsliste setzen">✓</button><div class="full-task-copy struck"><b>{{ item.name }} <span class="grocery-quantity">{{ item.quantity }}</span></b><small>gekauft von {{ item.purchasedBy }}</small></div><button class="icon-button" (click)="deleteGrocery(item.id)" aria-label="Artikel entfernen">×</button></div></div></section>
        </div>

        <div class="content" *ngIf="page === 'expenses'"><section class="page-intro"><span class="kicker">{{ tr('TRANSPARENT UND FAIR') }}</span><h1>{{ tr('WG-Kosten') }}</h1><p>{{ tr('Gemeinsame Ausgaben erfassen und den Überblick behalten.') }}</p></section><div class="expense-totals"><article class="panel total-panel"><span class="kicker">{{ tr('AUSGABEN INSGESAMT') }}</span><strong>{{ totalExpenses | currency:'EUR':'symbol':'1.2-2':locale }}</strong><small>{{ expenses.length }} erfasste Ausgaben</small></article><article class="panel total-panel"><span class="kicker">{{ tr('ANTEIL PRO PERSON') }}</span><strong>{{ sharePerPerson | currency:'EUR':'symbol':'1.2-2':locale }}</strong><small>fair geteilt durch {{ residents.length }} Mitglieder</small></article></div><section class="panel module-panel"><div class="panel-head"><div><span class="kicker">{{ tr('NEUE AUSGABE') }}</span><h2>{{ tr('Gemeinsamen Einkauf eintragen') }}</h2></div></div><form class="inline-form expense-form" (ngSubmit)="addExpense()"><input name="expenseTitle" [(ngModel)]="newExpenseTitle" placeholder="z. B. Putzmittel" required maxlength="120"><input name="amount" [(ngModel)]="newExpenseAmount" type="number" min="0.01" step="0.01" placeholder="Betrag in €" required><select name="paidBy" [(ngModel)]="newExpensePayer"><option *ngFor="let member of residents" [value]="member.name">Bezahlt: {{ member.name }}</option></select><input name="expenseDate" [(ngModel)]="newExpenseDate" type="date" required><button class="primary">{{ tr('＋ Speichern') }}</button></form></section><section class="panel module-panel expense-list"><div class="panel-head"><div><span class="kicker">{{ tr('ALLE EINTRÄGE') }}</span><h2>{{ tr('Letzte Ausgaben') }}</h2></div></div><div class="full-task" *ngFor="let expense of expenses"><span class="expense-symbol">€</span><div class="full-task-copy"><b>{{ expense.title }}</b><small>{{ expense.paidBy }} hat bezahlt · {{ expense.expenseDate | date:'d. MMM yyyy':'':locale }}</small></div><b class="expense-amount">{{ expense.amount | currency:'EUR':'symbol':'1.2-2':locale }}</b><button class="icon-button" (click)="deleteExpense(expense.id)" aria-label="Ausgabe löschen">×</button></div><div class="empty roomy" *ngIf="!expenses.length">{{ tr('Noch keine Ausgaben eingetragen.') }}</div></section><section class="panel module-panel"><div class="panel-head"><div><span class="kicker">{{ tr('FAIRE AUFTEILUNG') }}</span><h2>{{ tr('Wer hat wie viel vorgestreckt?') }}</h2></div></div><div class="balance-row detailed" *ngFor="let member of residents"><span class="avatar member-avatar">{{ initials(member.name) }}</span><b>{{ member.name }}</b><span class="balance-label">{{ balance(member.name) >= 0 ? 'bekommt zurück' : 'hat noch offen' }}</span><strong class="balance-value" [class.positive]="balance(member.name)>=0">{{ abs(balance(member.name)) | currency:'EUR':'symbol':'1.2-2':locale }}</strong></div></section></div>

        <div class="content" *ngIf="page === 'members'"><section class="page-intro"><span class="kicker">{{ tr('EURE WG, EUER TEAM') }}</span><h1>{{ tr('Profil & WG') }}</h1><p>{{ tr('Verwalte dein Konto, deine Sicherheit und deine Wohngemeinschaft.') }}</p></section><div class="settings-grid">
          <section class="panel settings-panel"><h2>♙ &nbsp; {{ tr('Mein Konto') }}</h2><p class="muted">{{ resident.email }}</p><form class="profile-edit" (ngSubmit)="saveProfile()"><label>{{ tr('Anzeigename') }}<input name="profileName" [(ngModel)]="profileName" required maxlength="100"></label><button class="primary">{{ tr('Speichern') }}</button></form><div class="settings-divider"></div><h3>◇ &nbsp; {{ tr('Passwort ändern') }}</h3><form class="password-form" (ngSubmit)="changePassword()"><label>{{ tr('Aktuelles Passwort') }}<div class="password-field"><input name="currentPassword" [(ngModel)]="currentPassword" [type]="showCurrentPassword ? 'text' : 'password'" required><button type="button" class="password-visibility" (click)="showCurrentPassword = !showCurrentPassword" [attr.aria-pressed]="showCurrentPassword">{{ tr(showCurrentPassword ? 'Verbergen' : 'Anzeigen') }}</button></div></label><div class="password-pair"><label>{{ tr('Neues Passwort') }}<div class="password-field"><input name="newPassword" [(ngModel)]="newPassword" [type]="showNewPassword ? 'text' : 'password'" minlength="8" required><button type="button" class="password-visibility" (click)="showNewPassword = !showNewPassword" [attr.aria-pressed]="showNewPassword">{{ tr(showNewPassword ? 'Verbergen' : 'Anzeigen') }}</button></div></label><label>{{ tr('Wiederholen') }}<div class="password-field"><input name="repeatPassword" [(ngModel)]="repeatPassword" [type]="showRepeatPassword ? 'text' : 'password'" minlength="8" required><button type="button" class="password-visibility" (click)="showRepeatPassword = !showRepeatPassword" [attr.aria-pressed]="showRepeatPassword">{{ tr(showRepeatPassword ? 'Verbergen' : 'Anzeigen') }}</button></div></label></div><button class="primary">{{ tr('Passwort ändern') }}</button></form></section>
          <section class="panel settings-panel"><h2>⌂ &nbsp; Meine WG</h2><p class="muted">{{ residents.length }} {{ residents.length === 1 ? 'Mitglied' : 'Mitglieder' }}</p><div class="setting-label"><label for="houseName">{{ tr('Name der WG') }}</label><div class="setting-edit"><input id="houseName" name="houseName" [(ngModel)]="houseName" [disabled]="!resident.admin"><button class="outline" (click)="saveHouseName()" [disabled]="!resident.admin">{{ tr('Speichern') }}</button></div></div><div><label class="setting-label invite-label">{{ tr('Einladungscode') }}</label><div class="invite-code-row" *ngIf="resident.admin && resident.inviteCode"><code>{{ resident.inviteCode }}</code><button class="icon-button" (click)="copyInviteCode()" aria-label="Einladungscode kopieren">▢</button><button class="icon-button" (click)="rotateInviteCode()" aria-label="Neuen Einladungscode erzeugen">⟳</button></div><p class="muted invite-help" *ngIf="resident.admin && resident.inviteCode">{{ tr('Teile den Code mit neuen Mitbewohner:innen, damit sie beitreten können.') }}</p><p class="muted invite-help" *ngIf="!resident.admin">{{ tr('Nur Admins können den Einladungscode sehen.') }}</p><p class="muted invite-help" *ngIf="resident.admin && resident.inviteCodeExpiresAt">{{ tr('Code gültig bis') }} {{ resident.inviteCodeExpiresAt | date:'mediumDate':'':locale }}</p></div><div class="settings-divider"></div><div class="member-card compact-member" *ngFor="let member of residents"><span class="avatar member-avatar">{{ initials(member.name) }}</span><div class="full-task-copy"><b>{{ member.name }} <span class="muted" *ngIf="member.id === resident.id">{{ tr('(du)') }}</span></b><small>{{ member.email }}</small></div><span class="member-role">{{ member.admin ? 'Admin' : 'Mitglied' }}</span></div><button class="leave-button" (click)="leaveHouse()">⇥ &nbsp; WG verlassen</button></section>
        </div></div>

        <div class="modal-backdrop" *ngIf="showTaskForm" (click)="showTaskForm=false"><section class="task-modal" (click)="$event.stopPropagation()"><button class="modal-close" (click)="showTaskForm=false">×</button><h2>{{ tr('Neue Putzaufgabe') }}</h2><p>{{ tr('Wiederkehrende Aufgaben werden nach dem Erledigen automatisch weitergegeben.') }}</p><form class="modal-form" (ngSubmit)="addTask()"><label>{{ tr('Aufgabe') }}<input name="taskTitle" [(ngModel)]="newTaskTitle" placeholder="z. B. Bad putzen" required maxlength="120"></label><div class="modal-pair"><label>{{ tr('Raum') }}<select name="room" [(ngModel)]="newTaskRoom"><option *ngFor="let room of rooms" [value]="room">{{ room }}</option></select></label><label>{{ tr('Zuständig') }}<select name="assignee" [(ngModel)]="newTaskAssignee"><option *ngFor="let member of residents" [value]="member.name">{{ member.name }}</option></select></label></div><div class="modal-pair"><label>{{ tr('Fällig am') }}<input name="dueDate" [(ngModel)]="newTaskDate" type="date" required></label><label>{{ tr('Wiederholung') }}<select name="recurrence" [(ngModel)]="newTaskRecurrence"><option value="NONE">{{ tr('Einmalig') }}</option><option value="WEEKLY">{{ tr('Wöchentlich') }}</option><option value="BIWEEKLY">{{ tr('Alle 2 Wochen') }}</option><option value="MONTHLY">{{ tr('Monatlich') }}</option></select></label></div><button class="primary modal-submit">{{ tr('Speichern') }}</button></form></section></div>
        <div class="error-toast" *ngIf="error">{{ tr(error) }} <button (click)="error = ''">×</button></div>
        <footer class="main-footer dashboard-footer"><div class="auth-footer-brand"><img src="assets/wg-easy-icon-footer.png" alt="" width="24" height="24"><span>WG EASY</span></div><nav [attr.aria-label]="tr('Weitere Informationen')"><button type="button" (click)="authInfo = 'impressum'">{{ tr('Impressum') }}</button><button type="button" (click)="authInfo = 'privacy'">{{ tr('Datenschutz') }}</button><button type="button" (click)="authInfo = 'accessibility'">{{ tr('Barrierefreiheit') }}</button></nav><span class="auth-footer-copyright">© {{ today.getFullYear() }} WG Easy <i>·</i> {{ tr('Gemeinsam wohnen, einfacher organisieren') }}</span></footer>
        <div class="auth-info-backdrop" *ngIf="authInfo" (click)="authInfo = null">
          <section class="auth-info-dialog" role="dialog" aria-modal="true" [attr.aria-label]="tr(authInfo === 'impressum' ? 'Impressum' : authInfo === 'privacy' ? 'Datenschutz' : 'Barrierefreiheit')" (click)="$event.stopPropagation()">
            <button class="modal-close" type="button" [attr.aria-label]="tr('Schließen')" (click)="authInfo = null">×</button>
            <h2>{{ tr(authInfo === 'impressum' ? 'Impressum' : authInfo === 'privacy' ? 'Datenschutz' : 'Barrierefreiheit') }}</h2>
            <p *ngIf="authInfo === 'impressum'">{{ tr('WG Easy ist eine App zur Organisation des WG-Alltags. Betreiber- und Kontaktdaten müssen vor einer öffentlichen Bereitstellung ergänzt werden.') }}</p>
            <p *ngIf="authInfo === 'privacy'">{{ tr('WG Easy verarbeitet Kontodaten und WG-Inhalte, um Anmeldung und gemeinsame Funktionen bereitzustellen. Ergänzt vor einer öffentlichen Nutzung eine vollständige Datenschutzerklärung mit Angaben zu Betreiber, Hosting und Aufbewahrung.') }}</p>
            <p *ngIf="authInfo === 'accessibility'">{{ tr('Die Oberfläche unterstützt Tastaturbedienung, sichtbare Fokusmarkierungen und reduzierte Animationen. Wenn etwas schwer zugänglich ist, gebt uns bitte Bescheid.') }}</p>
          </section>
        </div>
      </main>
    </div>
  `
})
export class AppComponent implements OnInit, OnDestroy {
  private readonly api = inject(TaskService);
  readonly navigation: {id: Page; label: string; icon: string}[] = [
    {id: 'dashboard', label: 'Dashboard', icon: '⌂'}, {id: 'cleaning', label: 'Putzplan', icon: '✳'},
    {id: 'shopping', label: 'Einkaufsliste', icon: '☷'}, {id: 'expenses', label: 'WG-Kosten', icon: '€'},
    {id: 'members', label: 'Profil & WG', icon: '♙'}
  ];
  readonly rooms = ['Küche', 'Bad', 'Wohnzimmer', 'Flur', 'Balkon', 'Allgemein'];
  readonly groceryCategories = ['Obst & Gemüse', 'Milchprodukte', 'Backwaren', 'Getränke', 'Vorrat', 'Tiefkühl', 'Haushalt & Putzmittel', 'Sonstiges'];
  readonly cleaningSlides = [
    {src: 'assets/cleaning/jarmoluk-cleaning-268107_1920.jpg', title: 'Gemeinsam sauber halten'},
    {src: 'assets/cleaning/pixelleaf_studio-window-cleaning-10532207_1920.jpg', title: 'Fenster putzen'},
    {src: 'assets/cleaning/stevepb-ironing-403074_1920.jpg', title: 'Wäsche & Bügeln'},
    {src: 'assets/cleaning/sunriseforever-cleaning-5476959_1920.jpg', title: 'Putzroutine'},
    {src: 'assets/cleaning/sunriseforever-maid-6240789_1920.jpg', title: 'Gemeinsam anpacken'}
  ];
  readonly shoppingSlides = [
    {src: 'assets/Einkäufe/alexas_fotos-shopping-venture-2614015_1920.png', title: 'Einkäufe planen'},
    {src: 'assets/Einkäufe/flyerwerk-ec-cash-1750490_1920.jpg', title: 'Einkauf fair teilen'},
    {src: 'assets/Einkäufe/mittmac-groceries-1343141_1920.jpg', title: 'Frische Lebensmittel'},
    {src: 'assets/Einkäufe/stevepb-grocery-1232944_1920.jpg', title: 'Gemeinsam einkaufen'},
    {src: 'assets/Einkäufe/sunriseforever-girl-7024553_1920.jpg', title: 'Alles für den Alltag'}
  ];
  readonly cashSlides = [
    {src: 'assets/kasse/alexas_fotos-cashbox-1642989_1920.jpg', title: 'Gemeinsam sparen'},
    {src: 'assets/kasse/as_photography-cash-register-5610295_1920.jpg', title: 'Kassenstand im Blick'},
    {src: 'assets/kasse/neelam279-money-7325645_1920.jpg', title: 'Ausgaben teilen'},
    {src: 'assets/kasse/planet_fox-cash-box-6679069_1920.jpg', title: 'Einnahmen & Ausgaben'},
    {src: 'assets/kasse/u_mevs2b9d3l-finance-8206242_1920.jpg', title: 'Fair abrechnen'}
  ];
  cleaningSlideIndex = 0;
  shoppingSlideIndex = 0;
  cashSlideIndex = 0;
  cleaningCarouselPaused = false;
  shoppingCarouselPaused = false;
  cashCarouselPaused = false;
  private cleaningCarouselTimer?: number;
  private shoppingCarouselTimer?: number;
  private cashCarouselTimer?: number;
  resident: Resident | null = null;
  residents: Resident[] = [];
  tasks: Task[] = [];
  groceries: GroceryItem[] = [];
  expenses: Expense[] = [];
  page: Page = 'dashboard';
  taskFilter: 'all' | 'mine' = 'all';
  today = new Date();
  checkingSession = true;
  language: Language = 'de';
  get locale(): string { return this.language === 'fr' ? 'fr-FR' : this.language === 'en' ? 'en-GB' : 'de-DE'; }
  registerMode = false;
  authInfo: 'impressum' | 'privacy' | 'accessibility' | null = null;
  forgotPasswordMode = false;
  resetPasswordMode = false;
  overviewCollapsed = false;
  sidebarWidth = 244;
  private resizingSidebar = false;
  busy = false;
  error = '';
  notice = '';
  authName = ''; authEmail = ''; authPassword = ''; profileName = ''; showTaskForm = false;
  showAuthPassword = false; showResetPassword = false; showResetPasswordConfirm = false;
  showCurrentPassword = false; showNewPassword = false; showRepeatPassword = false;
  resetToken = ''; resetPassword = ''; resetPasswordConfirm = '';
  newHouseName = ''; joinCode = '';
  newTaskTitle = ''; newTaskAssignee = ''; newTaskDate = this.tomorrow(); newTaskRoom = 'Küche'; newTaskRecurrence: Task['recurrence'] = 'NONE';
  newGroceryName = ''; newGroceryQuantity = ''; newGroceryCategory = 'Sonstiges';
  newExpenseTitle = ''; newExpenseAmount: number | null = null; newExpensePayer = ''; newExpenseDate = new Date().toISOString().slice(0, 10);
  houseName = ''; currentPassword = ''; newPassword = ''; repeatPassword = '';

  ngOnInit(): void {
    this.cleaningCarouselTimer = window.setInterval(() => {
      if (!this.cleaningCarouselPaused && !document.hidden && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) this.nextCleaningSlide();
    }, 6000);
    this.shoppingCarouselTimer = window.setInterval(() => {
      if (!this.shoppingCarouselPaused && !document.hidden && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) this.nextShoppingSlide();
    }, 6000);
    this.cashCarouselTimer = window.setInterval(() => {
      if (!this.cashCarouselPaused && !document.hidden && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) this.nextCashSlide();
    }, 6000);
    try {
      const savedLanguage = localStorage.getItem('wgeasy.language');
      if (savedLanguage === 'de' || savedLanguage === 'fr' || savedLanguage === 'en') this.language = savedLanguage;
    } catch { /* Keep German when browser storage is unavailable. */ }
    document.documentElement.lang = this.language;
    this.loadSidebarPreferences();
    const resetToken = new URLSearchParams(window.location.search).get('resetToken');
    if (resetToken) {
      this.resetToken = resetToken;
      this.resetPasswordMode = true;
      window.history.replaceState({}, document.title, window.location.pathname);
    }
    this.api.csrf().subscribe({
      next: () => this.api.me().subscribe({next: user => {this.setResident(user); if (user.houseId) this.loadData(); else this.checkingSession = false;}, error: () => this.checkingSession = false}),
      error: () => {this.checkingSession = false; this.fail('Die Anmeldung ist gerade nicht erreichbar.');}
    });
  }
  ngOnDestroy(): void {
    if (this.cleaningCarouselTimer !== undefined) window.clearInterval(this.cleaningCarouselTimer);
    if (this.shoppingCarouselTimer !== undefined) window.clearInterval(this.shoppingCarouselTimer);
    if (this.cashCarouselTimer !== undefined) window.clearInterval(this.cashCarouselTimer);
  }
  get firstName(): string { return this.resident?.name.split(' ')[0] ?? ''; }
  get pageTitle(): string { return this.navigation.find(item => item.id === this.page)?.label ?? 'Dashboard'; }
  get openTasks(): Task[] { return this.tasks.filter(item => !item.completed); }
  get doneTasks(): Task[] { return this.tasks.filter(item => item.completed); }
  get visibleTasks(): Task[] { return this.taskFilter === 'mine' ? this.tasks.filter(item => item.assignee === this.resident?.name) : this.tasks; }
  get openGroceries(): GroceryItem[] { return this.groceries.filter(item => !item.purchased); }
  get purchasedGroceries(): GroceryItem[] { return this.groceries.filter(item => item.purchased); }
  get groceryCategoriesInUse(): string[] { return this.groceryCategories.filter(category => this.groceriesForCategory(category).length > 0); }
  get totalExpenses(): number { return this.expenses.reduce((sum, item) => sum + Number(item.amount), 0); }
  get sharePerPerson(): number { return this.residents.length ? this.totalExpenses / this.residents.length : 0; }

  tr(text: string): string {
    return this.language === 'de' ? text : TRANSLATIONS[this.language][text] ?? text;
  }

  translateTaskTitle(title: string): string {
    const normalized = title.trim().toLocaleLowerCase('de-DE').replace(/[.!?]+$/, '');
    if (this.language === 'de' || !normalized) return title;
    return TASK_TITLE_TRANSLATIONS[this.language][normalized] ?? title;
  }

  setLanguage(language: Language): void {
    this.language = language;
    document.documentElement.lang = language;
    try { localStorage.setItem('wgeasy.language', language); } catch { /* Language stays active for this session. */ }
  }

  previousCleaningSlide(): void {
    this.cleaningSlideIndex = (this.cleaningSlideIndex - 1 + this.cleaningSlides.length) % this.cleaningSlides.length;
  }

  nextCleaningSlide(): void {
    this.cleaningSlideIndex = (this.cleaningSlideIndex + 1) % this.cleaningSlides.length;
  }

  showCleaningSlide(index: number): void {
    if (index >= 0 && index < this.cleaningSlides.length) this.cleaningSlideIndex = index;
  }

  previousShoppingSlide(): void {
    this.shoppingSlideIndex = (this.shoppingSlideIndex - 1 + this.shoppingSlides.length) % this.shoppingSlides.length;
  }

  nextShoppingSlide(): void {
    this.shoppingSlideIndex = (this.shoppingSlideIndex + 1) % this.shoppingSlides.length;
  }

  showShoppingSlide(index: number): void {
    if (index >= 0 && index < this.shoppingSlides.length) this.shoppingSlideIndex = index;
  }

  previousCashSlide(): void {
    this.cashSlideIndex = (this.cashSlideIndex - 1 + this.cashSlides.length) % this.cashSlides.length;
  }

  nextCashSlide(): void {
    this.cashSlideIndex = (this.cashSlideIndex + 1) % this.cashSlides.length;
  }

  showCashSlide(index: number): void {
    if (index >= 0 && index < this.cashSlides.length) this.cashSlideIndex = index;
  }

  toggleOverview(): void {
    this.overviewCollapsed = !this.overviewCollapsed;
    try { localStorage.setItem('wgeasy.overview-collapsed', String(this.overviewCollapsed)); } catch { /* Storage may be disabled. */ }
  }

  startSidebarResize(event: PointerEvent): void {
    if (window.matchMedia('(max-width: 760px)').matches) return;
    this.resizingSidebar = true;
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    this.resizeSidebar(event);
    event.preventDefault();
  }

  resizeSidebar(event: PointerEvent): void {
    if (!this.resizingSidebar) return;
    this.sidebarWidth = Math.min(420, Math.max(220, Math.round(event.clientX)));
  }

  stopSidebarResize(event: PointerEvent): void {
    if (!this.resizingSidebar) return;
    this.resizingSidebar = false;
    try {
      localStorage.setItem('wgeasy.sidebar-width', String(this.sidebarWidth));
      const handle = event.currentTarget as HTMLElement;
      if (handle.hasPointerCapture(event.pointerId)) handle.releasePointerCapture(event.pointerId);
    } catch { /* Storage or pointer capture may be unavailable. */ }
  }

  resizeSidebarWithKeyboard(event: KeyboardEvent): void {
    const step = event.shiftKey ? 32 : 16;
    const next = event.key === 'ArrowLeft' ? this.sidebarWidth - step
      : event.key === 'ArrowRight' ? this.sidebarWidth + step
      : event.key === 'Home' ? 220
      : event.key === 'End' ? 420
      : null;
    if (next === null) return;
    event.preventDefault();
    this.sidebarWidth = Math.min(420, Math.max(220, next));
    try { localStorage.setItem('wgeasy.sidebar-width', String(this.sidebarWidth)); } catch { /* Storage may be disabled. */ }
  }

  private loadSidebarPreferences(): void {
    try {
      const width = Number(localStorage.getItem('wgeasy.sidebar-width'));
      if (Number.isFinite(width) && width >= 220 && width <= 420) this.sidebarWidth = width;
      this.overviewCollapsed = localStorage.getItem('wgeasy.overview-collapsed') === 'true';
    } catch { /* Keep defaults when browser storage is unavailable. */ }
  }

  openPasswordReset(): void {
    this.error = '';
    this.notice = '';
    this.forgotPasswordMode = true;
  }

  returnToLogin(): void {
    this.forgotPasswordMode = false;
    this.resetPasswordMode = false;
    this.registerMode = false;
    this.resetToken = '';
    this.resetPassword = '';
    this.resetPasswordConfirm = '';
    this.error = '';
    this.notice = '';
  }

  requestPasswordReset(): void {
    this.busy = true;
    this.error = '';
    this.notice = '';
    this.api.requestPasswordReset(this.authEmail).subscribe({
      next: response => { this.busy = false; this.notice = response.message; },
      error: error => { this.busy = false; this.error = this.apiMessage(error, 'Der Reset-Link konnte nicht versendet werden.'); }
    });
  }

  submitPasswordReset(): void {
    if (this.resetPassword !== this.resetPasswordConfirm) {
      this.error = 'Die neuen Passwörter stimmen nicht überein.';
      return;
    }
    this.busy = true;
    this.error = '';
    this.api.confirmPasswordReset({token: this.resetToken, newPassword: this.resetPassword}).subscribe({
      next: () => {
        this.busy = false;
        this.resetPasswordMode = false;
        this.resetToken = '';
        this.resetPassword = '';
        this.resetPasswordConfirm = '';
        this.notice = 'Dein Passwort wurde geändert. Du kannst dich jetzt anmelden.';
      },
      error: error => { this.busy = false; this.error = this.apiMessage(error, 'Der Link ist ungültig oder abgelaufen. Fordere bitte einen neuen an.'); }
    });
  }

  loadData(): void {
    this.checkingSession = false;
    this.api.residents().subscribe({next: list => {this.residents = list; this.newTaskAssignee = this.resident?.name ?? ''; this.newExpensePayer = this.resident?.name ?? '';}, error: () => this.fail('Mitglieder konnten nicht geladen werden.')});
    this.api.list().subscribe({next: data => this.tasks = data, error: () => this.fail('Putzplan konnte nicht geladen werden.')});
    this.api.groceries().subscribe({next: data => this.groceries = data, error: () => this.fail('Einkaufsliste konnte nicht geladen werden.')});
    this.api.expenses().subscribe({next: data => this.expenses = data, error: () => this.fail('Ausgaben konnten nicht geladen werden.')});
  }
  authenticate(): void {
    this.busy = true; this.error = '';
    const request = this.registerMode
      ? this.api.register({name: this.authName, email: this.authEmail, password: this.authPassword})
      : this.api.login({email: this.authEmail, password: this.authPassword});
    request.subscribe({next: user => {this.setResident(user); this.busy = false; if (user.houseId) this.loadData();}, error: err => {
      this.busy = false;
      this.error = err.status === 0
        ? 'Der Server ist nicht erreichbar. Starte zuerst Datenbank und Backend.'
        : err.status === 401
          ? 'E-Mail-Adresse oder Passwort stimmen nicht.'
        : err.status === 403
            ? 'Die Sicherheitsprüfung ist abgelaufen. Bitte lade die Seite neu und versuche es erneut.'
            : err.status === 429
              ? 'Zu viele fehlgeschlagene Anmeldeversuche. Bitte warte 15 Minuten.'
              : err.status === 409
              ? 'Diese E-Mail ist bereits registriert.'
              : this.registerMode
                ? 'Konto konnte nicht erstellt werden. Bitte prüfe Name, E-Mail-Adresse und Passwort.'
                : 'Anmeldung fehlgeschlagen. Bitte versuche es erneut.';
    }});
  }
  createHouse(): void {
    if (!this.newHouseName.trim()) return;
    this.busy = true;
    this.api.createHouse(this.newHouseName).subscribe({next: () => this.refreshProfile(), error: err => {this.busy = false; this.fail(this.apiMessage(err, 'Die WG konnte nicht erstellt werden.'));}});
  }
  joinHouse(): void {
    if (!this.joinCode.trim()) return;
    this.busy = true;
    this.api.joinHouse(this.joinCode.toUpperCase()).subscribe({next: () => this.refreshProfile(), error: err => {
      this.busy = false;
      const message = err.status === 404
        ? this.tr('Der Einladungscode ist ungültig oder abgelaufen.')
        : err.status === 429
          ? this.tr('Zu viele ungültige Einladungscode-Versuche. Bitte warte 15 Minuten.')
          : this.apiMessage(err, 'WG mit diesem Einladungscode nicht gefunden.');
      this.fail(message);
    }});
  }
  private refreshProfile(): void {
    this.api.me().subscribe({next: user => {this.setResident(user); this.busy = false; this.loadData();}, error: () => {this.busy = false; this.fail('WG konnte nicht geladen werden.');}});
  }
  signOut(): void {
    this.authEmail = '';
    this.authPassword = '';
    this.showAuthPassword = false;
    this.api.logout().subscribe({
      next: () => window.location.replace(window.location.pathname),
      error: () => this.fail('Abmeldung fehlgeschlagen.')
    });
  }
  saveProfile(): void {if (!this.resident) return; this.busy = true; this.api.updateProfile(this.profileName).subscribe({next: user => {this.setResident(user); this.residents = this.residents.map(item => item.id === user.id ? user : item); this.busy = false;}, error: () => {this.busy = false; this.fail('Profil konnte nicht gespeichert werden.');}});}
  changePassword(): void {
    if (this.newPassword !== this.repeatPassword) {this.fail('Die neuen Passwörter stimmen nicht überein.'); return;}
    this.api.changePassword({currentPassword: this.currentPassword, newPassword: this.newPassword}).subscribe({next: () => {this.currentPassword = ''; this.newPassword = ''; this.repeatPassword = ''; this.fail('Passwort wurde geändert.');}, error: err => this.fail(this.apiMessage(err, 'Passwort konnte nicht geändert werden.'))});
  }
  saveHouseName(): void {this.api.renameHouse(this.houseName).subscribe({next: house => this.applyHouse(house), error: () => this.fail('WG-Name konnte nicht gespeichert werden.')});}
  rotateInviteCode(): void {if (!window.confirm('Der bisherige Einladungscode wird ungültig. Neuen Code erzeugen?')) return; this.api.rotateInviteCode().subscribe({next: house => this.applyHouse(house), error: () => this.fail('Einladungscode konnte nicht geändert werden.')});}
  copyInviteCode(): void {if (this.resident?.inviteCode) navigator.clipboard.writeText(this.resident.inviteCode).then(() => this.fail('Einladungscode kopiert.')).catch(() => this.fail('Code bitte manuell kopieren.'));}
  leaveHouse(): void {
    const lastAdmin = Boolean(this.resident?.admin && this.residents.length === 1);
    const message = lastAdmin
      ? 'Du bist das letzte WG-Mitglied. Beim Verlassen werden auch alle Aufgaben, Einkäufe und Ausgaben dieser WG gelöscht. Fortfahren?'
      : 'Möchtest du diese WG wirklich verlassen? Wenn du Admin bist, wird die Adminrolle an das älteste verbleibende Mitglied übertragen.';
    if (!window.confirm(message)) return;
    this.api.leaveHouse().subscribe({next: () => this.api.me().subscribe({next: user => {this.setResident(user); this.residents = []; this.tasks = []; this.groceries = []; this.expenses = [];}, error: () => this.fail('WG-Status konnte nicht aktualisiert werden.')}), error: err => this.fail(this.apiMessage(err, 'WG konnte nicht verlassen werden.'))});
  }

  addTask(): void {
    if (!this.newTaskTitle.trim() || !this.newTaskAssignee) return;
    this.api.create({title: this.newTaskTitle.trim(), assignee: this.newTaskAssignee, room: this.newTaskRoom, recurrence: this.newTaskRecurrence, dueDate: this.newTaskDate}).subscribe({next: item => {this.tasks = [...this.tasks, item]; this.newTaskTitle = ''; this.showTaskForm = false;}, error: () => this.fail('Aufgabe konnte nicht gespeichert werden.')});
  }
  toggleTask(task: Task): void {
    this.api.complete(task.id, !task.completed).subscribe({next: updated => {
      this.tasks = this.tasks.map(item => item.id === updated.id ? updated : item);
      if (!updated.completed && task.completed || updated.completed && updated.recurrence !== 'NONE') this.api.list().subscribe({next: data => this.tasks = data});
    }, error: () => this.fail('Aufgabe konnte nicht aktualisiert werden.')});
  }
  deleteTask(id: number): void {this.api.delete(id).subscribe({next: () => this.tasks = this.tasks.filter(item => item.id !== id), error: () => this.fail('Aufgabe konnte nicht gelöscht werden.')});}
  addGrocery(): void {
    if (!this.newGroceryName.trim()) return;
    this.api.addGrocery({name: this.newGroceryName.trim(), quantity: this.newGroceryQuantity.trim() || '1 Stück', category: this.newGroceryCategory}).subscribe({next: item => {this.groceries = [...this.groceries, item]; this.newGroceryName = ''; this.newGroceryQuantity = '';}, error: () => this.fail('Artikel konnte nicht hinzugefügt werden.')});
  }
  toggleGrocery(item: GroceryItem): void {this.api.purchaseGrocery(item.id, !item.purchased).subscribe({next: updated => this.groceries = this.groceries.map(row => row.id === updated.id ? updated : row), error: () => this.fail('Artikel konnte nicht aktualisiert werden.')});}
  deleteGrocery(id: number): void {this.api.deleteGrocery(id).subscribe({next: () => this.groceries = this.groceries.filter(item => item.id !== id), error: () => this.fail('Artikel konnte nicht gelöscht werden.')});}
  clearPurchased(): void {this.api.clearPurchasedGroceries().subscribe({next: () => this.groceries = this.openGroceries, error: () => this.fail('Erledigte Artikel konnten nicht entfernt werden.')});}
  groceriesForCategory(category: string): GroceryItem[] {return this.openGroceries.filter(item => item.category === category);}
  addExpense(): void {if (!this.newExpenseTitle.trim() || !this.newExpenseAmount || !this.newExpensePayer) return; this.api.addExpense({title: this.newExpenseTitle.trim(), amount: this.newExpenseAmount, paidBy: this.newExpensePayer, expenseDate: this.newExpenseDate}).subscribe({next: item => {this.expenses = [item, ...this.expenses]; this.newExpenseTitle = ''; this.newExpenseAmount = null;}, error: () => this.fail('Ausgabe konnte nicht gespeichert werden.')});}
  deleteExpense(id: number): void {this.api.deleteExpense(id).subscribe({next: () => this.expenses = this.expenses.filter(item => item.id !== id), error: () => this.fail('Ausgabe konnte nicht gelöscht werden.')});}
  balance(name: string): number {const paid = this.expenses.filter(item => item.paidBy === name).reduce((sum, item) => sum + Number(item.amount), 0); return paid - this.sharePerPerson;}
  completedRecently(name: string): number {const limit = Date.now() - 30 * 24 * 60 * 60 * 1000; return this.doneTasks.filter(task => task.assignee === name && task.completedAt && new Date(task.completedAt).getTime() >= limit).length;}
  fairnessPercent(name: string): number {const top = Math.max(1, ...this.residents.map(member => this.completedRecently(member.name))); return this.completedRecently(name) / top * 100;}
  recurrenceLabel(value: Task['recurrence']): string {return this.tr(({NONE: 'Einmalig', WEEKLY: 'wöchentlich', BIWEEKLY: 'alle 2 Wochen', MONTHLY: 'monatlich'})[value]);}
  initials(name: string): string {return name.split(/\s+/).map(part => part[0] ?? '').join('').slice(0, 2).toUpperCase();}
  dueLabel(date: string): string {const target = new Date(`${date}T12:00:00`); const days = Math.round((target.getTime() - new Date(new Date().toDateString()).getTime()) / 86400000); if (days === 0) return this.tr('heute'); if (days === 1) return this.tr('morgen'); if (days < 0) return this.language === 'de' ? `seit ${Math.abs(days)} Tagen überfällig` : this.language === 'fr' ? `en retard de ${Math.abs(days)} jours` : `${Math.abs(days)} days overdue`; return `${this.language === 'de' ? 'am ' : ''}${target.toLocaleDateString(this.locale, {day: 'numeric', month: 'short'})}`;}
  abs(value: number): number {return Math.abs(value);}
  private setResident(user: Resident): void {this.resident = user; this.profileName = user.name; this.houseName = user.houseName ?? '';}
  private applyHouse(house: House): void {if (this.resident) this.setResident({...this.resident, houseId: house.id, houseName: house.name, admin: house.admin, inviteCode: house.admin ? house.inviteCode : null, inviteCodeExpiresAt: house.admin ? house.inviteCodeExpiresAt : null});}
  private tomorrow(): string {return new Date(Date.now() + 86400000).toISOString().slice(0, 10);}
  private apiMessage(error: {status?: number; error?: {detail?: string; message?: string; error?: string}}, fallback: string): string {
    if (error.status === 409) return 'Diese Aktion ist momentan nicht möglich.';
    return error.error?.detail ?? error.error?.message ?? error.error?.error ?? fallback;
  }
  private fail(message: string): void {this.error = message; setTimeout(() => this.error = '', 5000);}
}
