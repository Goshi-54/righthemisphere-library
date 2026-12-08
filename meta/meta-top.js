(async () => {
  const raw = decodeURIComponent((window.location.hash || "").slice(1));
  const map = {
    minichara: "depure", minichara_lip: "depure", minichara_body: "depure", minichara_duet: "depure",
    vtuber: "depure", vtuber_lip: "depure", vtuber_pose: "depure",
    mc_char: "depure", mc_video: "depure", moshimo: "depure", yt_rec: "depure",
    img_boost: "common", icon_ref: "common", cc_char: "common", sticker_claude: "common", parkour: "common",
    ig_female: "actors", ig_female_2: "actors"
  };
  if (raw && map[raw]) {
    const target = raw === "minichara" ? "minichara_lip" : (raw === "vtuber" ? "vtuber_lip" : raw);
    window.location.href = "./" + map[raw] + "/#" + target;
    return;
  }
  try {
    const hub = await (await fetch("../data/hub.json?v=20261208f")).json();
    const btn = document.getElementById("drive-meta-top");
    if (btn && hub.links && hub.links.drive_meta_root) {
      btn.href = hub.links.drive_meta_root;
    }
  } catch (e) {}
})();
