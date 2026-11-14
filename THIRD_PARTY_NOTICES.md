# Third-party data and artwork

## Pokémon TCG card artwork and metadata

- Source: TCGdex, https://tcgdex.dev/
- API: https://api.tcgdex.net/v2/en/
- Card scans: https://assets.tcgdex.net/
- Retrieved: November 7, 2026
- English sets used: 151, Evolving Skies, Obsidian Flames
- 360 distinct Pokémon-category card IDs. No Trainer or Energy cards are counted in this deck.

Pokémon and Pokémon TCG artwork, characters, and trademarks belong to their respective owners, including Nintendo, Creatures, GAME FREAK, and The Pokémon Company. Access to a public API does not grant ownership of the underlying card artwork. This is an independent fan project and is not endorsed by or affiliated with those rights holders. Review applicable rights and terms before redistribution or commercial use.

## Korean species names

- Source: PokeAPI/pokeapi
- Dataset: https://github.com/PokeAPI/pokeapi/blob/master/data/v2/csv/pokemon_species_names.csv
- Korean language rows: local_language_id = 3
- English language rows: local_language_id = 9
- Retrieved: November 7, 2026

The website uses species IDs and factual Korean/English species names to localize displayed card names. Both actual Korean and English card scans are included. Regional prefixes and card suffixes are preserved or localized for display.

## Fortune text

The Korean/English fortunes are prewritten entertainment themed around Pokémon types and a small set of moods. They are not scientific predictions, individualized readings based on personal information, financial advice, or medical advice. Different cards or species can share a theme.

## Decorative Pokémon artwork

Transparent character illustrations on the landing page are from the PokeAPI sprites official-artwork dataset: https://github.com/PokeAPI/sprites/tree/master/sprites/pokemon/other/official-artwork . Files used: 1.png, 7.png, 25.png, 94.png, 133.png, 151.png. Pokémon artwork rights belong to their respective owners. These decorative images are included locally and do not track visitors.

## Actual Korean card scans and cross-language matching

- Korean original scans: Pokémon Korea, https://pokemoncard.co.kr/cards
- Korean live image root: https://pokemoncard.co.kr/public-assets/home/data/cards.image_www/data/wmimages/
- Korean card metadata and English pairing metadata: https://github.com/type-null/PTCG-database
- Dataset records were matched by species/illustrator/statistics fingerprint plus rarity/art tier. The fingerprint alone does not identify an artwork. General-card rarity may vary between regional releases. Mirror-print Korean images were excluded.
- Each card stores source URLs and edition-specific set/collector numbers in data/cards.json.
- Verified Korean and English editions are provided for all 360 selected cards. Earlier cards with no verified Korean counterpart were replaced.
- Website-optimized scans are resized and compressed without changing card text. Character and card artwork remains copyrighted by the respective Pokémon rights holders. This package does not grant a license to that artwork. Review applicable rights before public or commercial redistribution.
