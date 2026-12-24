# Changelog

## [Unreleased]

### Added
- Search suggest dropdown in the header search (`tpl/widget/header/search.tpl`, `build/js/widget/oxsearchsuggest.js`, `build/scss/widget/header/_search.scss`) — debounced JSON lookup against the `searchsuggest` controller, keyboard-navigable result list with thumbnail, title and price. Requires shop-ce with the `searchsuggest` endpoint (shop-ce#219); the form degrades to a plain search submit on older shops, when the suggest endpoint is disabled and without JavaScript.
- Address forms (registration, checkout address step, account address page) check street and city before they are sent: a city needs a letter, a street a letter or two characters. A ZIP and city typed into each other's field (which PayPal refuses at payment with a generic error) turn both fields red when the city field then holds no letter, each with a hint naming the field the value belongs in: the ZIP is refused when the city next to it fails and the ZIP has fewer than two digits, and a town name refused as ZIP at a submit stays refused after only the city is corrected, so it is not saved as ZIP. Swaps that leave a letter in the city (`Köln` / `D-50667`) are not caught. A ZIP is not checked on its own, as postcodes of some countries have fewer than two digits or none. Saved addresses are checked the same way at the next save or checkout.
- On a refused submit the cursor goes to the first failing field; a closed editor around it (billing address, saved delivery address, or a collapsed panel of a module) is opened first, so its hint is visible. A required ZIP of spaces only is refused like an empty one.

### Changed
- The production build no longer runs PurgeCSS by default. O3-Theme is a base for child themes, modules and CMS content, which add classes at runtime that a static scan cannot see; purging silently dropped them from the committed `main.min.css` used by productive shops, while dev shops (unpurged `main.css`) looked fine. The committed `main.min.css` is now the full, unpurged build (~317 KB / ~47 KB gzip). PurgeCSS remains available as an opt-in (`npx gulp prod --purge` or `npm run build:purge`, plus the `PURGE=1` environment variable) with the existing safelist.
- Hints `DD_FORM_VALIDATION_STREET`, `DD_FORM_VALIDATION_POSTAL_CODE` and `DD_FORM_VALIDATION_CITY` (de, en) now say where a value belongs, e.g. "Town name only. The ZIP code belongs in the "ZIP CODE" field."; they also show for an empty required field. The billing ZIP and city columns are now 4 and 8 wide from `lg` (were 3 and 9), as in the delivery form, so the ZIP hint stays readable. The German label `O3_STREET` is now "Straße" (was "Strasse").
- Delivery address section, **changed markup for child themes and modules** (`form/fieldset/user_shipping.tpl` and the forms including it: `form/user.tpl`, `form/user_checkout_change.tpl`, `form/user_checkout_noregistration.tpl`, `form/user_checkout_registration.tpl`): the delivery fields sit in `<fieldset id="user__shippingaddress-fields">`, which the script disables while "use billing address as shipping address" is ticked. The checkbox `#user__shippingaddress-chance` no longer carries `data-bs-toggle`/`data-bs-target`; `widget/shippingaddress.js` opens and closes `#user__shippingaddress-change` itself, without the slide animation, so Bootstrap's collapse events (`show`, `shown`, `hide`, `hidden.bs.collapse`) no longer fire on it. The form shown without saved addresses no longer disables each field. Child themes with an older copy of `user_shipping.tpl` (no fieldset) keep working: the script then disables each delivery field itself, with and without saved addresses. Child themes that ship their own `shippingaddress.js` must update it, or the delivery section no longer opens.

### Fixed
- Checkout and account address page: after choosing "new delivery address" and then ticking "use billing address as shipping address" again, the save/next button did nothing. The hidden, empty new-address fields still took part in the form check. The delivery fields now sit in one fieldset that is disabled while the box is ticked, so they are neither checked nor sent; the checkbox alone opens and closes the delivery section.
- Account address page (`form/user.tpl`) loaded no form validation, so required fields were only checked by the server after a reload. It now loads `validate.js` like the checkout address step.
- Guest checkout shown again with a delivery address (e.g. the e-mail address already has an account): the delivery fields were greyed out and not sent. They are now usable.
- Checkout address step, returning with the browser's Back button: a typed "new delivery address" came back greyed out and empty, with a next button that did nothing. It is now kept and usable (in browsers that restore form fields).
- Basket: pressing Enter in a quantity field no longer removes an article. Enter now submits the quantity update, and an article is only removed by activating that row's trash button (o3-shop/o3-shop#315).
- Search suggest dropdown was unstyled in productive mode: the committed `out/o3-theme/src/css/main.min.css` was stale and did not contain the `.search-suggest-*` rules, so productive shops (which load `main.min.css`) rendered the dropdown as an unstyled inline block while dev/demo (which load the unpurged `main.css`) worked. The committed build now includes the rules.
- Order step: returning to the order overview with the browser's Back button no longer shows the terms checkbox ticked while the order would be rejected as "terms not accepted". The terms and product agreement checkboxes now always start unticked on this page, as after a reload, and must be ticked again.
- Remove overly narrow `pattern` from password fields in `forgotpwd_change_pwd.tpl` and `user_password.tpl`; the HTML5 pattern only allowed 7 special characters (`@$!%*?&`) while `validate.js` accepts 29, causing valid passwords to be rejected at submit and the confirm field to falsely show "passwords do not match" (#225)
- `forgotpwd_change_pwd.tpl` still referenced the lang ident `O3_FORM_VALIDATION_PASSWORD_LETTERS`, which was split into four separate idents (`..._UPPERCASE_LETTER`, `..._LOWERCASE_LETTER`, `..._NUMBER`, `..._SPECIAL_CHARACTER`) when the password strength meter was added, so resetting a password via the "Forgot password" email link rendered `Translation for O3_FORM_VALIDATION_PASSWORD_LETTERS not found!`. The template now includes the shared `form/fieldset/password_validation.tpl` fieldset, same as `user_password.tpl`, bringing the password reset page the live strength meter/requirement checklist instead of the stale static hint text.
- Payment step: choosing a shipping method with the arrow keys no longer loses the keyboard focus. The page still reloads for each choice, but the focus returns to the selected method, so keyboard users can keep moving through the list.

---

## [1.6.0] — 2026-07-16

### Added
- EU guarantee labels (#219) — shop-global legal-guarantee notice (footer) and producer durability-guarantee label (product page, order page, order email). Requires shop-ce with #219 core (graceful no-op on older shops).

---

## [1.5.0] — 2026-06-19

### New Features / Overview
- 3xl-size, subcategory tiles, template fixes, CSS consolidation

### Changed
- `tpl/layout/header.tpl` — `blDisableNavBars` now hides search bar and burger icon in checkout steps after basket (user, payment, order); topinfo bar hidden in `is-minimal` mode to fix wrapping layout caused by `flex: 1 1 100%`
- `tpl/widget/footer/info.tpl` — Added Datenschutz (`oxsecurityinfo`) and Widerrufsrecht (`oxrightofwithdrawal`) CMS content links at top of footer information column; phone number display disabled
- `tpl/layout/base.tpl`
— Background image inline CSS and `has-bg-image` body class now gated on `!$smarty.get.plain` to prevent BG image rendering on plain-text pages; `[{block name="base_fonts"}]` block removed (was the `[{oxstyle include="css/custom.css"}]` call, no longer needed)
- `tpl/widget/locator/itemsperpage.tpl` — `getNrOfCatArticles()` result now assigned to a variable and null-checked before `|@count` to prevent rendering errors when the method returns null
- `tpl/widget/product/list_splide.tpl` — Reverted to `$products|@count` (Smarty modifier, safe for both arrays and objects); `->count()` caused fatal errors when `$products` is a plain array
- `tpl/widget/product/list.tpl` — Added `col-xxxl-fifth` CSS class to productbox div for 5-column layout at xxxl breakpoint
- `tpl/page/checkout/inc/steps.tpl` — Checkout step indicators (01/02/03) are now clickable links back to the respective step; inactive future steps remain non-interactive
- `tpl/page/list/list.tpl` — Subcategory tile grid mode: when `blShowSubcatTiles` is enabled, subcategories render as product-box-style tiles instead of pills; CMS content-category pills extracted to a separate block always shown above the grid
- `out/o3-theme/src/css/main.css` — All rules previously in `custom.css` (which was loaded as a separate HTTP request via `[{oxstyle include="css/custom.css"}]`) are now merged into `main.css` under a `/* ── custom overrides ── */` block at the end of the file. `custom.css` has been removed.
- `out/o3-theme/src/css/main.min.css` — Regenerated from updated `main.css`
- `theme.php` — Version bumped to 1.5; added `blShowSubcatTiles` (bool, default off) to the `display` settings group

### Added
- `tpl/widget/product/listitem_infogrid.tpl` — New shim template forwarding the `infogrid` display type to `listitem_grid.tpl`; previously absent from vendor, causing template-not-found errors

### CSS overrides added to main.css (v1.5)
- `:root { --accent-color }` default
- Header search button background, topinfo and mainnav margin/padding bleed
- `.start__manufacturer` background and padding
- Video container responsive embed helper
- `.details__variants` bottom margin
- `.component__tobasket[data-tooltip]` submit opacity
- `.component__productbox-title` height override
- `.splide__pagination__page` colors
- `.component__password-bar ~ .bg-light` background
- `.alert-info`, `.alert-warning` background and border
- `#cookieNoteClose` button reset styles
- `.component__tobasket-minus:disabled` and `.component__tobasket-plus:disabled` SVG stroke darkened to `#888888` for contrast

---

## [1.4.2] — upstream

See <https://github.com/o3-shop/o3-Theme/releases/tag/v1.4.2>
