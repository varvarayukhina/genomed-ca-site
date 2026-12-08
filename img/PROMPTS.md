# Illustration prompts and export measurements

The seven new illustrations were generated with the built-in image generation tool. The six square outputs were resized from 1254 × 1254 to 1024 × 1024 with Lanczos resampling. The portrait used its native 1024 × 1536 output. Each new WebP was encoded with `cwebp -q 84`.

Corner values are the four outermost RGB pixels, ordered top left, top right, bottom left, and bottom right. Measurements use FFmpeg for PNG decoding and `dwebp` for WebP decoding. Pixel dimensions apply to both formats.

| Illustration | Pixels | PNG bytes | WebP bytes | PNG corner colors | WebP corner colors |
| --- | --- | ---: | ---: | --- | --- |
| hero-dna | 1536 × 1024 | [1,308,962](src/hero-dna.png) | [43,480](hero-dna.webp) | `#E0EBF5`, `#DFEAF4`, `#DFE9F3`, `#DEE9F3` | `#E5EDF5`, `#E3EDF5`, `#E3EDF5`, `#E2EEF5` |
| hero-dna-portrait | 1024 × 1536 | [1,090,467](src/hero-dna-portrait.png) | [21,384](hero-dna-portrait.webp) | `#E0EBF5`, `#DFEBF5`, `#E0E8F5`, `#DEE7F3` | `#E3EDF5`, `#E5ECF7`, `#E3EDF7`, `#E2EEF7` |
| dir-preg | 1024 × 1024 | [904,573](src/dir-preg.png) | [27,554](dir-preg.webp) | `#DDE9F3`, `#DBE8F2`, `#DCE7F3`, `#DCE7F3` | `#E0E9F4`, `#DEEAF4`, `#E0E9F4`, `#E0E9F4` |
| dir-ivf | 1024 × 1024 | [864,199](src/dir-ivf.png) | [23,384](dir-ivf.webp) | `#DEEAF4`, `#DDE9F3`, `#DFE8F3`, `#DFE9F4` | `#E2EAF5`, `#E1EBF5`, `#E1EBF5`, `#E2ECF6` |
| dir-hered | 1024 × 1024 | [782,238](src/dir-hered.png) | [16,844](dir-hered.webp) | `#DEEAF5`, `#DFEAF5`, `#DEE9F4`, `#DEE7F4` | `#E1EBF3`, `#E1EBF5`, `#E2ECF6`, `#E2ECF6` |
| dir-onco | 1024 × 1024 | [792,168](src/dir-onco.png) | [17,160](dir-onco.webp) | `#DFEAF5`, `#DFEAF4`, `#E0E9F4`, `#DFE9F5` | `#E4EBF8`, `#E2ECF6`, `#E2ECF6`, `#E2ECF6` |
| dir-kin | 1024 × 1024 | [857,133](src/dir-kin.png) | [31,648](dir-kin.webp) | `#E0EBF4`, `#DFEAF4`, `#DFE8F3`, `#DFE8F3` | `#E4EBF4`, `#E2ECF4`, `#E2ECF4`, `#E2ECF4` |
| dir-pgx | 1024 × 1024 | [790,754](src/dir-pgx.png) | [24,572](dir-pgx.webp) | `#E3EEF7`, `#E2EDF6`, `#E3ECF6`, `#E3EDF6` | `#E4EEF6`, `#E6F0F8`, `#E7EFF8`, `#E7EFF8` |

## hero-dna

Generated earlier. The prompt is from the original image generation call.

```text
Use case: product-mockup. Photoreal 3D raster product shot for a premium Central Asian genetics laboratory website. One consistent studio setup: polished clear crystal mixed with selectively frosted glass, controlled edge refraction and very restrained cool iridescence, faint soft caustics close to the object, shallow depth of field with the defining anatomy crisp, and a broad diffuse softbox from upper left. Seamless matte field of very pale icy blue, sRGB #E9F0F6, visually uniform all the way through the four corners. No vignette, visible floor, horizon, hard shadows or shadows reaching an edge. The only glass tints are deep lapis #1D3C8F, turquoise from #1C9E9A to #3FC4BE, and clear or icy white. Keep chromatic refractions within those hues; no electric blue #0057FF, vivid cyan #00C2FF, red, green, purple, gold, or rainbow highlights. No text, glyphs, pseudo-letters, numerals, labels, branding, watermarks, UI or people.

1536 by 1024 landscape canvas, 3:2. One long, slim, continuous right-handed glass DNA double helix floats through the center on a lower-left to upper-right diagonal, with both ends visible a small distance inside the frame. Two smooth intertwined antiparallel backbones, with neatly spaced short straight interior base-pair rungs linking them and following the helix rotation. Alternate turquoise and deep lapis glass along the run of rungs. Backbones mix polished clear crystal with icy frosting. Use a three-quarter view that keeps the rungs visible. Add just a few small clear glass bubbles close to the helix along the diagonal. Keep the upper-left third and lower-right third entirely empty flat pale icy blue for the website headline. Confine every glint, bubble, shadow and strand to the narrow diagonal strip and keep the helix fully in frame.
```

## hero-dna-portrait

Image 1 was the second portrait draft. Image 2 was the desktop hero.

```text
Portrait 1024 × 1536. Produce a new portrait framing of the exact glass DNA model in Image 1, using the identical soft upper-left light, subtle caustics and pale neutral icy blue-gray studio of Image 2. The current DNA is too large and too low. Scale the ENTIRE subject down to about 78 percent of its present size and move its center up by 50 pixels. The centered near-vertical sculpture should occupy only the central 44 percent of the frame height, with its upper point near y=380 and lower point near y=1050. Target an axis only five to ten degrees off vertical. The top quarter and bottom quarter are completely empty uninterrupted backdrop. Keep the photoreal clear and frosted glass, alternating deep lapis #1D3C8F and muted turquoise #1C9E9A to #3FC4BE base-pair rungs and intact continuous double helix. Make the plain, seamless matte background a little warmer and lighter than Image 1 to match the real backdrop of Image 2. Approximate studio material #E9F0F6, rendered backdrop #E4EDF6. No vignette, gradient, horizon, hard shadows, extra items, people, text, lettering, logos or watermarks.
```

## dir-preg

Image 1 was the first screening draft. Image 2 was the desktop hero.

```text
Create a square 1024 × 1024 website illustration. Image 1 is the composition and anatomy reference: keep the three floating translucent lapis glass erythrocytes and three smaller short clear glass DNA double helices in their current positions, with all objects inside the frame. Each erythrocyte is a continuous biconcave disc, visibly thinner in its center and thicker at its rounded edge, with a smooth depression and no hole. Image 2 is the strict color and lighting reference: replace Image 1's bluish-lavender background with the exact neutral icy blue-gray of Image 2. Match the uninterrupted pale icy-blue gray face of Image 2 across the full square, as if the artwork was photographed on the same studio backdrop. Use an approximately RGB (227, 236, 244), #E3ECF4 uniform matte field. No white areas in the background, no blue spot, no vignette, no floor line. Match the soft upper-left diffuse lighting, delicate frost, and faint soft caustics in Image 2. Keep reflections cool and restrained, avoiding rainbow, purple, yellow and green edge colors. Use only clear or icy white glass, #1D3C8F lapis and #1C9E9A to #3FC4BE turquoise glass. No hard shadow, extra particles, people, text, pseudotext, lettering, digits, UI, logos, or watermark.
```

## dir-ivf

Image 1 was the first embryo draft. Image 2 was the second embryo draft. Image 3 was the desktop hero.

```text
Generate a square 1024 × 1024 photoreal glass image for the same website as Image 3. Image 1 defines the exact eight-cell embryo, silhouette and sphere positions. Preserve all four large rounded turquoise glass spheres in the foreground in precisely those positions. Preserve just the four already visible rear contours from Image 1: at the top middle, upper right, lower right, and bottom middle. Those four rear contours belong to four separate rear spheres, making exactly eight spheres in total inside one clear glass spherical zona pellucida. The area immediately left of the two left foreground spheres, between them and the outer shell, is clear and empty. Do not add or even hint at another turquoise sphere on the left. Image 2 is the color and finish reference only: use its brighter neutral icy-blue field and shell without rainbow colors, but do not use the extra turquoise shape it has at left. Image 3 gives the studio reference, with a seamless matte very pale neutral icy blue-gray field matching #E4EDF6, broad diffuse upper-left key, subtle realistic refraction and gentle soft caustics. The only glass colors are clear or frosted icy white and a subdued turquoise tint #1C9E9A to #3FC4BE. No visible vignette, floor line or hard shadow. No cropped subject, lettering, digits, text, logos, watermarks, people, colored edge glints, or extraneous objects.
```

## dir-hered

Image 1 was the first chromosome draft. Image 2 was the desktop hero.

```text
Render one square 1024 × 1024 website illustration. Image 1 supplies the exact single glass metaphase chromosome shape and centered composition. Keep the two curved sister chromatids, narrow joined centromere, four rounded arms with shorter upper arms, and generous empty margin. Use clear and selectively frosted icy-white glass with subtle embedded deep lapis #1D3C8F bands only. Replace every turquoise band with softly frosted colorless glass. There are no teal, turquoise, cyan, rainbow, purple, green, red, or warm tints on the chromosome. Image 2 gives the exact glass finish, illumination and backdrop target. Match its broad soft upper-left light, restrained edge refraction, faint soft caustics, and matte neutral pale icy blue-gray background, approximately #E4EDF6 in the empty space. Render the same color at all four edges, with no vignette, dark or bright gradient, horizon, floor line, or hard cast shadow. Show no words, numbers, simulated text, lettering, logos, watermarks, people, bubbles or extraneous objects.
```

## dir-onco

Image 1 was the first cell draft. Image 2 was the desktop hero.

```text
Render a centered 1024 × 1024 glass illustration on the very pale neutral blue-gray studio backdrop of Image 2. Use Image 1 for the exact subject and framing: one smooth outer cell membrane, clear cytoplasm, one soft frosted glass nucleus inside the cell, and a single short DNA double helix fully contained within that nucleus. The DNA highlight is just one muted turquoise section spanning two adjacent rungs. The remaining glass is icy-white or clear, with faint lapis on the unhighlighted rungs. Keep the three nested forms clearly distinguishable and fully visible. Use a high-key almost neutral matte studio field, sRGB #E9F0F6 material, visually matching the actual pale icy backdrop in Image 2 (#E4EDF6). Replace the darker and more saturated backdrop of Image 1. The empty margins stay uniform, with no vignette, gradient, floor or horizon. Match the broad upper-left softbox and faint caustics of Image 2. Simulate glass with restrained color dispersion: remove every isolated rainbow, gold, green, red and purple glint, with no electric blue or bright cyan. No hard shadows, spikes, extra bubbles or organelles, text, letters, labels, numbers, people, logos or watermarks.
```

## dir-kin

Image 1 was the first paired-helices draft. Image 2 was the desktop hero.

```text
Square 1024 × 1024 glass product illustration. Image 1 supplies exactly two short continuous double-helical DNA structures, upright side by side and slightly overlapping in projection. Retain those identical biological forms, precise composition, full margins, polished and frosted glass backbones and same muted, alternating lapis #1D3C8F and turquoise #1C9E9A to #3FC4BE rungs. Match the same studio as Image 2. Lighten and desaturate the square's background to match the matte neutral icy blue-gray of the reference. Studio material #E9F0F6, rendered appearance about #E4EDF6. Keep the entire backdrop uniform with no vignette, floor line, horizon or hard cast shadow. Use a large diffuse upper-left light and delicate soft caustics. Limit subtle edge refraction to icy white, deep lapis and muted turquoise and remove any green, purple, bright cyan, electric blue or gold glints. No extra objects, faces or people, lettering, text, logos, UI or watermarks.
```

## dir-pgx

Image 1 was the first capsule draft. Image 2 was the desktop hero.

```text
Render a square 1024 × 1024 glass product illustration. Keep the elegant clear two-piece medicine capsule angled from lower left to upper right, cleanly centered and fully inside the frame as in Image 1. Keep its fine central joining seam and two gently closed round ends. Make the encapsulated DNA sculpture distinctly smaller than in Image 1, about half the length and no more than half the width of the capsule, entirely detached inside it, with visible empty glass space around both ends and all sides. The small double helix has two continuous muted turquoise glass backbones and short matching muted turquoise rungs, #1C9E9A to #3FC4BE, with no lapis blue rungs. Image 2 is the strict style target for clear and finely frosted icy glass, a broad diffuse upper-left key light, soft faint caustics, and an uninterrupted high-key neutral icy blue-gray backdrop. Set the studio material to the very pale #E9F0F6 to match Image 2's rendered #E4EDF6. Keep it flat and uniform edge to edge, no darkening, color cast, vignette, horizon, hard shadow or floor line. Keep edge reflections cool, with no gold, red, green, purple, electric blue or bright cyan. No lettering, text, numbers, imprint, logo, watermark, powder, beads, separate droplets or people.
```

## Catalog test-type illustrations

The six illustrations were generated with the built-in image generation tool and visually checked in both export formats. The selected 1254 × 1254 renders were resized to 1024 × 1024 with Lanczos resampling. Each WebP was encoded with `cwebp -q 84`.

Corner samples are the outermost pixels in top-left, top-right, bottom-left and bottom-right order. Each PNG is within three 8-bit RGB levels per channel at all four corresponding corners of its closest reference. Regenerations count additional image generation calls after the first draft.

| Illustration | PNG bytes | WebP bytes | PNG corner colors | WebP corner colors | Closest PNG reference | Regenerations |
| --- | ---: | ---: | --- | --- | --- | ---: |
| type-carrier | [775,812](src/type-carrier.png) | [20,800](type-carrier.webp) | `#DDEAF5`, `#DEEAF5`, `#DDE8F4`, `#DDE8F5` | `#E1EBF5`, `#E2ECF6`, `#E1EBF5`, `#E2ECF6` | dir-hered (max. 1) | 1 |
| type-genes | [997,911](src/type-genes.png) | [30,706](type-genes.webp) | `#DBE7F5`, `#DBE7F5`, `#DCE5F5`, `#DBE5F4` | `#DBE9F5`, `#DEEAF6`, `#DEEAF6`, `#DEEAF6` | dir-preg (max. 3) | 2 |
| type-panels | [856,398](src/type-panels.png) | [41,904](type-panels.webp) | `#DDEAF5`, `#DDEAF5`, `#DCE7F3`, `#DCE7F4` | `#E1EBF5`, `#E1EBF5`, `#E1EBF5`, `#E1EBF5` | dir-hered (max. 2) | 1 |
| type-exome | [916,394](src/type-exome.png) | [41,558](type-exome.webp) | `#DCE9F5`, `#DCE9F5`, `#DCE6F3`, `#DBE7F4` | `#E1EBF5`, `#E1EAF7`, `#DEEAF6`, `#DEECF7` | dir-preg (max. 3) | 1 |
| type-newborn | [819,727](src/type-newborn.png) | [21,412](type-newborn.webp) | `#DDE9F5`, `#DDE9F4`, `#DDE7F4`, `#DCE7F4` | `#E1EBF5`, `#E1EBF5`, `#E1EBF5`, `#E1EBF5` | dir-preg (max. 2) | 1 |
| type-other | [878,154](src/type-other.png) | [22,022](type-other.webp) | `#DDEAF5`, `#DFEAF5`, `#DDE8F3`, `#DDE8F4` | `#E1EBF5`, `#E1EBF5`, `#E1EBF5`, `#E1EBF5` | dir-hered (max. 1) | 1 |

### Shared prompt for the five draft-based renders

Image 1 was that illustration’s first draft. Image 2 was `src/dir-pgx.png`. Each full prompt used the shared block followed by a blank line and the corresponding subject block.

```text
Create a new square 1024 × 1024 catalog illustration. Image 1 is the composition and subject draft. Image 2 is the strict studio and backdrop reference. Bring Image 1 into the exact lighter, less saturated neutral icy-blue-gray studio of Image 2. The rendered empty field must look like the empty margins of Image 2, approximately #E3ECF5 across all four corners and all surrounding negative space. Use a very pale sRGB #EDF3F8 studio material to compensate for render shading. Keep the field flat and seamless, with no gradient, vignette, horizon, grounding line or white spot. Match the existing series' photoreal 3D product photography, polished clear crystal with selectively frosted icy-white glass, delicate edge refraction, highly restrained cool iridescence, a broad diffuse softbox from the upper left and faint soft caustics confined near the objects. Keep only clear glass, icy white, deep lapis #1D3C8F and muted turquoise #1C9E9A to #3FC4BE as called for by the subject. Eliminate warm, purple, bright cyan, electric-blue, green and rainbow glints. Show all objects completely with clean air on all sides. No hard shadow, text, letters, pseudo-letters, numbers, marks, logo, watermark, UI, people, faces or baby imagery.
```

### type-carrier

```text
Keep two separate clear spheres, each containing one short glass DNA helix with a single matching muted turquoise base-pair rung and all remaining rungs completely colorless. Scale the pair down together to occupy only the middle 72% of the frame width with about 14% empty space on both left and right. Make each inner helix a little shorter, with visible separation between every end and the sphere wall. Hold them side by side with a thin clear gap and a subtle vertical offset.
```

### type-genes

Image 1 was the accepted carrier-screening render. Image 2 was `src/dir-pgx.png`. The full prompt was submitted as follows.

```text
Create a new square 1024 × 1024 photoreal 3D glass product illustration for a genetic-test catalog. Image 1 is a reference for how one single turquoise base-pair rung can stand out against uncolored glass DNA, and for the build of the twisted DNA backbones. Image 2 is the reference for the actual high-key icy-blue-gray background and glass lighting. Make a new composition of one short isolated DNA double helix seen through a round convex magnifying lens. Use a clean three-quarter view, the clear lens slightly in front of the short diagonal strand. Make the entire short helix visible inside the round optical area of the lens, with a small amount of negative space around both ends. Add a short unmarked clear handle on the lower right so the lens reads as a magnifier. Form the helix as one double-twisted ladder with precisely two continuous clear and softly frosted glass backbones, with distinct short base-pair rungs spanning the space between the two backbones. The short strand has about one and a half turns. Exactly one of the existing central rungs uses muted turquoise glass (#1C9E9A to #3FC4BE). The other rungs are strictly uncolored icy-white or clear glass. The turquoise rung is structural and spans the entire interior width directly from one backbone to the opposite backbone, with both endpoints clearly attached to them. All the rungs are spaced along the DNA axis and each end touches a backbone. There are no crossbars linking adjacent rungs, no broken bases or additional turquoise objects. Gentle optical magnification with subtly curved glass edges. Keep the combined sculpture centered, occupying about two-thirds of the square with generous, uninterrupted margins. Match the reference's polished glass, restrained ice-white edge refraction, soft upper-left light and faint soft caustics. Leave a seamless flat matte neutral pale icy-blue-gray backdrop around #E3ECF5, with a very pale #EDF3F8 material. No vignette, gradient, floor line, hard shadow, warm tint, rainbow glints, lettering, text, numerals, markings, logos, watermark, people, faces or baby imagery.
```

### type-panels

```text
Preserve the row of five short upright glass DNA segments and the slim unmarked clear glass rack, with just the second and fourth backbones in muted turquoise and the other three backbones in clear or frosted glass. Keep the lapis and turquoise base-pair rungs gentle and controlled. Make the complete rack and all five segments slightly smaller in the square, about 74% of the frame width, with clear space around the whole object.
```

### type-exome

```text
Preserve the open coiled shape of one long, continuous glass double helix, with distinct big loose loops, two exposed ends, and many small transverse base-pair rungs in lapis and muted turquoise. Keep the big loops airy with visible clear space between them. Maintain the same centered silhouette, reducing the composition a touch to keep broad margins.
```

### type-newborn

```text
Preserve the clear rounded glass drop cradled in a larger simple open glass shell. The clear droplet must remain distinct and visually smaller than the shell in overall volume. Shorten the little turquoise helix inside the drop by about a fifth, keeping both ends clearly inside it and both strands with their rungs readable. Keep the turquoise glow mild and remove any champagne or rainbow reflections on the shell.
```

### type-other

```text
Preserve a few softly rounded bacillus rods and small round cocci, with a slightly frosted organic inner volume and thin, clear cell envelopes. Use only clear glass or muted turquoise. Keep the three larger rods and the small cocci suspended in the center, with generous blank space and distinct outlines. Give the backgrounds between all shapes the same tone as the margins.
```
