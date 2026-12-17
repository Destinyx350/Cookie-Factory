/* Nur in admin.html (nicht im Spiel für Spieler). */
/* ======================= V69: Admin-Neuigkeiten ======================= */
/* Änderungen, die nur das Admin-Panel betreffen, stehen hier statt in NEWS. So sehen Spieler sie nie (nicht einmal im
   Code von index.html), und in admin.html erscheinen sie unter der passenden Version mit dem Etikett „Admin“.
   Neue Admin-Änderungen: hier unter der Versionsnummer eintragen, [Deutsch, Englisch]. */
const NEWS_ADM={
  74:[['Neues Werkzeug tools/portal-art.js: Titelbilder (quer, hoch, quadratisch) und Vorschau-Videos (16:9 und 2:3, 18 s) für Spieleportale, gespeichert in docs/portal-art/. Startplan für CrazyGames: reports/2026-12-17-launch-cookie-factory.md.','New tool tools/portal-art.js: cover images (landscape, portrait, square) and preview videos (16:9 and 2:3, 18 s) for game portals, saved in docs/portal-art/. CrazyGames launch plan: reports/2026-12-17-launch-cookie-factory.md.']],
  73:[['Neues Werkzeug tools/ui-shots.js: macht dieselben Bildschirmfotos auf Computer, Tablet und Handy (hochkant und quer), im dunklen und hellen Look, zum Vergleichen vor und nach Änderungen (--tag name).','New tool tools/ui-shots.js: takes the same screenshots on computer, tablet and phone (upright and sideways) in the dark and light look, to compare before and after changes (--tag name).']],
  72:[['Neue Admin-Freischaltung: Gemerkt wird nicht mehr der öffentliche Hash, sondern ein Schlüssel aus deinem Passwort. Gib das Panel-Passwort einmal neu ein.','New admin unlock: the browser now keeps a key made from your password instead of the public hash. Enter the panel password once more.'],
      ['admin.html lässt sich nicht mehr in einem fremden Rahmen öffnen.','admin.html can no longer be opened inside someone else’s frame.'],
      ['Server-Teil 22 (docs/safety-v22.sql): markierte Spielstände (verändert oder mit Admin-Panel) senden keine Punkte, Geschenke oder Club-Gewinne mehr; Geschenke werden gegen den Konto-Spielstand geprüft; Codes einmal pro Konto, höchstens 3 pro Gerät, 10 Versuche pro Stunde.','Server part 22 (docs/safety-v22.sql): flagged saves (changed or admin-used) send no scores, gifts or club gains; gifts are checked against the account save; codes once per account, at most 3 per device, 10 tries an hour.']],
  69:[['Neue Karte „⏱️ Spielzeit“ im Server-Tab: Minuten pro Spieler und Tag, Sitzungslänge, erster Tag vor und ab Version 68, nach Herkunft (braucht docs/playtime-v21.sql).','New “⏱️ Play time” card in the Server tab: minutes per player per day, session length, first day before and from version 68, by source (needs docs/playtime-v21.sql).'],
      ['„Neuigkeiten“ ist jetzt getrennt: Admin-Änderungen siehst nur du hier, Spieler sehen nur ihre eigenen.','“What’s New” is split now: only you see admin changes here, players only see theirs.'],
      ['Die Schritte „Speicher behalten“ und „abgelehnt“ zeigen, ob Browser den Spielstand dauerhaft speichern.','The journey steps “keep” and “nokeep” show whether browsers agree to keep saves.']],
  68:[['Neue Karte „🚪 Neue Spieler“ im Server-Tab: Wie weit neue Spieler kommen, vor und ab Version 68, nach Herkunft (docs/funnel-v20.sql).','New “🚪 New players” card in the Server tab: how far new players get, before and from version 68, by source (docs/funnel-v20.sql).']],
  64:[['Tab „Zu erledigen“ und Tab „Spieler“ mit Spielerkarte, Verlauf, Verwarnungen mit Stufen und Sperr-Vorlagen. Jeder Name im Panel öffnet die Karte.','“To-do” and “Players” tabs with a player card, history, warnings with strikes and ban presets. Any name in the panel opens the card.'],
      ['Moderation und Server sind in Bereiche aufgeteilt (Spieler · Gemeinschaft, Server-Zustand · Einstellungen).','Moderation and Server are split into sections (Players · Community, Server health · Settings).']],
  58:[['Karte „Server-Zustand“: installierte Server-Teile, Server-Jobs, Alarme für Push, Abstürze und volle Datenbank, dazu ein Uptime-Check.','“Server health” card: installed server parts, server jobs, alarms for push, crashes and a full database, plus an uptime check.']],
  57:[['Live-Dashboard mit Diagrammen und ein Wochenbericht jeden Montag.','Live dashboard with charts and a weekly report every Monday.']],
  56:[['Datenbank-Füllstand, verdächtige Spielstände, Planer für Events und Ankündigungen und verschlüsselte Backups außerhalb von Supabase.','Database usage, suspicious saves, a planner for events and announcements, and encrypted backups outside Supabase.']],
  54:[['Spieler-Feedback im Server-Tab und Push-Alarme für Meldungen, Einsprüche, Feedback und neue Abstürze.','Player feedback in the Server tab and push alerts for reports, appeals, feedback and new crashes.']],
  53:[['Moderatoren-Zugänge, Einsprüche gegen Sperren, Zwei-Schritt-Anmeldung und eine Wochenübersicht.','Moderator accounts, ban appeals, two-step sign-in and a weekly summary.']],
  52:[['Das Admin-Panel gibt es nur noch in admin.html. Neu: Konten sperren (auch Geräte), mit Grund und Dauer.','The admin panel now lives only in admin.html. New: ban accounts (and devices), with a reason and duration.']],
  46:[['Backups der Server-Daten mit Wiederherstellung einzelner Konten.','Backups of the server data, with restoring single accounts.']],
  45:[['Tabs „Moderation“ und „Server“: Meldungen, Stummschalten, Wortfilter, Funktionsschalter, Wartungsmodus, Mindestversion und ein eigenes Server-Passwort.','“Moderation” and “Server” tabs: reports, mutes, word filter, feature switches, maintenance mode, minimum version and a separate server password.']],
  42:[['Tab „Online“: Server-Codes, Ankündigungen, globale Events und der Live-Zähler.','“Online” tab: server codes, announcements, global events and the live counter.']],
  40:[['Bestenliste verwalten: Plätze entfernen, sperren und zurücksetzen, Preise ansehen.','Manage the leaderboard: remove, ban and reset spots, see prizes.']],
  35:[['Spielstände, in denen das Admin-Panel benutzt wurde, können nicht in die Bestenliste. So bleibt sie fair.','Saves that used the admin panel can’t join the leaderboard. This keeps it fair.']],
  33:[['Das Admin-Panel ist jetzt mit einem Passwort geschützt.','The admin panel is now protected by a password.']],
  26:[['Admin-Panel neu: Bereiche, Suche, Live-Werte, Spieltempo, Auto-Klicker, Endgame-Werkzeuge und Fehler-Scanner.','New admin panel: sections, search, live values, game speed, auto clicker, endgame tools and error scanner.']],
  10:[['Das Zahnrad öffnet auch das Admin-Panel.','The gear also opens the admin panel.']],
  8:[['Ein Bereich „Welt“ im Admin-Panel.','A “World” section in the admin panel.']],
  7:[['Ein Bereich „Aufträge“ im Admin-Panel.','An “Orders” section in the admin panel.']],
  3:[['Admin-Panel: Hier kannst du fast alles ändern.','Admin panel: here you can change almost everything.']]
};
NEWS.forEach(n=>{(NEWS_ADM[n.v]||[]).forEach(([de,en])=>n.items.push(['adm',de,en]));});
