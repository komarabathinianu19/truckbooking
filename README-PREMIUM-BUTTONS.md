# Premium action buttons — web and mobile

Based on TruckHive-Calendar-Pickers-Text-Fix-Web-Mobile.zip. No new packages or backend changes.

- Mobile: `src/components/common/PremiumButton.js` centralizes rounded primary, outlined secondary, gold, warning, success and destructive variants. `PrimaryButton`, manual Aadhaar screens, truck workflow controls, owner/customer dashboard actions, booking detail links and admin review actions reuse it. Disabled/loading actions cannot invoke the provided callback. Button labels are rendered inside native Text.
- Web: shared button CSS and explicit secondary/destructive styles for manual verification and account/reviewer actions; updated owner/customer CTAs and picker confirmation buttons. Focus indicators and reduced-motion handling are provided.
- Calendar dates, bottom navigation, icon-only controls, selection cards and filter pills retain specialized layouts. The manual verification Continue button is navy; Cancel and Edit Details are outlined, not Android's default bright blue.
- Existing mock workflows, storage, API placeholders, translations and validation rules are unchanged. The previous calendar and startup improvements are retained.

Validation performed: 72 existing functional regression cases; static syntax and relative-reference checks (182 JS/JSX files); mobile raw text regression check; calendar, consent, startup, dashboard and booking static tests; premium button static test. No Android device or browser runtime rendering was performed in this environment.
