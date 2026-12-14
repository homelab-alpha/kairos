// Dashboard resource API of the experimental update button: finds the resource of the card, reads the version of
// the file it points to, and sets the resource to that version. Skips a resource that the Marketplace manages.

/** Filename of the card; the dashboard resource of the card points to a path that ends with it. */
const KAIROS_FILE = "kairos_card.js";
/**
 * Path prefixes of a dashboard resource that the Home Assistant Marketplace (or HACS) manages. The Marketplace
 * installs the card in `www/community/<repository>/` and updates the resource itself.
 */
const KAIROS_MANAGED_PATHS = ["/local/community/", "/hacsfiles/"];

/**
 * Experimental: looks up the Dashboard Resource of this card and the version of the file it points to. An update is
 * available when the resource does not point to `<path>?v=<version of the file>` yet. A resource that the Marketplace
 * manages (see KAIROS_MANAGED_PATHS) returns `managed: true`: the Marketplace updates the card, so nothing is checked.
 * Home Assistant only offers the resource list through admin WebSocket commands.
 */
async function kairosCheckResource(hass) {
  if (!hass || typeof hass.callWS !== "function") throw kairosUiError("not_connected");
  const list = await hass.callWS({ type: "lovelace/resources" });
  const found = (list || []).find((r) => String(r.url).split("?")[0].endsWith(`/${KAIROS_FILE}`));
  if (!found) throw kairosUiError("no_resource", { path: KAIROS_FILE });
  const path = String(found.url).split("?")[0];
  if (KAIROS_MANAGED_PATHS.some((p) => path.startsWith(p))) return { managed: true, found };
  const res = await fetch(`${path}?t=${Date.now()}`, { cache: "no-store" });
  if (!res.ok) throw kairosUiError("cannot_read", { path, status: res.status });
  const m = /const KAIROS_VERSION = "([^"]+)"/.exec(await res.text());
  if (!m) throw kairosUiError("no_version", { path });
  const version = m[1];
  const url = `${path}?v=${version}`;
  return { managed: false, version, found, url, available: found.url !== url };
}

/**
 * Experimental: sets the Dashboard Resource to the version of the file on the server. Returns the editor message key
 * (`up_to_date` or `resource_set`) with the version; the editor shows it in its own language.
 */
async function kairosUpdateResource(hass) {
  const st = await kairosCheckResource(hass);
  if (st.managed) return { key: "managed" };
  if (!st.available) return { key: "up_to_date", version: st.version };
  const { found, url, version } = st;
  await hass.callWS({ type: "lovelace/resources/update", resource_id: found.id, res_type: found.type, url });
  return { key: "resource_set", version };
}
