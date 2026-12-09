(async () => {
  const VER = "20261209g";
  const raw = decodeURIComponent((window.location.hash || "").slice(1));
  const map = {
    minichara: "depure", minichara_lip: "depure", minichara_body: "depure", minichara_sticker_full: "depure", minichara_sticker_upper: "depure", minichara_duet: "depure",
    vtuber: "depure", vtuber_lip: "depure", vtuber_pose: "depure",
    mc_char: "depure", mc_video: "depure", moshimo: "depure", yt_rec: "depure",
    img_boost: "common", icon_ref: "common", cc_char: "common", sticker_claude: "common", parkour: "common",
    ig_female: "ig-female-1", ig1_person: "ig-female-1", ig1_parts: "ig-female-1", ig1_outfits: "ig-female-1", ig1_room: "ig-female-1",
    ig_female_2: "ig-female-2", ig2_person: "ig-female-2", ig2_outfits: "ig-female-2", ig2_devices: "ig-female-2",
    sns_vtuber_c: "sns-vtuber", sns_vtuber_h: "sns-vtuber", sns_vtuber_sub: "sns-vtuber", sns_vtuber_all: "sns-vtuber"
  };
  if (raw && map[raw]) {
    const target = raw === "minichara" ? "minichara_lip"
      : raw === "vtuber" ? "vtuber_lip"
      : raw === "ig_female" ? "ig1_person"
      : raw === "ig_female_2" ? "ig2_person"
      : raw;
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
