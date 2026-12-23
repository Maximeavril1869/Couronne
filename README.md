# Couronne

La jungle n'a plus de roi. Aligne quatre animaux et prends la couronne.

Application web (PWA) pour iPhone et iPad : aligner quatre animaux à pouvoir. Mécanique inspirée de Collect! (CMON) ; nom, textes et visuels originaux, projet sans lien avec l'éditeur.

## Modes

- **Contre l'ordinateur**, trois niveaux.
- **En ligne** : deux humains, chacun sur son appareil, avec un code à 4 lettres et le même compte que les autres jeux.
- **Plateau** : un iPad affiche la partie sans y jouer.

## Écarts avec le jeu d'origine

- Refuser une carte oblige à garder la suivante : reconstitué d'après deux descriptions, pas d'après le livret.
- Alliance du lion : 7 animaux différents (une autre source en demande 8).

## Installer

Ouvrir l'adresse GitHub Pages dans Safari, puis Partager → « Sur l'écran d'accueil ». Fonctionne ensuite hors ligne.

## Tests

```
node --test tests/moteur.test.js
python3 tests/e2e/solo.py
python3 tests/e2e/en_ligne.py
```

Voir `ARCHITECTURE.md` et `CARNET_DE_BORD.md`.

## Licence

Tous droits réservés © Maximeavril1869. Code publié pour consultation uniquement. Voir `LICENSE`.
