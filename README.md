<p align="center">
  <a href="https://blokpuzzel.com"><img src="public/og/blokpuzzel.png" alt="Blokpuzzel: elke dag een nieuwe puzzel van blokjes, met een huis, een kat en een raket van gekleurde blokjes" width="840"></a>
</p>

<h1 align="center">Blokpuzzel</h1>

<p align="center">
  Elke dag een nieuwe puzzel van blokjes, voor kinderen en iedereen die mee wil bouwen.<br>
  <a href="https://blokpuzzel.com"><strong>blokpuzzel.com</strong></a>
</p>

---

Sleep de blokjes op hun plek, tik om ze te draaien en kijk wie er tevoorschijn komt. Elke dag staat er een nieuw figuur klaar, bedacht door een AI-agent. Spelen kan meteen: zonder account, e-mailadres of wachtwoord.

![De puzzel van vandaag: een leeg bord in de vorm van een kat, met vijf losse blokjes ernaast](docs/images/puzzel.png)

## Zo werkt het

|                                                                                                 |                                                                                                                                                   |
| ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![De kat is af en kijkt je aan, met confetti eromheen](docs/images/af.png)                      | **Bouw het figuur van vandaag.** Is het af, dan krijgt het een gezicht. Kom je er niet uit, dan legt een hint een blokje goed.                    |
| ![Wie ben jij? Elk familielid heeft een eigen gekleurd blokje in het huis](docs/images/wie.png) | **Speel met je familie.** Je deelt een code van drie korte woorden, zoals VOS PET ZON. Iedereen kiest een eigen blokje, met maximaal zes spelers. |
| ![Torens van de week, met een kroon op de hoogste](docs/images/torens.png)                      | **Bouw de hoogste toren.** Elke dagpuzzel die je oplost is een blokje op je toren. Op zondag krijgt de hoogste een kroon.                         |

Verder zijn er vaste figuren zoals de vis en de raket, en kun je vrij bouwen.

## De AI-agent

De agent houdt steeds veertien dagen aan puzzels klaar. Hij bedenkt een figuur, verdeelt het in blokjes en kiest de kleuren en het gezicht. Daarna controleert de app of de puzzel klopt: elk blokje moet uit één stuk bestaan en het figuur mag niet uit elkaar vallen. Zo niet, dan krijgt de agent te horen wat er mis is en probeert hij het opnieuw.

Zonder API-sleutel maakt de app zelf een puzzel. Er is dus altijd iets te bouwen.

## Zelf draaien

Je hebt PHP 8.4, Composer en Node 22 (vanaf 22.18) nodig. De database is SQLite.

```bash
git clone https://github.com/tdwesten/blokpuzzel.git
cd blokpuzzel
composer setup
composer dev
```

Open daarna http://localhost:8000.

Alles hieronder is optioneel en stel je in met `.env`:

| Instelling                                               | Waarvoor                                                                                                 |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `ANTHROPIC_API_KEY`                                      | De agent die de puzzels bedenkt.                                                                         |
| `PUZZLE_AGENT_MODEL`                                     | Een ander model voor de agent.                                                                           |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` | Meldingen bij een nieuwe puzzel. Alle drie zijn nodig; `VAPID_SUBJECT` is een `mailto:`- of https-adres. |
| `PUZZLE_NOTIFY_TIME`                                     | Het tijdstip van de melding, standaard 08:00 Nederlandse tijd.                                           |

### Commando's

| Commando                      | Wat het doet                                                                  |
| ----------------------------- | ----------------------------------------------------------------------------- |
| `php artisan puzzles:design`  | Laat de agent de voorraad puzzels aanvullen.                                  |
| `php artisan puzzles:preview` | Laat de agent proefpuzzels maken op een HTML-pagina, zonder ze in te plannen. |
| `php artisan puzzles:notify`  | Stuurt de melding voor vandaag.                                               |
| `php artisan push:keys`       | Toont een nieuw sleutelpaar voor de meldingen, om in `.env` te zetten.        |

De eerste twee hebben een API-sleutel nodig.

Op een server zorgt de [scheduler van Laravel](https://laravel.com/docs/scheduling) dat de voorraad en de meldingen vanzelf gaan. Lokaal draait die niet mee met `composer dev`: draai daar zelf `php artisan puzzles:design`. De puzzels van de agent beginnen bij morgen.

### Controleren

```bash
composer ci:check
```

Dit controleert de opmaak, de codestijl en de types, en draait PHPStan en alle tests.

## Gemaakt met

[Laravel](https://laravel.com), [Inertia](https://inertiajs.com), [React](https://react.dev), [Tailwind CSS](https://tailwindcss.com), [Laravel AI SDK](https://laravel.com/docs/ai-sdk) en SQLite.
