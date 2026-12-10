(async () => {
  const VER = "20261211a";
  const raw = decodeURIComponent((window.location.hash || "").slice(1));
  const map = {
    minichara: ["depure", "minichara_lip"],
    minichara_lip: ["depure", "minichara_lip"],
    minichara_body: ["depure", "minichara_body"],
    minichara_sticker_full: ["depure", "minichara_sticker_full"],
    minichara_sticker_upper: ["depure", "minichara_sticker_upper"],
    minichara_duet: ["depure", "minichara_duet"],
    vtuber: ["depure", "vtuber_lip"],
    vtuber_lip: ["depure", "vtuber_lip"],
    vtuber_pose: ["depure", "vtuber_pose"],
    mc_char: ["depure", "mc_char"],
    mc_video: ["depure", "mc_video"],
    moshimo: ["depure", "moshimo"],
    yt_rec: ["depure", "yt_rec"],
    img_boost: ["common", "img_boost"],
    icon_ref: ["common", "icon_ref"],
    cc_char: ["common", "cc_char"],
    sticker_claude: ["common", "sticker_claude"],
    parkour: ["common", "parkour"],
    ig_female: ["ig-female-1", "ig1_person"],
    ig1_person: ["ig-female-1", "ig1_person"],
    ig1_parts: ["ig-female-1", "ig1_parts"],
    ig1_outfits: ["ig-female-1", "ig1_outfits"],
    ig1_room: ["ig-female-1", "ig1_room"],
    ig_female_2: ["ig-female-2", "ig2_person"],
    ig2_person: ["ig-female-2", "ig2_person"],
    ig2_outfits: ["ig-female-2", "ig2_outfits"],
    ig2_devices: ["ig-female-2", "ig2_devices"],
    ig_common_outfits: ["ig-common-outfits", "ig_common_outfits"],
    sns_vtuber_c: ["sns-vtuber-c", "vt_c_face"],
    vt_c_face: ["sns-vtuber-c", "vt_c_face"],
    vt_c_body: ["sns-vtuber-c", "vt_c_body"],
    vt_c_pose: ["sns-vtuber-c", "vt_c_pose"],
    sns_vtuber_h: ["sns-vtuber-h", "vt_h_person"],
    vt_h_person: ["sns-vtuber-h", "vt_h_person"],
    sns_vtuber_sub: ["sns-vtuber-b", "vt_b_person"],
    vt_b_person: ["sns-vtuber-b", "vt_b_person"],
    vt_e_person: ["sns-vtuber-e", "vt_e_person"],
    sns_vtuber_all: ["sns-vtuber", "sns_vtuber_all"]
  };
  if (raw && map[raw]) {
    const [fld, target] = map[raw];
    window.location.href = "./" + fld + "/?v=" + VER + "#" + target;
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
