# Menu Design

**English** · [Türkçe](README.tr.md)

[Open the demo gallery](https://menu-design.oxog.dev/) · [Orbit FAB](https://menu-design.oxog.dev/Orbit-FAB.html) · [Stacked Rail](https://menu-design.oxog.dev/Stacked-Rail.html) · [Stack Dock](https://menu-design.oxog.dev/Stack-Dock.html) · [Aurora Loom](https://menu-design.oxog.dev/Aurora-Loom.html) · [Infinity Dock](https://menu-design.oxog.dev/Infinity-Dock.html) · [Prism Gate](https://menu-design.oxog.dev/Prism-Gate.html)

Try six ways to navigate a menu. Prism Gate lets you steer a floating crystal toward a shortcut. Infinity Dock switches categories inside one row of icons. Aurora Loom draws glowing paths to your shortcuts. Stack Dock snaps to either edge and stacks categories as cards. Orbit FAB arranges shortcuts around a movable button. Stacked Rail keeps earlier menu levels within reach as you explore a sidebar.

Each demo is a standalone HTML file with its own CSS, JavaScript, and icons. The gallery and demos open in English by default. Choose Turkish or German in the upper-right corner and the site remembers your preference.

Use the top bar to switch between **Orbit FAB**, **Stacked Rail**, **Stack Dock**, **Aurora Loom**, **Infinity Dock** and **Prism Gate**. The highlighted tab marks the current demo. Select **Home** to return to the gallery.

Click the small arrow below the bar to hide it. Hover over the tab at the top of the screen to preview the bar, then move away to hide it again. Click the pin to keep it open. On touchscreens, tap the tab to toggle the bar. All six demos remember your choice.

| [Orbit FAB](Orbit-FAB.html) | [Stacked Rail](Stacked-Rail.html) | [Stack Dock](Stack-Dock.html) | [Aurora Loom](Aurora-Loom.html) | [Infinity Dock](Infinity-Dock.html) | [Prism Gate](Prism-Gate.html) |
| --- | --- | --- | --- | --- | --- |
| [<img src="assets/orbit.jpg" width="305" alt="Shortcut icons orbiting a central button">](https://menu-design.oxog.dev/Orbit-FAB.html) | [<img src="assets/rail-en.png" width="165" alt="Three columns of icons beside the open Sales menu">](https://menu-design.oxog.dev/Stacked-Rail.html) | [<img src="assets/dock-en.png" width="172" alt="Stacked cards beside the dock">](https://menu-design.oxog.dev/Stack-Dock.html) | [<img src="assets/loom-en.jpg" width="240" alt="Aurora Loom">](https://menu-design.oxog.dev/Aurora-Loom.html) | [<img src="assets/infinity.jpg" width="240" alt="Infinity Dock">](https://menu-design.oxog.dev/Infinity-Dock.html) | [<img src="assets/prism.jpg" width="240" alt="Prism Gate">](https://menu-design.oxog.dev/Prism-Gate.html) |
| Floating shortcut menu | Multilevel sidebar | Snap-to-edge cards |Light strands | Single-row dock | Crystal selector |

## Use a shared menu

Orbit FAB and Stacked Rail start with **Separate menus**. Open the chain icon beside the language picker and choose **Shared menu**. You can start with either demo, resume the previous shared menu, or choose **Merge both menus**. A demo without a saved tree contributes its built-in example.

Compare items with the same name under the same parent and profiles with matching names. Identical items appear once. For each conflict, choose **Orbit FAB**, **Stacked Rail** or **Keep both**. Keeping both adds a numbered copy.

- Choosing one category keeps only its branch. **Merge contents** lets you resolve child conflicts individually. The current category’s profile assignment takes priority when combining branches.
- **Combine settings** keeps each menu’s own effects. Keeping both profiles preserves the original assignments on separate branches.
- The counts update as you choose. Select **Merge and share** to confirm or cancel without changing either menu.

Both demos now use the same categories, links, order, and profile assignments. Each keeps its own animation settings within the shared profiles. Save a change in either demo to update the other, including tabs that are already open. If another tab has unsaved edits, it keeps its draft and offers to load the latest version. Export the draft first if you want to keep it.

When you switch back to **Separate menus**, choose how to continue.

- **Restore previous menus** (default) brings back the two trees you had before sharing.
- **Start with two independent copies** replaces both previous menus with copies of the shared tree and its profiles. Each demo saves future edits independently. If you merge the copies again, profiles with the same ID and name keep each demo’s own settings.

Both options keep the last shared tree available under **Previous shared menu**. Starting from a different tree or a new merge replaces that shared version.

Sharing uses browser storage on the same site and browser profile. It does not sync across devices. Use the hosted demos or the same local server address for both files. Local files and the hosted site use different storage.

## Notification badges

Edit a link or category in any demo and open **Notification badge**. Choose **Count**, **Dot** or **Label**, pick a color and optionally enable **Pulse**. Check the preview and save the menu. Counts above 99 display as **99+**. A label accepts up to eight characters.

**Automatic** adds up notification counts from the children of a category. If there are only dots or labels, it displays a dot. A manual category badge takes precedence. **Off** hides the badge and excludes that branch from the total.

### Live counters

1. Edit a link in any of the six demos. Choose **Notification badge → API count**, enter the API URL and set the interval in seconds. The default is 60 seconds and the range is 5 to 86,400.
2. Leave **JSON field** empty for responses such as `8`, `{"count":8}` or `{"data":{"unread":8}}`. For `{"mail":{"unseen":8}}`, enter `mail.unseen`. Choose **Test API** to preview a single response.
3. Check **Enable this API in this browser**, apply the link changes and save the menu. Polling pauses while the page is hidden. Zero hides the badge. A timeout or invalid response keeps the last valid count.

**Reset when the link opens** is optional. Opening a link marks the current count as read in this browser. If you clear 8 and the API next reports 10, the badge shows 2. A lower total reduces the read baseline, and zero clears it. Shared menus on the same origin share this state. Manual link badges can also be dismissed on click.

The browser sends a GET request without cookies and never writes to the API. Use HTTPS on the hosted site. A cross-origin API must allow the demo origin via CORS. Keep secrets out of the URL because the address and badge settings travel with the menu and its JSON backups. Browser permissions, fetched values and read counts stay local. After importing into another browser, enable each API you trust and save the menu.

### Alerts when the count rises

Under **API count → When the count rises**, choose an icon effect and a sound independently for each link. The default is **Bounce** with sound **Off**. Pick **Swing**, **Glow**, **Spin** or **Off** to change the effect. For sound, choose **Chime**, **Drop**, **Bell** or **Star** and adjust the volume. **Test alert** previews the combination without contacting the API. Apply the link and save the menu. These settings are shared with the link and included in backups.

The first successful response sets the baseline. Only a higher count triggers an alert. When a link sits inside a closed category, its visible automatic category badge can signal the increase. Shared menus coordinate playback so one tab plays the tone. Reduced motion suppresses the effect. Sounds are generated locally with Web Audio and may require a click or key press after opening the page.

## Back up all six menus

Open **Menu backup** from **Edit shortcuts** in Orbit FAB, **Rail settings** in Stacked Rail or **Edit menu** in Stack Dock, Aurora Loom, Infinity Dock or Prism Gate. In Stack Dock you can also use the chain icon.

1. Leave **Include all six menus** checked and select **Export**. The JSON file includes the current editor’s draft and the other demos’ last saved data from this browser profile and site. Save changes in other tabs first.
2. Select **Import** in any of the six editors. Review the counts and expand **Category assignments** to check linked profiles.
3. **Restore all six menus** replaces the six private trees, the current or previous shared tree, sharing mode, profiles and settings. The demos reload. Export the current state first if you need to keep a copy.

The file includes Orbit FAB’s position, theme and effects, Stacked Rail’s animation and folding settings, Stack Dock’s layout, pins, animation profiles, per-category overrides and assignments for both trees. It also includes Aurora Loom’s palette and pause preference, Infinity Dock’s landscape, magnification, transition, speed, particles and motion preference, plus each demo’s menu source. Language and top bar preferences travel with it. **A full backup can contain private links from menus you are not viewing.** Clear the checkbox or use a selective export to share only one tree or a subset.

The top level remains a version 1 `menu-design` document for the exported tree. Its optional `workspace` section names that tree in `source`, contains the remaining trees in `menus`, and stores the Dock library, assignments and layout in `stackDock`. Version 2 of this section adds the private trees for Aurora Loom and Infinity Dock and their settings in `auroraLoom` and `infinityDock`. Restoring a version 1 workspace leaves these two private trees and their visual preferences untouched. Version 3 adds the Prism Gate tree and its palette, pause and menu source settings in `prismGate`. Restoring a v1 or v2 backup leaves Prism Gate’s private data intact. Single-tree exports and selections omit this section.

### Restore a selection or merge

In the full backup preview, click a menu name to expand it. Its checkbox selects the whole group. **Clear selection** lets you start with nothing selected.

- Pick the trees, individual profiles and settings you want. To restore a profile assignment, select the profile and its assignment option. For Stack Dock, select the profile under **Stack Dock animations** and **Card animations and assignments** in the relevant tree.
- **Replace selected** replaces the checked trees. A partial restore updates matching profile names and keeps unrelated profiles. Leave everything checked for a complete restore.
- **Merge with existing** keeps existing branches and links. Matching categories combine under the same parent. Different links and profiles with matching names get numbered copies. The preview lists renamed copies. Existing category assignments take priority. Switching from a full selection to merge clears general preferences and appearance by default. Check them again if you want to apply them.
- To restore just one profile, clear the selection and check that profile. To change only the interface language, check **General preferences → Language**. Confirm after reviewing the selection. The preview uses saved data, so save any open drafts you need first.

## Transfer a single tree

All six editors accept single-tree JSON files and older Orbit FAB or Stacked Rail menu backups. In Orbit FAB and Stacked Rail, **Open this tree only** opens the top-level tree from a complete backup for merging or selective import.

1. Open **Menu backup** and clear **Include all six menus**, or choose a selection in Orbit FAB or Stacked Rail.
2. Export a file. In the destination demo, select **Import** and choose the file.
3. Check the preview and profile assignments. Orbit FAB and Stacked Rail offer **Replace** and **Merge**. Stack Dock, Aurora Loom, Infinity Dock and Prism Gate replace only the active tree for single-tree files.

The file uses `format: "menu-design"` and `version: 1`. The ordered tree is in `menu.tree`. Each node has an ID, name and icon. Categories have `children` and links have `url`. A `profileId` points to an entry in `profiles`. Shared profiles stay linked.

Orbit motion and lighting settings live in `orbit`, and rail effects and timing live in `rail`. Each demo preserves the other demo’s settings on a full round trip. A profile that has never been used in the other demo starts with that demo’s defaults. Orbit’s separate profile-only export does not include a tree.

## Drag delays by category and animation profile

In **Infinity Dock** and **Stack Dock**, open the lightning bolt and select a category. Under **Drag hover delays**, choose **Dock default**, **Custom delays** or **Off**. **Enter** uses the destination category. **Go back** uses the category you leave, including when you hover over Home. Turning off **Navigate while dragging** in Dock settings pauses hover navigation for all categories without clearing their settings.

Choose **Save as profile** to capture the displayed delays with the animations. Use **Linked categories** to reuse them and press **Save**. Edits to a linked profile update all its categories. For a single exception, select **Custom settings** before editing. **Inherit from parent** follows the nearest configured ancestor. Older profiles use the dock defaults until you set their delays. Full backups keep these settings with the corresponding animation profiles and assignments.

### Copy settings to multiple categories

In either dock, open **Animations**, select the source category and choose **Copy settings**. Search by category name or path. **Select results** adds the visible matches to your selection. **Clear selection** clears all checked categories, including hidden matches.

Select the animation phases individually. To copy only the first two, choose **Animations only** and leave **Opening** and **Closing** checked. Each phase includes its speed. Unchecked phases retain their settings and profile or parent links. Stack Dock also has a separate checkbox for light particles.

**Include subcategories** applies any of the three modes to all levels below the selected categories, even when search hides some descendants. The count includes automatically added categories once each and excludes the source. Turn the option off to return to your explicit selection.

- **Animations and delays** copies the four effects, their speeds, drag delays and, in Stack Dock, the light particle setting. Each target gets an independent copy. Its previous animation profile link is removed. The original profile stays available.
- **Animations only** copies the effects, speeds and Stack Dock particle setting. Each target keeps its drag delays, on/off state and profile or parent links. Use **Restore linked animations** to follow the profile or parent again.
- **Delays only** copies the displayed entry and return times and their on/off state. Targets keep their animations, profile links and animation inheritance. Use **Restore linked delays** to follow the profile or parent again.

Choose **Copy**, then **Save** in the animation panel. **Cancel** in the animation panel discards the draft. The changes apply to the active tree in that dock. Children that inherit settings follow their parent.

## Prism Gate

Click a shortcut or drag from the floating crystal toward a target and release when it lights up. On a touchscreen, slide onto the target. Tap the crystal or press **Esc** to go back. At the main menu, the crystal closes or opens the gate. Use the breadcrumb trail to jump to an earlier level. Up and Down focus shortcuts, Left and Right switch pages.

Drag a card over the center of a category for **600 ms**. When the ring fills, the category opens. Keep holding to explore deeper, hover over the crystal to go back one level, or hover over a page arrow to change pages. Drop to save the move or press **Esc** to cancel. A quick drop on a category moves the card inside it. Drop near a card’s top or bottom edge to reorder.

Choose a palette or pause the scene with the top controls. **Edit menu** opens the tree editor. **My menu** connects to the shared tree. **Shared menu** switches back to your private shortcuts.

Open **Animations** with the lightning bolt. Pick a category and set the effect and speed (0.5×–2×) separately for **Opening**, **Closing**, **Enter category** and **Go back**. Each row has a preview and an **Off** option. All cards start together at their final positions. Enter uses the destination category and Back uses the one you leave. The minus and plus buttons close and reopen the current level.

Use **Save as profile → Create and link**, then **Linked categories** to assign the profile to several categories. Choose **Save** to commit the draft. Profile edits apply to all linked categories. **Custom settings** makes an independent copy. **Inherit from parent** follows the nearest configured ancestor. Full backups include the library and private and shared assignments in `workspace.prismMotion`.

To copy individual transitions, select a source category and choose **Copy settings**. Check any combination of the four effects. Each includes its speed. Search for target categories and select them individually or use **Select results**. **Include subcategories** adds all descendants, including those outside the search results. The source is excluded and each target counts once. Choose **Copy**, then **Save**.

Copied transitions are independent. Unchecked transitions keep their settings and continue following any existing profile or parent links. Children without their own settings still inherit from their parent. Choose **Restore linked animations** to remove a category’s local overrides and return to its profile or parent.

## Infinity Dock

Use the sun, aurora or moon button beside **Edit menu** to cycle through three landscapes. The dock remembers your choice. Hover over a folder to see its item count. The light follows the active icon, and the illustrations respond individually. Try the compass on **Explore**. All three scenes are embedded for offline use.

Drag an icon to a highlighted gap to reorder it. Drop on a folder to move inside, on **Back** to move up one level or on **Home** to move to the root. Hold over a page arrow to change pages while dragging.

To browse while dragging, hold over the center of a folder. A small ring shows the wait. Keep holding the item and move to another folder to go deeper, or hover over **Back** to go up one level. Release to place the item in the open folder. **Esc** cancels and restores the original view. Only the drop changes the shared menu.

Open **Dock settings → Navigate while dragging** to set **Enter** and **Go back** independently. Each defaults to 600 ms and ranges from 100 to 3,000 ms in 50 ms steps. The return delay also applies to **Home**. Turn the switch off to keep direct drops without opening folders on hover. Page arrows still turn pages after 600 ms.

Use the infinity button at the bottom to show or hide the dock. Icons grow as you approach, and their neighbors shift aside. Each category opens inside the same dock. The first icon is **Back**. Click it or press **Esc** to return to the previous menu and page. From the second level, the adjacent **Home** icon returns directly to the main menu. Try **Design → Color tools → Color palettes → Gradients**.

Use **Dock settings** to choose a landscape, magnification and light particles. **Auto-return to main menu** defaults to 30 seconds. Choose a delay from five seconds to five minutes, or turn it off. Tap the countdown during the last five seconds to restart it. The timer pauses while a dialog is open, the tab is hidden or the dock is closed.

Select the lightning bolt to open **Animations and profiles**. Pick a category and set the effect and speed for **Opening**, **Closing**, **Enter category** and **Go back** independently. Each row has a preview. Entry uses the destination category and return uses the category you leave. The dock respects reduced motion.

Use **Save as profile → Create and link**, select **Linked categories** to assign more than one, then **Save**. Edits to a profile update every linked category. Choose **Custom settings** to edit a single category independently, or **Inherit from parent** to follow its nearest configured ancestor. The private and shared trees have separate assignments. Full backups keep both in `workspace.infinityMotion`. For a selective restore, select the profiles under **Infinity Dock animations** and **Infinity Dock transitions and assignments** in the relevant tree.

Select **My menu** to start or resume sharing. Changes saved in the shared tree reach the other four demos on the same site and browser profile. Select **Shared menu** to return to the private tree.

## Aurora Loom

Follow a glowing strand to open a category or link. Tap the center to return one level or collapse the main menu. Use the breadcrumb to jump back. The arrow keys move between items or pages, and **Esc** goes back.

Use **Edit menu** (the pencil on mobile) to add categories and links, change their names, icons and destinations, or delete items. Drag the dots to reorder the tree or drop onto a category to move inside it. Select **Save** to apply your draft. Dragging a glowing branch directly saves immediately. Drop near the top or bottom of a branch to reorder it, or in the center of a category to move inside.

Use **My menu** to start or resume sharing. In **Shared menu**, saved changes reach Orbit FAB, Stacked Rail, Stack Dock and Infinity Dock on the same site and browser profile. Click **Shared menu** to return to your private tree. The palette and pause buttons control the lighting.

## Stack Dock

Drag a row by its icon to reorder the card. Drop on the center of a folder, a pinned category, an earlier card heading, **Back** or **Home** to move the item there. Hold over any of these targets to navigate without releasing the item. Repeat to reach a nested card, then drop in the desired position. **Esc** returns to the original card without saving. Drag the pins themselves to reorder the side strip independently. Close search before rearranging items. On touchscreens, swipe the labels to scroll.

Use the sliders icon on the side strip to open **Dock settings → Navigate while dragging**. Adjust **Enter** and **Go back** separately or switch hover navigation off. Each delay defaults to 600 ms. Both docks save their own settings automatically, including when sharing a menu. Full backups include them, and you can restore each dock’s preferences separately.

Drag the dotted grip or the card heading. Release to snap to the highlighted edge. With the grip focused, use the arrow keys to reposition the menu. The browser remembers its side and height.

Open a category to stack a card. Click an earlier colored heading to jump back. Pin any category to the side strip for quick access. Search the tree with **Ctrl + K** or **⌘ + K** and go back with **Esc**.

### Edit and share the cards

1. Select **Edit menu** at the bottom of a card. The badge shows whether you’re editing Stack Dock’s own cards or the **Shared menu**.
2. Choose **Add category** or **Add link**. Set a name, icon and parent category. For a link, enter an HTTP or HTTPS address and choose where it opens. Select **Add**. Click an existing item to edit or delete it.
3. Drag the dotted handle to the line above or below a row to change the order. Drop in the center of a category to move the item inside, including any children. The arrows reorder siblings. You can nest up to four levels of categories.
4. Choose **Save** to commit the whole tree or **Cancel** to discard the draft. Shared edits appear in Orbit FAB and Stacked Rail, including open tabs on the same site and browser profile. If another tab changes the tree, download your draft before loading the latest version.

Use the chain icon to select **My cards** for independent edits or **Shared menu** to join an active tree. When sharing is off, **Share my cards** starts a shared copy if no previous shared menu exists. Otherwise, **Resume shared menu** restores the last shared version. To merge or separate the Orbit FAB and Stacked Rail trees, use their sharing controls.

### Animate Stack Dock

Open the lightning bolt in the side strip. Select the main menu or a **Category**. Each transition has its own effect, speed from 0.5× to 2× and preview button. Choose **Spring**, **Fan**, **Slide**, **Flip**, **Fade** or **Off**. Your previous speed and effect become the starting values for all four transitions.

- **Opening** and **Closing** apply to the card you expand or minimize.
- **Enter category** plays the destination category’s effect. **Go back** uses the category you leave.
- **Inherit from parent** follows the nearest configured ancestor. Editing an inherited setting makes a custom copy for this category.

Choose **Save as profile**, give it a name and select **Create and link**. Use **Linked categories** to assign several at once, or choose a saved profile in another category’s **Profile** list. Select **Save** to commit all changes. **Cancel** discards the draft.

Editing a linked profile updates all its categories, including those in the other Stack Dock tree. Choose **Custom settings** before editing to change one category independently. Unlinking or deleting a profile leaves each category with a copy of its last settings.

Stack Dock stores motion profiles in this browser. **My cards** and **Shared menu** have separate category assignments and use the same Stack Dock profile library. The complete JSON backup includes both sets of assignments. Stack Dock respects your device’s reduced motion preference.

## Orbit FAB

Click or hover over the button in the lower-right corner to open the menu. Drag the button to reposition it. A folder badge marks a submenu and an arrow badge marks a link. Click the center button to go back.

- **Reorganize shortcuts.** Grab an icon to pause rotation, then drop it onto a category to move it there.
- **Edit in bulk.** Open **Edit shortcuts → Shortcuts**, search the tree, and select results to move, copy, or delete together. Both demos support four category levels. For more than eight items, Orbit shows seven shortcuts and a numbered button to cycle through pages. Sample links without a URL stay visible until you assign an address.
- **Customize motion.** Use **Orbit** and **Effects** to adjust rotation speed, direction, radius, and lighting. Choose separate animations for opening, closing, entering a category, and going back.
- **Share settings.** Save a set of settings under **Profiles** and link it to several categories. Editing the profile updates all linked categories.

### Duplicate a category and its profiles

1. In **Shortcuts**, click **Duplicate** next to a category. To copy multiple items, select their checkboxes and click **Copy**.
2. Choose a destination. If any selected category or subcategory has a linked profile, choose how to handle **Profile links**.

   | Option | What happens |
   | --- | --- |
   | **Keep the same profiles** (default) | Editing a shared profile updates both the original categories and their copies. |
   | **Duplicate profiles too** | Each distinct profile gets one independent copy. Categories copied together that shared a profile still share the new one. |

3. Confirm the operation, then click **Save** in the main editor. **Cancel** discards the copied categories and any profiles created for them.

For example, suppose **Work** and **Work → Team** both use a profile called **Fast**. If you duplicate **Work** with its profiles, both copied categories use **Fast (2)**. Changing the rotation speed in **Fast (2)** leaves the original categories unchanged.

### Back up and restore your menu

Open **Edit shortcuts → Menu backup** to export a JSON file. When importing, you can merge the backup with the current menu or replace the menu. In either direction, search and select individual links or entire branches. The backup includes the relevant profiles and their category assignments. To transfer profiles alone, use the import and export controls under **Profiles**.

The browser stores your menu, profiles, and language preference in `localStorage`. Local HTML files and the live site use separate storage. Use a JSON backup to move your menu between them or to another browser. Review backups before sharing them because they can contain personal links.

## Stacked Rail

Follow **System → Settings → Sales → Shipping**. The main panel stays at the right edge. Each time you open a submenu, the previous level appears as a column of icons to the left of the panel. Click an icon to jump to another branch. The store menu items are sample navigation targets.

Move the pointer away from the menu and the columns fold into narrow tabs. Move back toward the panel to reopen them. On a touchscreen, tap outside the menu to fold the columns and tap a tab to bring them back.

Select the sliders icon beside **Stacked menu** to open **Rail settings**.

### Edit the menu

Select **Edit menu** to search the tree, add a category or link, or edit an existing item. Click a row to change its name, icon, or parent category. Use the arrows to reorder siblings. On desktop, drag an item onto a category to move it inside, or drop it near the top or bottom of a row to reorder it. Categories can be nested four levels deep.

Enter an HTTP or HTTPS address for a working link, or leave the URL blank for a sample item. You can choose whether to open it in a new tab. Your own labels stay as entered when you switch languages. Unedited sample labels follow the interface language.

### Save and assign rail profiles

1. Select a **Category**. The editor starts on the category you are viewing. The full path distinguishes **Sales** from **System → Settings → Sales**.
2. Adjust the animations, timing, opening distance, folded width, and whether the rails stay open. Choose **Save as profile**, give it a name, and select **Create and link**.
3. Pick a saved profile in the **Profile** list for another category. To assign several at once, open **Profiles → Linked categories**. You can also choose a profile when adding or editing a category.
4. Select **Save** in the main dialog to store the menu, profiles, and assignments together in this browser. **Cancel** discards the entire draft.

Edits to a shared profile apply to every linked category. **Custom settings** makes an independent copy for the selected category. **Inherit from parent** follows the nearest configured ancestor. Renaming or moving a category preserves its direct profile link. Removing a link or deleting a profile leaves the last settings on each affected category.

### Back up or transfer Stacked Rail

Open **Rail settings → Menu backup**. On a small screen, look for the database icon beside **Profiles**.

1. Select **Export** to download one JSON file. It includes the menu tree in order, icons, URLs, new-tab preferences, all profiles, category assignments, and custom settings. The file includes unsaved edits and profiles that have no linked categories.
2. In another browser or on another device, select **Import** and choose the file. Compare the item counts and expand **Show profile assignments** before confirming.
3. Use **Replace** to restore the complete backup or **Merge** to keep existing items. The confirmation button saves the result immediately. You can export the current menu before confirming.

**Merge** combines categories with the same name under the same parent and skips duplicate links. Profiles with the same name and different settings get numbered names. Matching categories keep their current assignments unless you choose the backup’s settings.

For a partial transfer, enable **Choose categories and links**. Search by name or URL, then select individual items or all results. Parent categories and the profiles they need are included automatically. Partial imports default to **Merge**.

Files are read in your browser and may contain private links, so review them before sharing.

### Preview and adjust animations

Pick different effects for opening and closing. The three columns in **Live preview** show your changes before you save. Use **Open** or **Close** to test one direction, or **Replay** to watch the rails close and reopen. **Cancel** discards your changes.

Choose the opening and closing order independently. By default, the column next to the panel opens first and the outermost column closes first. Select **All at once** for either direction to move its columns together.

| Setting | Default | What it controls |
| --- | --- | --- | --- |
| Opening effect | Slide | Slide, Grow, Fade, or Fold. |
| Closing effect | Slide | Slide, Shrink, Fade, or Fold. |
| Opening order | Away from panel | Which column opens first. |
| Closing order | Toward panel | Which column folds first. |
| Delay between rails | 100 ms | Time between consecutive column starts, from 0 to 500 ms. |
| Opening duration | 260 ms | How long each column takes to open. |
| Close delay | 320 ms | How long the rails wait after the pointer moves away. |
| Closing duration | 260 ms | How long each column takes to close. |
| Opening distance | 48 px | How close the pointer must come to the panel’s left edge. |
| Folded tab width | 6 px | How much of each tab remains visible, from 0 to 24 px. |

With a 100 ms delay, three columns start moving at 0, 100, and 200 ms. To let each column finish before the next starts, set the delay to at least the animation duration.

Set **Folded tab width** to **0 px** to hide the tabs completely. Move the pointer toward the panel or tap the panel to reopen them. **Keep rails open** disables automatic folding and preserves your settings. Select **Save** to remember your choices in this browser.

- Press **Ctrl + K** or **⌘ + K** to search.
- Press **Esc** to go back.
- Use the arrow at the top to collapse or expand the sidebar.

## Run locally

Open `index.html` in a browser. Keep the `assets/` directory next to it for the gallery previews. To run any demo on its own, open its HTML file directly.

To serve the gallery locally, run this command from the project directory and open [localhost:8000](http://localhost:8000/).

```sh
python -m http.server 8000 --bind 127.0.0.1
```

## GitHub Pages

Run `node --test tests/menu-exchange.mjs` to check the shared format, backward compatibility, and round trips. The Pages workflow runs these tests before publishing.

On each push to `main`, the [Pages workflow](.github/workflows/pages.yml) publishes the gallery, all six demos, the preview images, and the [`CNAME` file](CNAME). You can also run the workflow manually from [Actions](https://github.com/ersinkoc/menu-design/actions/workflows/pages.yml).

GitHub Pages uses **GitHub Actions** as its deployment source and serves **menu-design.oxog.dev** over HTTPS. The DNS CNAME record for `menu-design` points to `ersinkoc.github.io`.
