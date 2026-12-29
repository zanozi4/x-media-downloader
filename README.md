# X Media Downloader

A Tampermonkey userscript that adds a download button to the action bar of posts on X (Twitter). Photos, GIFs and videos are saved straight to the browser's Downloads folder, without a "Save as" dialog.

![X Media Downloader in action](test.gif)

## Features

- One-click download of photos (original quality), videos (best MP4) and animated GIFs.
- Albums: a single click downloads every media file in the post.
- Quoted posts: if a post has no media of its own, the media of the quoted post is used.
- Full-screen viewer: on `/photo/1`, `/photo/2`, `/video/1` the button downloads only the opened image or video, while the post button still downloads the whole set.
- Native look: the button is cloned from X's own action bar, placed between the actions icon and Bookmark, and shows progress, a green check or an error state.
- SPA-aware: buttons appear as posts load and as you scroll the feed.
- File names: `<author>_<tweetId>.<ext>`, or `<author>_<tweetId>_<n>.<ext>` for albums.

## Installation

1. Install [Tampermonkey](https://www.tampermonkey.net/) in Chrome, Edge, Firefox or another Chromium-based browser.
2. Open `x-media-downloader.user.js` in this repository and click **Raw** (or paste its contents into a new script in the Tampermonkey dashboard).
3. Confirm the installation. On Chrome 138+ enable **Allow User Scripts** on Tampermonkey's extension details page.
4. Open or reload `https://x.com`.

## Usage

- The download icon appears in the action bar of every post that contains media (or quotes a post with media).
- Hovering shows a tooltip such as `Download photo`, `Download video`, `Download GIF` or `Download all photos (4)`.
- Click it: the icon shows a progress ring/percentage, then a green check (`Downloaded`) or a red error icon (`Download failed`). Clicks are ignored while a download is in progress.
- Files are saved to the browser's Downloads folder. No folder picker is shown.

## How it works

- Media metadata is read from X's React tree attached to the post's `<article>` element, which exposes original photo URLs, every video variant and GIF streams (the DOM itself only has thumbnails and blob URLs).
- Photos are normalized to `?format=<ext>&name=orig`; for videos the MP4 variant with the highest bitrate is used (HLS-only streams are saved as `.m3u8`).
- Downloads go through `GM_download` (native download manager). If it is unavailable or fails, the script falls back to `fetch` in the page context plus a `blob:` link.

## Notes and limitations

- **GIFs:** X stores animated GIFs as MP4 streams and does not serve `.gif` files, so the script converts them back to real GIFs in the browser (max 480 px side, 15 fps, lower fps for long clips). Conversion takes a few seconds and the result is larger than the source MP4. If conversion fails, the original MP4 is saved instead.
- **Multiple files:** when an album is downloaded, the browser may ask once to allow multiple downloads from `x.com`; confirm it so the remaining files are saved.
- **Tampermonkey:** `GM_download` must not be disabled in Tampermonkey's settings, otherwise the fallback path is used.
- **X changes:** extraction relies on X's React internals and `data-testid` attributes; major UI changes on X may break it.
- Only media attached to the post itself (or its quoted post) is downloaded, not media from replies in the thread.
- Tested in Chromium-based browsers with Tampermonkey 5.5.1.

## Files

- `x-media-downloader.user.js` — the userscript.
- `test.gif` — demo recording.

## License

MIT. The script bundles [gifenc](https://github.com/mattdesl/gifenc) (MIT, Copyright (c) 2017 Matt DesLauriers) for GIF encoding.
