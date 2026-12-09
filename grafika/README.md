# Zdrojová grafika

Originály v plném rozlišení. Na web se nenasazují (nasazuje se jen složka `web/`).

- `jan-amos-komensky-hero.png` – portrét Komenského do úvodní sekce, 1120 × 1400 px, průhledné pozadí. Na webu jsou zmenšené verze `web/images/jan-amos-komensky-hero-600.webp` a `-900.webp`. Po úpravě originálu je vytvořte znovu:

```sh
for w in 900 600; do
  magick grafika/jan-amos-komensky-hero.png -resize ${w}x -strip PNG32:/tmp/k$w.png
  cwebp -q 76 -alpha_q 85 -m 6 /tmp/k$w.png -o web/images/jan-amos-komensky-hero-$w.webp
done
```
