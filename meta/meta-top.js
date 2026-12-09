(async () => {
  const VER = "20261209e";
  const raw = decodeURIComponent((window.location.hash || "").slice(1));
  const map = {
    minichara: "depure", minichara_lip: "depure", minichara_body: "depure", minichara_sticker_full: "depure", minichara_sticker_upper: "depure", minichara_duet: "depure",
    vtuber: "depure", vtuber_lip: "depure", vtuber_pose: "depure",
    mc_char: "depure", mc_video: "depure", moshimo: "depure", yt_rec: "depure",
    img_boost: "common", icon_ref: "common", cc_char: "common", sticker_claude: "common", parkour: "common",
    ig_female: "actors", ig_female_2: "actors"
  };
  if (raw && map[raw]) {
    const target = raw === "minichara" ? "minichara_lip" : (raw === "vtuber" ? "vtuber_lip" : raw);
    window.location.href = "./" + map[raw] + "/?v=" + VER + "#" + target;
    return;
  }
  try {
    const hub = await (await fetch("../data/hub.json?v=" + VER, { cache: "no-store" })).json();
    const btn = document.getElementById("drive-meta-top");
    if (btn && hub.links && hub.links.drive_meta_root) {
      btn.href = hub.links.drive_meta_root;
    }
  } catch (e) {}
})();
