# Landing photography and screenshot provenance

Reviewed 2 December 2026. These are human-made photographs downloaded from their individual Pexels entries, not AI-generated artwork. No reference-site images or proprietary product artwork were reused. Originals remain in ignored .reference/landing-assets for audit; only optimized derivatives are served locally.

| Photograph | Photographer and original page | Original asset | Licence |
| --- | --- | --- | --- |
| Opened Notebook with Blank Pages | [Yusuf Çelik](https://www.pexels.com/photo/opened-notebook-with-blank-pages-18677608/) | https://images.pexels.com/photos/18677608/pexels-photo-18677608.jpeg | [Pexels Licence](https://www.pexels.com/license/) |
| Desk by Window | [Karolis Samuolis](https://www.pexels.com/photo/desk-by-window-12020986/) | https://images.pexels.com/photos/12020986/pexels-photo-12020986.jpeg | [Pexels Licence](https://www.pexels.com/license/) |

The entries identify photographers, photographic camera metadata (Fujifilm X-T5 and Nikon D3300 respectively), dates and free-use licences. The Pexels licence permits website use, resizing and cropping without mandatory attribution; source/photographer credit is nevertheless retained on /licenses/. It does not permit implying endorsement, resale as unaltered standalone stock, or use of a photograph as a trademark. SupaTudo uses the photos only as editorial website imagery; the application symbol is its existing user-supplied chevron, not either photograph. No model or brand endorsement is implied. Licence source and terms were reviewed on the date above. The photographs remain under the Pexels Licence, not the application's software licences.

## Processing

The original monochrome photographs were resized and encoded as WebP using Sharp 0.35.6, quality 80, without image synthesis, generative filling, retouching or recolouring. Notebook derivatives: widths 640/1280/1920; window: 480/960. The browser makes layout crops using object-fit; originals are not distributed in the app. Sharp strips embedded metadata by default. No image processing library was added to runtime dependencies.

## Actual product screenshots

public/images/product-plan.webp, product-plan-mobile.webp, product-focus.webp and product-reflect.webp are lossless-encoded browser screenshots of the actual React application, not hand-built mockups. Capture tool: the private local capture harness. It runs Chromium 1223 via Playwright Core, freezes time to 2 December 2026, and intercepts every Supabase request in that isolated browser context. A fictional Alex, example tasks and reflection are supplied by the capture fixture. No real credentials or account are used, no request reaches Supabase, and no database record is created, edited or deleted. This is capture/test infrastructure only, never a demo or authentication bypass in the application.

Plan is captured at 1200×980; the genuine responsive Plan view at 390×1000; Focus and Reflect are element screenshots of their actual native dialogs, 450×492 and 450×530. Inputs were blurred through normal browser interaction before capture. No screenshot content was painted or composited. Visible captions identify fictional data. Images are displayed directly, without invented device/browser mockup frames.

The one-time private capture harness was retired from the release tree. It used optional isolated Playwright Core and Sharp tools, not application dependencies; generated product screenshots are retained. Asset hashes and dimensions are in landing-assets.json.

The README landing screenshot (docs/images/landing.webp) and social sharing image (public/brand/social.jpg, 1200 by 630) are resized/cropped captures of the actual approved landing page, not generated mockups. The screenshot includes the licensed notebook photograph and retains the same photography attribution. The social image uses the protected stable testing origin in metadata; public crawlers cannot retrieve it until access restrictions are deliberately lifted after legal review.
