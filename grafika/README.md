# Zdrojová grafika

Originály v plném rozlišení. Na web se nenasazují (nasazuje se jen složka `web/`).

- `jan-amos-komensky-hero.png` – portrét Komenského do úvodní sekce, 1120 × 1400 px, průhledné pozadí. Na webu jsou zmenšené verze `web/images/jan-amos-komensky-hero-600.webp` a `-900.webp`. Po úpravě originálu je vytvořte znovu:

```sh
for w in 900 600; do
  magick grafika/jan-amos-komensky-hero.png -resize ${w}x -strip PNG32:/tmp/k$w.png
  cwebp -q 76 -alpha_q 85 -m 6 /tmp/k$w.png -o web/images/jan-amos-komensky-hero-$w.webp
done
```

- `pribehy/<id>.png` – ilustrace k příběhům (1500 × 1000 px, vytvořil Codex podle zadání v podkladech). Na web z nich vznikají tři verze:

```sh
id=ondra
magick grafika/pribehy/$id.png -resize 800x -strip /tmp/p.png && cwebp -q 74 -m 6 /tmp/p.png -o web/images/pribehy/$id-800.webp
magick grafika/pribehy/$id.png -resize 1200x -strip /tmp/p.png && cwebp -q 68 -m 6 /tmp/p.png -o web/images/pribehy/$id-1200.webp
magick grafika/pribehy/$id.png -resize 1200x800 -gravity center -crop 1200x630+0+0 +repage -strip -quality 72 web/images/pribehy/sdileni/$id.jpg
```
