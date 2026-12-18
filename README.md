# Fitness app

Eén app voor Android en iOS om per toestel of oefening je vorderingen bij te houden, met duidelijke
uitleg en een bewegend voorbeeld bij elke oefening. Gebouwd met Expo (React Native).

## Wat de app kan

- **Vandaag**: oefeningen toevoegen en sets loggen. De velden zijn vooraf ingevuld met je vorige
  waarden, met knoppen voor ± 2,5 kg, een rusttimer die vanzelf start, een melding bij een nieuw
  record en "ongedaan maken" na verwijderen. Cardio log je in minuten en kilometers.
- **Oefeningen**: doorzoekbare bibliotheek van 141 oefeningen per soort toestel, met filters. Elke
  oefening heeft een eigen animatie, een lichaamskaart met de getrainde spieren, en uitleg in drie
  delen: instellen, uitvoering en veelgemaakte fouten.
  Je kunt per toestel een eigen notitie bewaren, zoals de zithoogte.
- **Voortgang**: trainingskalender, records en een grafiek per oefening, eerdere trainingen en je
  lichaamsmaten (gewicht, vetpercentage en omtrekken) met grafiek.
- **Trainingsschema's**: bewaar je vaste trainingen, of kopieer een voorbeeldschema, en start ze met
  één tik.
- **Profiel**: overzicht van je gegevens, licht of donker thema, back-up maken en terugzetten (als
  tekst die je zelf bewaart) en alles wissen.

Alle gegevens blijven op het toestel. Er is geen account en geen server.

## Testen op je eigen telefoon

1. Installeer [Node.js](https://nodejs.org) (LTS) op je computer.
2. Installeer de gratis app **Expo Go** op je telefoon (Play Store of App Store).
3. Download deze repository en open een terminal in de map.
4. Voer uit:

   ```bash
   npm install
   npx expo start
   ```

5. Scan de QR-code: op Android met Expo Go, op iPhone met de camera. Je telefoon en computer moeten
   op hetzelfde wifi-netwerk zitten.

## Voor ontwikkelaars

```bash
npm test           # tests voor de rekenlogica en alle animaties
npm run typecheck  # TypeScript
npm run lint       # ESLint
npm run format     # Prettier
```

- `src/data/exercises*.ts`: alle oefeningen met uitleg en de houdingen van de animatie.
  `src/data/kit.ts` bevat bouwstenen (houdingen, toestellen) om een oefening kort te beschrijven.
- `src/animation/figure.ts`: het animatiesysteem (getekend figuur met toestel).
- `src/lib/log.ts` en `src/lib/body.ts`: rekenlogica voor trainingen en lichaamsmaten.
- `src/lib/muscles.ts`, `routines.ts`, `backup.ts`: lichaamskaart, schema's en back-up.
- `src/lib/store.tsx`: opslag op het toestel. `src/lib/theme.tsx`: licht en donker thema.
- `scripts/preview-animations.ts`: tekent van elke oefening drie houdingen naar een SVG, handig om
  een nieuwe animatie te controleren.

De animaties zijn zelf gemaakt en vrij van rechten van derden.
