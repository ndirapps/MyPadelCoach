# legacy: temporary

Copied from `web/src` on 5 Dec 2026 (commit `be57220`) so that the app no longer imports from the
website. The layout mirrors the original (`client/`, `shared/`) so the files work unchanged.

What is left are the text dictionaries (`client/i18n.ts`, `client/strings*.ts`), unchanged. Everything
else that was copied here now lives in `core/` or `features/` (phases 3 and 4).

This folder is emptied during the restructure: its contents move into `core/` and `features/`
(phases 3 to 5). Do not add new code here, and do not import new things from it.

From now on the website's copies and these copies are separate. A change in `web/src` does not reach
the app.
