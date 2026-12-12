# Google Tag Manager setup

Container: `GTM-T4ZG63FK`  
GA4 Measurement ID (already present in the repository): `G-1BC218HCX9`

The site sets Consent Mode v2 defaults before the GTM container runs. Analytics
is denied until the visitor chooses **Accept**. Advertising consent remains
denied. `consent_granted` is a bootstrap-only data-layer event used to initialize
the Google tag after a fresh acceptance; do not create a GA4 event tag for it.
When an earlier acceptance is stored, the site applies it before GTM loads, so
the Initialization trigger initializes the Google tag without a second event.

## 1. Create variables

1. In GTM, open **Variables** → **User-Defined Variables** → **New**.
2. Select **Constant**, enter `G-1BC218HCX9`, name it
   `CONST - GA4 Measurement ID`, then **Save**.
3. For each row below, select **Data Layer Variable**, enter the exact
   **Data Layer Variable Name**, leave the version at **Version 2**, name it
   as shown, and **Save**.

| GTM variable name | Data Layer Variable Name |
|---|---|
| `DLV - page_type` | `page_type` |
| `DLV - practice_area` | `practice_area` |
| `DLV - language` | `language` |
| `DLV - link_location` | `link_location` |
| `DLV - number_label` | `number_label` |
| `DLV - matter_type` | `matter_type` |
| `DLV - tool_name` | `tool_name` |
| `DLV - claim_type` | `claim_type` |
| `DLV - percent` | `percent` |
| `DLV - cta_name` | `cta_name` |
| `DLV - link_domain` | `link_domain` |
| `DLV - article_slug` | `article_slug` |

`event` is available as GTM's built-in **Event** variable. Enable the built-in
**Page Path** variable; use it for the sanitized `page_location` parameter
described below. Do not use the built-in Page URL variable because it includes
query strings.

## 2. Create triggers

For each row, go to **Triggers** → **New** → **Trigger Configuration** →
**Custom Event**. Enter the exact event name, select **All Custom Events**, name
the trigger `CE - <event name>`, and **Save**. Custom event names are
case-sensitive.

| Trigger | Event name |
|---|---|
| `CE - whatsapp_click` | `whatsapp_click` |
| `CE - phone_click` | `phone_click` |
| `CE - email_click` | `email_click` |
| `CE - map_click` | `map_click` |
| `CE - enquiry_submit` | `enquiry_submit` |
| `CE - disclaimer_accept` | `disclaimer_accept` |
| `CE - disclaimer_decline` | `disclaimer_decline` |
| `CE - tool_start` | `tool_start` |
| `CE - tool_complete` | `tool_complete` |
| `CE - report_print` | `report_print` |
| `CE - cta_click` | `cta_click` |
| `CE - scroll_depth` | `scroll_depth` |
| `CE - language_select` | `language_select` |
| `CE - outbound_click` | `outbound_click` |
| `CE - blog_read` | `blog_read` |

Also create one supplemental trigger for initializing GA4 after consent:

1. **Triggers** → **New** → **Trigger Configuration** → **Custom Event**.
2. Event name: `consent_granted`; choose **All Custom Events**.
3. Name it `CE - consent_granted` and **Save**.

This trigger is used only by the Google tag. The site pushes it after the
visitor accepts during the current page view. A previously saved acceptance is
applied before GTM loads and is handled by the Initialization trigger instead.

## 3. Create the Google tag

1. Open **Tags** → **New** → **Tag Configuration** → **Google Tag**.
2. Set **Tag ID** to `{{CONST - GA4 Measurement ID}}`.
3. In **Configuration settings**, add `send_page_view` with value `false`.
   The requested implementation measures the defined events and does not send
   automatic page views.
4. Open **Advanced Settings** → **Consent Settings** → select **Require
   additional consent for tag to fire** → add `analytics_storage`.
5. Add both triggers: **Initialization - All Pages** and
   `CE - consent_granted`. The second trigger is needed because an initialization
   trigger is not replayed after someone accepts later in the same visit.
6. Name the tag `Google Tag - GA4 - Consent Gated` and **Save**.

## 4. Create GA4 Event tags

Create one tag for each event in the trigger table:

1. Go to **Tags** → **New** → **Tag Configuration** → **Google Analytics** →
   **GA4 Event**.
2. Select the Google tag created above as the configuration tag (or enter
   `{{CONST - GA4 Measurement ID}}` if the UI requests a Measurement ID).
3. Set **Event Name** to the event name from the matching trigger.
4. Under **Event Parameters**, add `page_type` = `{{DLV - page_type}}`,
   `practice_area` = `{{DLV - practice_area}}`, and `language` =
   `{{DLV - language}}` to every event tag.
5. Add only the event-specific parameters listed below. Do not map form inputs
   or add text, URL, phone, email, name, or calculator-field variables.
6. Add `page_location` = **Page Path** (`{{Page Path}}`) to each tag. This
   overrides the automatic URL value with a path that has no query string.
7. In **Advanced Settings** → **Consent Settings**, require
   `analytics_storage`.
8. Select the event's matching `CE - ...` trigger, name the tag
   `GA4 - Event - <event name>`, and **Save**.

| Event | Event-specific parameters |
|---|---|
| `whatsapp_click` | `link_location` = `{{DLV - link_location}}` |
| `phone_click` | `link_location`, `number_label` |
| `email_click` | `link_location` |
| `map_click` | `link_location` |
| `enquiry_submit` | `matter_type` |
| `disclaimer_accept` | None |
| `disclaimer_decline` | None |
| `tool_start` | `tool_name` |
| `tool_complete` | `tool_name`; `claim_type` (only when present) |
| `report_print` | `tool_name` |
| `cta_click` | `cta_name` |
| `scroll_depth` | `percent` |
| `language_select` | `language` = `{{DLV - language}}` |
| `outbound_click` | `link_domain` |
| `blog_read` | `article_slug` |

For parameter names in the table, use the matching variable from Section 1.
The `language_select` event parameter is the selected language and therefore
uses the same `language` variable name; the event's common `language` value is
also the selected language.

## 5. Consent settings

- The page sends Consent Mode v2 defaults before GTM: `analytics_storage`,
  `ad_storage`, `ad_user_data`, and `ad_personalization` are `denied`, with
  `wait_for_update: 500`.
- Keep `analytics_storage` as a required consent on the Google tag and every
  GA4 Event tag.
- Do not grant any `ad_*` consent in GTM. Only analytics storage can be granted
  by the site's Accept control.
- In GTM Preview, a first visit without a choice should show the GA4 tags as
  consent-blocked. Accept should update consent and fire the Google tag via
  `consent_granted`. Decline should leave analytics denied and fire no GA4 tags.

## 6. GA4 administration

1. In GA4, open **Admin** → **Data display** → **Events**. After the events
   arrive, mark `whatsapp_click`, `phone_click`, `email_click`,
   `enquiry_submit`, and `tool_complete` as key events.
2. Open **Admin** → **Data display** → **Custom definitions** → **Create custom
   dimension**. Create an **Event-scoped** dimension for each:
   `practice_area`, `page_type`, `tool_name`, `language`, and `link_location`.
   Use the same event parameter spelling and choose **Save**.
3. Open **Admin** → **Product links** → **Search Console Links** → **Link**.
   Select the verified Search Console property and the matching web data stream,
   then submit.
4. Open **Admin** → **Data collection and modification** → **Data collection**.
   Turn off **Google signals data collection**.
5. Open **Admin** → **Data collection and modification** → **Data retention**.
   Set event data retention to **14 months** and save.
6. In **Admin** → **Data streams**, open the web stream → **Enhanced
   measurement**. Turn off automatic page views, scrolls, outbound clicks, and
   form interactions (and other Enhanced Measurement events not explicitly
   required). The site sends its own scroll/outbound events; disabling
   automatic collection avoids duplicates and URL/query-string collection.

## 7. QA checklist

- [ ] In GTM **Preview**, visit a fresh page with no saved consent. Verify the
      consent defaults are denied and GA4 tags do not fire before accepting.
- [ ] Accept the banner. Verify `consent_granted` appears and the Google tag is
      initialized. Trigger each event from Section 2; verify its tag and
      expected parameters in Tag Assistant.
- [ ] Repeat with **Decline**. Verify analytics remains denied and no GA4 tag
      fires for the test interactions.
- [ ] Reload after saving **Accept**. Verify the Initialization trigger fires
      the Google tag once; the stored choice should not create a second
      `consent_granted` trigger.
- [ ] Open **GA4** → **Admin** → **DebugView** while Preview is connected.
      Verify accepted-session events and their categorical parameters appear.
- [ ] Test WhatsApp, phone, email, map, internal CTA, outbound, both kids
      language links, 50%/90% scroll, and blog reading. The blog event is only
      expected on an article page, not the current “coming soon” landing page.
- [ ] On each calculator, focus an input, generate a result, and use Print /
      Save as PDF. Confirm `tool_start`, `tool_complete`, and `report_print`
      include only `tool_name` and the allowed categorical `claim_type`.
- [ ] On the homepage, complete the form with synthetic test values. Verify
      `enquiry_submit` contains only the whitelisted `matter_type`; confirm no
      name, phone, email, description, or query string appears in any data-layer
      event or GA4 parameter.
- [ ] Inspect browser `window.dataLayer` after accepting and exercising the
      events. Check every event's `page_type`, `practice_area`, and `language`.
- [ ] Confirm Google signals are off and retention is 14 months.
