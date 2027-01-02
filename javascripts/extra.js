function galleryColumnCount(grid) {
  if (window.matchMedia("(orientation: landscape) and (max-width: 59.9375em)").matches) {
    return 3;
  }
  if (window.matchMedia("(max-width: 44.9375em)").matches) {
    return 2;
  }
  var rootSize = parseFloat(window.getComputedStyle(document.documentElement).fontSize) || 16;
  var columnWidth = 9.5 * rootSize;
  var gap = 0.65 * rootSize;
  var available = grid.clientWidth || window.innerWidth;
  return Math.max(1, Math.floor((available + gap) / (columnWidth + gap)));
}

function layoutGalleryGrid(grid) {
  if (!grid) return;
  var items = grid._galleryItems;
  if (!items) {
    items = Array.prototype.slice.call(grid.querySelectorAll(".gallery-item"));
    grid._galleryItems = items;
  }
  if (!items.length) return;
  var count = galleryColumnCount(grid);
  grid.classList.add("is-masonry");
  if (grid.dataset.galleryColumns === String(count) && grid.querySelector(".gallery-column")) {
    return;
  }
  var columns = [];
  var fragment = document.createDocumentFragment();
  for (var i = 0; i < count; i++) {
    var column = document.createElement("div");
    column.className = "gallery-column";
    columns.push(column);
    fragment.appendChild(column);
  }
  grid.textContent = "";
  grid.appendChild(fragment);
  items.forEach(function (item, index) {
    columns[index % count].appendChild(item);
  });
  grid.dataset.galleryColumns = String(count);
}

function setupGallery(root) {
  (root || document).querySelectorAll(".gallery-grid").forEach(function (grid) {
    layoutGalleryGrid(grid);
  });
  (root || document).querySelectorAll(".gallery-toggle").forEach(function (button) {
    if (button.dataset.bound) return;
    button.dataset.bound = "true";
    button.addEventListener("click", function () {
      var gallery = button.closest(".gallery");
      if (!gallery) return;
      var open = gallery.classList.toggle("is-open");
      button.setAttribute("aria-expanded", String(open));
      button.textContent = open ? "close gallery" : "open gallery";
    });
  });
}

function setupTimelineMap(root) {
  (root || document).querySelectorAll(".trw").forEach(function (widget) {
    if (widget.dataset.timelineBound) return;
    widget.dataset.timelineBound = "true";

    var $ = function (selector) {
      return widget.querySelector(selector);
    };
    var P = {
      pp: [102.36, 17.73, "Phu Phrabat", 1],
      bc: [103.24, 17.41, "Ban Chiang"],
      np: [100.06, 13.82, "Nakhon Pathom", 1],
      ut: [99.9, 14.37, "U Thong", 1],
      st: [101.15, 15.47, "Si Thep"],
      wt: [101.79, 14.92, "Wat Thammachak", 1],
      fd: [103.5, 16.3, "Fa Daet"],
      ch: [99.2, 9.38, "Chaiya", 1],
      ns: [99.96, 8.43, "Nakhon Si Thammarat"],
      ya: [101.3, 6.55, "Yarang"],
      pt: [101.25, 6.87, "Pattani", 1],
      hp: [99, 18.58, "Haripunchai"],
      lb: [100.6, 14.8, "Lopburi"],
      pm: [102.5, 15.22, "Phimai"],
      pr: [102.94, 14.53, "Phanom Rung"],
      ak: [103.87, 13.41, "Angkor"],
      sk: [99.8, 17, "Sukhothai", 1],
      rm: [99.7077, 17.0178, "Ramkhamhaeng Museum"],
      cm: [98.98, 18.8, "Chiang Mai", 1],
      cl: [98.9868, 18.7871, "Wat Chedi Luang", 0, 120, -85],
      lm: [98.9827, 18.7962, "Wat Lok Moli", 0, 120, 55],
      cs: [100.08, 20.27, "Chiang Saen"],
      ay: [100.57, 14.35, "Ayutthaya"],
      bk: [100.5, 13.75, "Bangkok"],
      ws: [100.5011, 13.751, "Wat Suthat Thepwararam", 0, 160, -80],
      yn: [100.5141, 13.7164, "Wat Yan Nawa", 0, 160, 55],
      md: [100.4942, 13.7518, "Ministry of Defence", 0, -30, -80],
      dp: [98.9407, 18.9107, "Wat Pa Dara Phirom", 0, 70, 10],
      km: [98.8867, 18.1098, "Khruba Si Wichai Museum", 0, 70, -35],
      bp: [98.8856, 18.1092, "Wat Ban Pang", 0, 70, 35],
      dw: [99.0446, 19.4349, "Doi Wisutthaya", 0, 65, 20],
      tp: [98.9283, 19.4035, "Tham Pakpiang", 0, 65, -60],
      um: [98.9521, 18.7827, "Umong Putthatham", 0, 90, 60],
      pd: [98.8833, 18.724, "Pa Dhammasanti", 0, 90, 105],
      pk: [98.7995, 18.2952, "Pa Khantitham", 0, 90, 160]
    };
    var LK = {
      ws: "#place-wat-suthat-thepwararam",
      yn: "#place-wat-yan-nawa",
      md: "#place-ministry-of-defence",
      cl: "#place-wat-chedi-luang",
      lm: "#place-wat-lok-moli",
      dp: "#place-wat-pa-dara-phirom-phra-aram-luang",
      dw: "#place-wat-phra-that-doi-wisutthaya",
      tp: "#place-wat-tham-pakpiang",
      um: "#place-wat-umong-suan-putthatham",
      pd: "#place-wat-pa-dhammasanti",
      pk: "#place-wat-pa-khantitham",
      km: "#place-khruba-si-wichai-museum",
      bp: "#place-wat-ban-pang-khruba-si-wichai",
      st: "#place-si-thep-historical-park",
      wt: "#place-wat-thammachak-semaram",
      pm: "#place-phimai-historical-park",
      rm: "#place-ramkhamhaeng-national-museum",
      hp: "#place-wat-phra-that-haripunchai-woramahawihan"
    };
    var E = [
      {
        n: "Early",
        t: "Spirits and first Indian contact",
        d: "Before c. 500 CE",
        p: ["bc", "ut"],
        z: [[103, 17, 70, 50, "#8a7a55"], [100, 13.5, 45, 75, "#c77d2e"]],
        c: "Local spirit and ancestor beliefs meet Indian traders and monks from eastern and southern India, bringing early Buddhist and Brahmanical ideas.",
        b: [
          'Ancestor and nature spirits, later woven into Buddhism; sacred-tree and Vanaspati images are documented in Figures <a href="#figure-85">85</a> and <a href="#figure-92">92</a>',
          "Indian traders and monks from the Andhra and Tamil coasts and eastern India bring Brahmanical and Buddhist ideas across the Bay of Bengal",
          "Buddha images in Amaravati (Andhra), Gupta and early Sri Lankan (Anuradhapura) styles, some probably imported, have been found in Thailand",
          "The story of Ashoka’s missionaries to Suvarnabhumi is tradition, not proven history"
        ]
      },
      {
        n: "Dvaravati",
        t: "Mon Dvaravati",
        d: "c. 500s–1000s",
        p: ["np", "ut", "st", "wt", "fd", "lb", "pp", "hp", "pm"],
        z: [[100.5, 14.6, 70, 80, "#d69a00"], [102.9, 16.2, 70, 45, "#d69a00"]],
        c: "Mon-speaking towns spread Theravada, with Hindu rites present; their art blends Indian Gupta and post-Gupta (Amaravati, Sarnath) and Sri Lankan models with local Mon skill.",
        b: [
          'Stone wheels of the Law, large stupas and sacred boundary stones (sema), as at Phu Phrabat; documented examples include the Dhammacakka at <a class="place-link" href="#place-wat-thammachak-semaram">Wat Thammachak Semaram</a> (Figures <a href="#figure-88">88</a> and <a href="#figure-89">89</a>), the Paccayakara circular inscription at <a class="place-link" href="#place-si-thep-historical-park">Si Thep Historical Park</a> (Figures <a href="#figure-90">90</a> and <a href="#figure-91">91</a>) and the Dvaravati sculptures at <a class="place-link" href="#place-phimai-historical-park">Phimai Historical Park</a> (Figure <a href="#figure-92">92</a>)',
          'Dvaravati Buddha images combine late Gupta and post-Gupta Indian models (Amaravati/Andhra and Sarnath) with Sri Lankan (Anuradhapura) and local Mon features; later Pala influence appears',
          '<a class="place-link" href="#place-si-thep-historical-park">Si Thep</a> shows religious diversity, not Buddhism alone; its Khao Khlang Nai stucco bearers are traced mainly to South Indian art, with related Sri Lankan (<a href="https://en.wikipedia.org/wiki/Mihintale">Mihintale</a>) parallels (Figures <a href="#figure-65">65</a> and <a href="#figure-66">66</a>)',
          'Haripunchai at Lamphun continues Mon Buddhist traditions and later absorbs Sri Lankan and Pala (via Pagan) art, as at <a class="place-link" href="#place-wat-phra-that-haripunchai-woramahawihan">Wat Phra That Haripunchai Woramahawihan</a> (Figures <a href="#figure-3">3</a> and <a href="#figure-4">4</a>)',
          "A shared culture of many towns more than one unified state"
        ]
      },
      {
        n: "Srivijaya",
        t: "Srivijaya and Mahayana in the south",
        d: "c. 600s–1200s",
        p: ["ch", "ns", "ya", "np"],
        z: [[100, 8.3, 60, 95, "#2b7a8c"], [100.3, 14.5, 60, 70, "#d69a00"]],
        c: "Maritime trade with Pala Bengal, South India, Central Java and China carries Mahayana and Hindu traditions into the peninsula, while Dvaravati continues farther north.",
        b: [
          "Bodhisattva images, notably the 7th–8th century Avalokiteshvara of Chaiya, whose style blends post-Gupta/Pala Indian, Central Javanese, Cham and local Srivijayan elements",
          "Vajrayana and Mahayana networks link Chaiya to Nalanda and Pala Bengal, central Java and Champa",
          "Nakhon Si Thammarat (Tambralinga) was its own polity, at times tied to Srivijaya and later a hub for Sri Lankan (Lankavong) monks",
          "Hindu shrines and Theravada communities coexist; Tamil (Chola) and other Indian Ocean trade influences reach the peninsula"
        ]
      },
      {
        n: "Khmer",
        t: "Khmer and Lopburi",
        d: "c. 900s–1200s",
        p: ["ak", "pm", "pr", "lb", "hp"],
        z: [[102.8, 14.8, 110, 55, "#a63d32"], [100.6, 14.9, 48, 55, "#a63d32"], [99.1, 18.4, 35, 45, "#d69a00"]],
        c: "Angkor’s power brings Hindu (Shaiva, Vaishnava) and Mahayana Buddhist traditions of Indian origin; Lopburi blends Khmer and local styles, while Haripunchai (Lamphun) stays a Mon Buddhist centre.",
        b: [
          'Stone temples: <a class="place-link" href="#place-phimai-historical-park">Phimai Historical Park</a> was a Mahayana Buddhist foundation with Hindu imagery (Krishna, Shiva Nataraja); Phanom Rung (Shaiva), both drawing on Indian Puranic and epic sources in Khmer style',
          'At Phimai the Prang Prathan, Bayon-style Nāga-protected Buddha and five Buddhist/Hindu lintels are documented in Figures <a href="#figure-7">7</a>, <a href="#figure-93">93</a>, <a href="#figure-94">94</a>, <a href="#figure-95">95</a>, <a href="#figure-96">96</a>, <a href="#figure-97">97</a> and <a href="#figure-98">98</a>',
          "Lopburi style and prang towers show Khmer forms adapted locally; Theravada persists",
          'Haripunchai at Lamphun stays a Mon Buddhist centre; its art shows Dvaravati roots with Sri Lankan and Pala (via Pagan) and Khmer influences (<a class="place-link" href="#place-wat-phra-that-haripunchai-woramahawihan">Wat Phra That Haripunchai Woramahawihan</a>, Figures <a href="#figure-3">3</a> and <a href="#figure-4">4</a>)',
          'Lan Na’s founder Mangrai took Haripunchai in 1292'
        ]
      },
      {
        n: "Sukhothai",
        t: "Sukhothai and early Lan Na",
        d: "c. 1238–1438",
        p: ["sk", "rm", "cm", "cs", "ns", "lb"],
        z: [[99.9, 17, 55, 60, "#e07b16"], [99.5, 19.3, 65, 55, "#7b5aa6"], [99.9, 8.5, 35, 55, "#e07b16"]],
        c: "Tai rulers adopt Sri Lankan (Lankavong) Theravada via Nakhon Si Thammarat; Sukhothai art blends Sinhala, Mon and Khmer models.",
        b: [
          "Kings present themselves as righteous Buddhist rulers",
          "Ramkhamhaeng invites Sri Lankan (Sinhalese) monks from Nakhon Si Thammarat, establishing the Lankavong lineage at Sukhothai",
          'Walking Buddha images, flame finials (see <a href="#figure-1">Figure 1</a>, feature 1; Figures <a href="#figure-2">2</a> and <a href="#figure-3">3</a>) and lotus-bud chedis; Sukhothai Buddha images draw on Sri Lankan (Sinhala) proportions with Mon and Khmer precedents',
          "Early Lan Na art grows from Mon Haripunchai, Sukhothai and Sri Lankan models, with Pala-derived features arriving via Pagan (Burma)",
          'Chiang Mai founded in 1296; Sukhothai material is documented at <a class="place-link" href="#place-ramkhamhaeng-national-museum">Ramkhamhaeng National Museum</a> (Figures <a href="#figure-31">31</a>, <a href="#figure-60">60</a> and <a href="#figure-75">75</a>)'
        ]
      },
      {
        n: "Ayutthaya",
        t: "Ayutthaya and Lan Na",
        d: "1351–1767",
        p: ["ay", "cm", "cl", "lm", "ns", "lb", "pt"],
        z: [[100.3, 13.8, 75, 130, "#e07b16"], [99.5, 19, 65, 60, "#7b5aa6"], [101, 6.8, 55, 40, "#3d8a4f"]],
        c: "Theravada kingship with Brahmanical court ritual from Indian and Khmer tradition; Ayutthaya art blends Khmer, Sri Lankan, Chinese and Indo-Persian elements. Islam grows in the far south.",
        b: [
          "Khmer-derived royal ceremony joins Indian Brahmanical rites and Buddhist patronage; Brahmanical ritual continues at the Thai court",
          "Ayutthaya art synthesises Khmer, Sukhothai, Sri Lankan (Sinhala) and Mon traditions, while murals, textiles and architecture also show Chinese, Indo-Persian (Persian and Deccan Muslim) and European influences",
          'Lan Na hosts a Buddhist council in 1477 in the Sri Lankan (Lankavong) lineage; Burmese rule from 1558. <a class="place-link" href="#place-wat-chedi-luang">Wat Chedi Luang</a> and <a class="place-link" href="#place-wat-lok-moli">Wat Lok Moli</a> in Chiang Mai are documented in the guide (Figures <a href="#figure-21">21</a>, <a href="#figure-39">39</a>, <a href="#figure-53">53</a>, <a href="#figure-61">61</a>, <a href="#figure-64">64</a>, <a href="#figure-68">68</a>, <a href="#figure-69">69</a> and <a href="#figure-80">80</a>); a beast-mask ring handle on a door at Wat Chedi Luang is shown in <a href="#figure-64">Figure 64</a>',
          "Islam grows in the far south through Malay, Arab, Persian and Indian (Gujarati and Tamil) traders and scholars",
          "Siamese monks help revive ordination in Sri Lanka in 1753 (Upali Thera and the Siyam Nikaya)"
        ]
      },
      {
        n: "Bangkok",
        t: "Rattanakosin reform",
        d: "1782–1932",
        p: ["bk", "ws", "yn", "md", "cm", "dp", "km", "bp", "ns"],
        z: [[101, 14, 135, 190, "#e07b16"], [101, 6.7, 50, 35, "#3d8a4f"]],
        c: "Bangkok restores Pali texts and temples and centralises the monkhood; the Thammayut reform draws on Mon strict observance, Pali study and Sri Lankan links, while Lanna’s khruba revival grows.",
        b: [
          "Tipitaka council in 1788; Rama I restores texts and temples after Ayutthaya’s fall, with Mon and Sri Lankan monastic contacts",
          "Prince-monk Mongkut begins the Thammayut reform in the 1830s, inspired by Mon strict Vinaya and Pali study and in correspondence with Sri Lankan monks",
          'Bangkok examples in the guide include <a class="place-link" href="#place-wat-suthat-thepwararam">Wat Suthat Thepwararam</a> (Figure <a href="#figure-67">67</a>), <a class="place-link" href="#place-wat-yan-nawa">Wat Yan Nawa</a> (Figure <a href="#figure-18">18</a>) and the <a class="place-link" href="#place-ministry-of-defence">Ministry of Defence</a> (Figure <a href="#figure-48">48</a>); Brahmanical state ritual from Indian tradition continues, e.g. the Giant Swing ceremony associated with Wat Suthat',
          'Lanna’s khruba revival: <a class="place-link" href="#place-wat-ban-pang-khruba-si-wichai">Wat Ban Pang</a> (Figure <a href="#figure-74">74</a>), the <a class="place-link" href="#place-khruba-si-wichai-museum">Khruba Si Wichai Museum</a> (Figure <a href="#figure-58">58</a>) and <a class="place-link" href="#place-wat-pa-dara-phirom-phra-aram-luang">Wat Pa Dara Phirom</a> (Figures <a href="#figure-22">22</a>, <a href="#figure-41">41</a> and <a href="#figure-81">81</a>) are documented in the guide',
          "Sangha Act of 1902 brings monks under national administration"
        ]
      },
      {
        n: "Today",
        t: "Modern plural Thailand",
        d: "1932–present",
        p: ["bk", "cm", "dw", "tp", "um", "pd", "pk", "ns", "pt"],
        z: [[101, 15, 150, 210, "#e07b16"], [101.2, 6.6, 55, 35, "#3d8a4f"]],
        c: "A 2021 official count: 92.5% Buddhist, 5.4% Muslim, 1.2% Christian. Theravada of Sri Lankan-derived lineage predominates, alongside Chinese Mahayana, Indian-origin Hindu and Sikh, Christian and Muslim communities.",
        b: [
          'Forest tradition and new Buddhist movements; forest temples such as <a class="place-link" href="#place-wat-pa-dhammasanti">Wat Pa Dhammasanti</a> and <a class="place-link" href="#place-wat-pa-khantitham">Wat Pa Khantitham</a> appear in the guide; the Theravada majority keeps the Sri Lankan (Lankavong) lineage alongside the Mon-influenced Thammayut order',
          'Spirit shrines and local figures such as Phra Ruesi Ta Fai (<a class="place-link" href="#place-wat-phra-that-doi-wisutthaya">Wat Phra That Doi Wisutthaya</a>, Figure <a href="#figure-17">17</a>, from the Indian rishi tradition) and Nang Kwak (<a class="place-link" href="#place-wat-tham-pakpiang">Wat Tham Pakpiang</a>, Figure <a href="#figure-38">38</a>) sit beside Hindu deities of Indian origin, such as Viṣṇu riding Garuḍa (Figures <a href="#figure-39">39</a>–<a href="#figure-40">40</a>), the Ganesha relief at Wat Phra Phutthabat Huai Tom (Figure <a href="#figure-24">24</a>) and Phra Rahu (Figure <a href="#figure-34">34</a>)',
          'Chinese Mahayana (Chan and Pure Land) and Guanyin are documented at <a class="place-link" href="#place-wat-umong-suan-putthatham">Wat Umong Suan Putthatham</a> (Kṣitigarbha, Figures <a href="#figure-10">10</a>–<a href="#figure-11">11</a>) and <a class="place-link" href="#place-wat-phra-that-doi-wisutthaya">Wat Phra That Doi Wisutthaya</a> (Guanyin, Figure <a href="#figure-12">12</a>; Avalokiteśvara from Indian Mahayana Buddhism)',
          "Christian (Western missionary) communities, Sikh (Punjabi) and Hindu (Tamil, Gujarati and North Indian) communities, and Muslim (Sunni, Malay, Indian and Arab heritage) communities are also present"
        ]
      }
    ];
    var S = [
      [
        ["Ban Chiang (UNESCO list)", "https://en.wikipedia.org/wiki/List_of_World_Heritage_Sites_in_Thailand"],
        ["Early history of Thailand", "https://en.wikipedia.org/wiki/Early_history_of_Thailand"],
        ["Amaravati art and Sri Lanka", "https://www.wisdomlib.org/history/essay/amaravati-art-study/d/doc1147548.html"]
      ],
      [
        ["UNESCO: Si Thep", "https://whc.unesco.org/en/list/1662/"],
        ["Phu Phrabat, Thai MFA", "https://mfa.go.th/en/content/phu-phrabat-world-heritage-eng"],
        ["Lavo Kingdom", "https://en.wikipedia.org/wiki/Lavo_Kingdom"],
        ["The Arts of Thailand: Dvaravati sculpture", "https://publish.iupress.indiana.edu/read/the-arts-of-thailand/section/ce498f0b-6287-4f06-b616-8bd42e91d4b9"]
      ],
      [
        ["Avalokiteshvara of Chaiya", "https://en.wikipedia.org/wiki/Avalokiteshvara_of_Chaiya"],
        ["Tambralinga", "https://en.wikipedia.org/wiki/Tambralinga"],
        ["Maritime trade and the arts of Chaiya", "https://so04.tci-thaijo.org/index.php/NAJUA/article/view/107109"],
        ["Srivijaya", "https://en.wikipedia.org/wiki/Srivijaya"]
      ],
      [
        ["Phanom Rung (UNESCO list)", "https://en.wikipedia.org/wiki/List_of_World_Heritage_Sites_in_Thailand"],
        ["Haripunchai", "https://en.wikipedia.org/wiki/Haripunchai"],
        ["Si Thep and Phimai", "https://en.wikipedia.org/wiki/Si_Thep_(ancient_city)"],
        ["Khmer Empire", "https://en.wikipedia.org/wiki/Khmer_Empire"]
      ],
      [
        ["Thai art", "https://en.wikipedia.org/wiki/Thai_art"],
        ["Sukhothai Kingdom", "https://en.wikipedia.org/wiki/Sukhothai_Kingdom"],
        ["Lankavamsa in Siam and Siamvamsa in Sri Lanka", "https://so04.tci-thaijo.org/index.php/JMA/article/view/141202"],
        ["Rough Guides: history", "https://www.roughguides.com/thailand/history/"]
      ],
      [
        ["Lan Na and the 1477 council", "https://en.wikipedia.org/wiki/Lanna"],
        ["Siam Nikaya, 1753", "https://en.wikipedia.org/wiki/Siam_Nikaya"],
        ["Ayutthaya Kingdom", "https://en.wikipedia.org/wiki/Ayutthaya_Kingdom"],
        ["UNESCO: Historic City of Ayutthaya", "https://whc.unesco.org/en/list/576/"],
        ["Indo-Persian influence on late Ayutthaya art", "https://thesiamsociety.org/knowledge-hub/uploads/research/79/663c8b28cf3bc.pdf"],
        ["Islam in Thailand", "https://en.wikipedia.org/wiki/Islam_in_Thailand"]
      ],
      [
        ["Thammayut order", "https://en.wikipedia.org/wiki/Thammayut"],
        ["Dhammayuttika Nikaya", "https://en.wikipedia.org/wiki/Dhammayuttika_Nikaya"],
        ["Sangha law of 1902", "https://countrystudies.us/thailand/54.htm"],
        ["Councils in Thailand", "https://www.wisdomlib.org/history/essay/buddhist-education-in-thailand/d/doc1210913.html"]
      ],
      [
        ["US religious freedom report 2023", "https://www.ecoi.net/en/document/2111971.html"],
        ["Buddhism in Thailand", "https://en.wikipedia.org/wiki/Buddhism_in_Thailand"],
        ["Religion in Thailand", "https://en.wikipedia.org/wiki/Religion_in_Thailand"],
        ["Hinduism in Thailand", "https://en.wikipedia.org/wiki/Hinduism_in_Thailand"],
        ["Islam in Thailand", "https://en.wikipedia.org/wiki/Islam_in_Thailand"]
      ]
    ];
    var K = {
      "#8a7a55": "Spirit and ancestor beliefs",
      "#c77d2e": "Early Indian contact",
      "#d69a00": "Mon Buddhism",
      "#2b7a8c": "Peninsular Mahayana and Hindu",
      "#a63d32": "Khmer Hindu and Mahayana",
      "#e07b16": "Sri Lankan-lineage Theravada",
      "#7b5aa6": "Lan Na Theravada",
      "#3d8a4f": "Islam"
    };
    var L = ["Early", "500s", "600s", "900s", "1238", "1351", "1782", "1932"];

    var map = $(".map svg");
    var cap = $(".cap");
    var play = $('[data-a="play"]');
    var bar = $(".bar");
    var src = $(".src");
    var legend = $(".legend");
    var list = $(".tl");
    var wrapper = widget.closest(".timeline-map");
    var toggle = wrapper ? wrapper.querySelector(".timeline-map-toggle") : null;
    if (!map || !cap || !play || !bar || !src || !legend || !list) return;

    var current = 0;
    var timer = null;

    var timelineX = function (lon) {
      return 30.47 + (lon - 97.344) * 117.87;
    };
    var timelineY = function (lat) {
      return 16.63 + (20.465 - lat) * 121.67;
    };
    var links = function (index) {
      return (
        "<p><small>Sources: " +
        S[index]
          .map(function (entry) {
            return '<a href="' + entry[1] + '" target="_blank" rel="noopener">' + entry[0] + "</a>";
          })
          .join("; ") +
        "</small></p>"
      );
    };
    var draw = function (era) {
      var html = "";
      era.z.forEach(function (zone) {
        html +=
          '<ellipse cx="' +
          timelineX(zone[0]) +
          '" cy="' +
          timelineY(zone[1]) +
          '" rx="' +
          zone[2] * 2.95 +
          '" ry="' +
          zone[3] * 3 +
          '" fill="' +
          zone[4] +
          '" opacity=".34"/>';
      });
      var markerLines = "";
      var markerDots = "";
      var markerLabels = "";
      era.p.forEach(function (key) {
        var place = P[key];
        var cx = timelineX(place[0]);
        var cy = timelineY(place[1]);
        var href =
          LK[key] || "https://www.google.com/maps?q=" + place[1] + "," + place[0];
        var external = href.indexOf("#") !== 0;
        var linkAttrs = external ? ' target="_blank" rel="noopener"' : "";
        var hasOffset = typeof place[4] === "number" && typeof place[5] === "number";
        var tx;
        var ty;
        var anchor;
        if (hasOffset) {
          tx = cx + place[4];
          ty = cy + place[5];
          anchor = place[4] > 8 ? "start" : place[4] < -8 ? "end" : "middle";
          var ex = anchor === "start" ? tx - 8 : anchor === "end" ? tx + 8 : tx;
          markerLines +=
            '<line x1="' +
            cx +
            '" y1="' +
            cy +
            '" x2="' +
            ex +
            '" y2="' +
            (ty - 9) +
            '" stroke="#1d2a35" stroke-width="2.5" opacity=".45"/>';
        } else {
          tx = cx + (place[3] ? -18 : 18);
          ty = cy + 11;
          anchor = place[3] ? "end" : "start";
        }
        markerDots +=
          '<a href="' +
          href +
          '"' +
          linkAttrs +
          ' aria-hidden="true" tabindex="-1"><circle cx="' +
          cx +
          '" cy="' +
          cy +
          '" r="14" fill="none" stroke="rgba(120,10,10,.35)" stroke-width="3"/><circle cx="' +
          cx +
          '" cy="' +
          cy +
          '" r="10.5" fill="#d32f2f" stroke="#fff" stroke-width="4"/></a>';
        markerLabels +=
          '<a class="trw-place-link" href="' +
          href +
          '"' +
          linkAttrs +
          '><text x="' +
          tx +
          '" y="' +
          ty +
          '" text-anchor="' +
          anchor +
          '" font-size="42" fill="#8b1a1a" stroke="#fff" stroke-width="8" paint-order="stroke">' +
          place[2] +
          "</text></a>";
      });
      return html + markerLines + markerDots + markerLabels;
    };

    var show = function (index) {
      current = (index + E.length) % E.length;
      var era = E[current];
      map.innerHTML = draw(era);
      map.setAttribute("aria-label", "Map: " + era.t);
      cap.innerHTML = "<h3>" + (current + 1) + ". " + era.t + " (" + era.d + ")</h3><p>" + era.c + "</p>";
      src.innerHTML = links(current);
      var seen = {};
      var legendHtml = "";
      era.z.forEach(function (zone) {
        var colour = zone[4];
        if (seen[colour]) return;
        seen[colour] = true;
        legendHtml += '<div><i style="background:' + colour + '"></i>' + K[colour] + "</div>";
      });
      legend.innerHTML = legendHtml;
      Array.prototype.forEach.call(bar.children, function (button, j) {
        button.setAttribute("aria-current", j === current ? "true" : "false");
      });
    };

    var run = function (on) {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
      if (on) {
        timer = window.setInterval(function () {
          if (!widget.isConnected) {
            run(false);
            return;
          }
          show(current + 1);
        }, 8000);
      }
      play.textContent = on ? "Pause" : "Play";
    };

    var go = function (index) {
      run(false);
      show(index);
    };

    E.forEach(function (era, j) {
      var button = document.createElement("button");
      button.type = "button";
      button.textContent = L[j];
      button.title = era.t;
      button.setAttribute("aria-label", era.t + ", " + era.d);
      button.addEventListener("click", function () {
        go(j);
      });
      bar.appendChild(button);

      var li = document.createElement("li");
      li.innerHTML =
        "<h3>" +
        era.t +
        "</h3>" +
        era.d +
        "<ul>" +
        era.b
          .map(function (item) {
            return "<li>" + item + "</li>";
          })
          .join("") +
        "</ul>" +
        links(j);
      list.appendChild(li);
    });

    if (toggle) {
      toggle.addEventListener("click", function () {
        var open = wrapper.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", String(open));
        toggle.textContent = open ? "close map" : "open map";
        if (open) {
          run(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
        } else {
          run(false);
        }
      });
    }

    $('[data-a="prev"]').addEventListener("click", function () {
      go(current - 1);
    });
    $('[data-a="next"]').addEventListener("click", function () {
      go(current + 1);
    });
    play.addEventListener("click", function () {
      run(!timer);
    });

    show(0);
    run(false);
  });
}

function placeMapName(place) {
  var heading = place.querySelector(".place-name");
  return heading ? heading.textContent.trim() : place.id;
}

function placeMapOverlaps(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

function placeMapOverlapArea(a, b) {
  var overlapWidth = Math.min(a.right, b.right) - Math.max(a.left, b.left);
  var overlapHeight = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
  return overlapWidth > 0 && overlapHeight > 0 ? overlapWidth * overlapHeight : 0;
}

function placeMapLabelCandidates(marker, width, height) {
  var gap = 10;
  var step = height + 8;
  var candidates = [];
  for (var i = 0; i < 16; i++) {
    var offsets = i === 0 ? [0] : [-i, i];
    for (var j = 0; j < offsets.length; j++) {
      var top = marker.y - height / 2 + offsets[j] * step;
      candidates.push({ left: marker.x + gap, top: top });
      candidates.push({ left: marker.x - gap - width, top: top });
    }
  }
  candidates.push({ left: marker.x - width / 2, top: marker.y + gap });
  candidates.push({ left: marker.x - width / 2, top: marker.y - gap - height });
  for (var k = 1; k <= 8; k++) {
    var dx = k * 16;
    candidates.push({ left: marker.x - width / 2 + dx, top: marker.y + gap });
    candidates.push({ left: marker.x - width / 2 - dx, top: marker.y + gap });
    candidates.push({ left: marker.x - width / 2 + dx, top: marker.y - gap - height });
    candidates.push({ left: marker.x - width / 2 - dx, top: marker.y - gap - height });
  }
  return candidates;
}

function placeMapLabelPosition(marker, width, height, mapWidth, mapHeight, placed, dots) {
  var candidates = placeMapLabelCandidates(marker, width, height);
  for (var i = 0; i < candidates.length; i++) {
    var candidate = candidates[i];
    var rect = {
      left: candidate.left,
      top: candidate.top,
      right: candidate.left + width,
      bottom: candidate.top + height
    };
    if (rect.left < 2 || rect.top < 2 || rect.right > mapWidth - 2 || rect.bottom > mapHeight - 2) {
      continue;
    }
    var collides = false;
    for (var j = 0; j < placed.length; j++) {
      if (placeMapOverlaps(rect, placed[j])) {
        collides = true;
        break;
      }
    }
    if (!collides) {
      for (var k = 0; k < dots.length; k++) {
        if (placeMapOverlaps(rect, dots[k])) {
          collides = true;
          break;
        }
      }
    }
    if (!collides) {
      return candidate;
    }
  }
  var maxLeft = Math.max(2, mapWidth - width - 2);
  var maxTop = Math.max(2, mapHeight - height - 2);
  var best = null;
  var bestScore = Infinity;
  for (var m = 0; m < candidates.length; m++) {
    var fallback = candidates[m];
    var left = Math.max(2, Math.min(maxLeft, fallback.left));
    var top = Math.max(2, Math.min(maxTop, fallback.top));
    var fallbackRect = {
      left: left,
      top: top,
      right: left + width,
      bottom: top + height
    };
    var rawRight = fallback.left + width;
    var rawBottom = fallback.top + height;
    var overflow =
      Math.max(0, 2 - fallback.left) +
      Math.max(0, 2 - fallback.top) +
      Math.max(0, rawRight - (mapWidth - 2)) +
      Math.max(0, rawBottom - (mapHeight - 2));
    var score = overflow * 20 + m * 0.01;
    for (var n = 0; n < placed.length; n++) {
      score += placeMapOverlapArea(fallbackRect, placed[n]) * 3;
    }
    for (var p = 0; p < dots.length; p++) {
      score += placeMapOverlapArea(fallbackRect, dots[p]) * 5;
    }
    if (score < bestScore) {
      bestScore = score;
      best = { left: left, top: top };
    }
  }
  return best || { left: Math.max(2, Math.min(maxLeft, candidates[0].left)), top: Math.max(2, Math.min(maxTop, candidates[0].top)) };
}

function placeMapClosestPoint(x, y, rect) {
  return {
    x: Math.max(rect.left, Math.min(x, rect.right)),
    y: Math.max(rect.top, Math.min(y, rect.bottom))
  };
}

var PLACES_MAP_MAX_SCALE = 10;
var PLACES_MAP_ZOOM_STEP = 1.5;
var PLACES_MAP_IMAGE_ASPECT = 1051.164 / 1849.133;
var PLACE_MAP_ASPECT = 4 / 3;
var PLACE_MAP_CROP_WIDTH = 0.5708;
var PLACE_MAP_CROP_HEIGHT = PLACE_MAP_CROP_WIDTH * PLACES_MAP_IMAGE_ASPECT / PLACE_MAP_ASPECT;

function measurePlacesMapMarkers(state) {
  if (!state || !state.markers) return;
  var rootSize = parseFloat(window.getComputedStyle(document.documentElement).fontSize) || 16;
  state.dotHalf = 0.55 * rootSize / 2 + 2;
  state.markers.forEach(function (marker) {
    if (marker.label.style.display === "none") return;
    marker.labelWidth = marker.label.offsetWidth;
    marker.labelHeight = marker.label.offsetHeight;
  });
}

function ensurePlacesMapMarkers(map, state) {
  if (state.markers) return true;
  var overlay = map.querySelector(".places-map-overlay");
  if (!overlay) return false;
  var places = Array.prototype.slice.call(document.querySelectorAll(".place[data-lat][data-lon]"));
  if (!places.length) return false;
  var north = parseFloat(map.dataset.mapNorth);
  var south = parseFloat(map.dataset.mapSouth);
  var west = parseFloat(map.dataset.mapWest);
  var east = parseFloat(map.dataset.mapEast);
  if (!isFinite(north) || !isFinite(south) || !isFinite(west) || !isFinite(east)) return false;
  overlay.textContent = "";
  var svgNS = "http://www.w3.org/2000/svg";
  var lines = document.createElementNS(svgNS, "svg");
  lines.setAttribute("class", "places-map-lines");
  lines.setAttribute("aria-hidden", "true");
  lines.setAttribute("focusable", "false");
  overlay.appendChild(lines);
  state.lines = lines;
  state.bounds = { north: north, south: south, west: west, east: east };
  state.markers = places.map(function (place) {
    var lat = parseFloat(place.dataset.lat);
    var lon = parseFloat(place.dataset.lon);
    if (!isFinite(lat) || !isFinite(lon)) return null;
    var name = placeMapName(place);
    var dot = document.createElement("a");
    dot.className = "places-map-dot";
    dot.setAttribute("href", "#" + place.id);
    dot.setAttribute("tabindex", "-1");
    dot.setAttribute("aria-hidden", "true");
    dot.title = name;
    dot.style.display = "none";
    overlay.appendChild(dot);
    var label = document.createElement("a");
    label.className = "places-map-label";
    label.setAttribute("href", "#" + place.id);
    label.title = name;
    var labelText = document.createElement("span");
    labelText.className = "places-map-label-text";
    labelText.textContent = name;
    label.appendChild(labelText);
    label.style.left = "0px";
    label.style.top = "0px";
    label.style.visibility = "hidden";
    overlay.appendChild(label);
    var line = document.createElementNS(svgNS, "line");
    line.setAttribute("class", "places-map-leader");
    line.style.display = "none";
    lines.appendChild(line);
    return {
      place: place,
      name: name,
      lat: lat,
      lon: lon,
      dot: dot,
      label: label,
      line: line,
      labelWidth: 0,
      labelHeight: 0
    };
  }).filter(function (marker) {
    return marker;
  });
  measurePlacesMapMarkers(state);
  return state.markers.length > 0;
}

function clampPlacesMapState(state, width, height) {
  if (!isFinite(state.scale)) state.scale = 1;
  state.scale = Math.max(1, Math.min(PLACES_MAP_MAX_SCALE, state.scale));
  if (!isFinite(state.tx)) state.tx = 0;
  if (!isFinite(state.ty)) state.ty = 0;
  var minX = Math.min(0, width - width * state.scale);
  var minY = Math.min(0, height - height * state.scale);
  state.tx = Math.max(minX, Math.min(0, state.tx));
  state.ty = Math.max(minY, Math.min(0, state.ty));
}

function renderPlacesMap(map) {
  var state = map._placesMapState;
  var image = map.querySelector(".places-map-image");
  if (!state || !image || !image.complete || !image.naturalWidth) return;
  var width = map.clientWidth;
  var height = map.clientHeight;
  if (!width || !height) return;
  if (!ensurePlacesMapMarkers(map, state)) return;
  if (state.markers.some(function (marker) { return !marker.labelWidth || !marker.labelHeight; })) {
    measurePlacesMapMarkers(state);
  }
  clampPlacesMapState(state, width, height);
  map.classList.toggle("is-zoomed", state.scale > 1.0001);
  image.style.transform =
    "translate(" + state.tx.toFixed(2) + "px, " + state.ty.toFixed(2) + "px) scale(" + state.scale.toFixed(4) + ")";
  state.lines.setAttribute("viewBox", "0 0 " + width + " " + height);
  var controlRect = null;
  var controls = map.querySelector(".places-map-controls");
  if (controls) {
    var mapRect = map.getBoundingClientRect();
    var controlsBox = controls.getBoundingClientRect();
    if (controlsBox.width && controlsBox.height) {
      controlRect = {
        left: controlsBox.left - mapRect.left - map.clientLeft - 4,
        top: controlsBox.top - mapRect.top - map.clientTop - 4,
        right: controlsBox.right - mapRect.left - map.clientLeft + 4,
        bottom: controlsBox.bottom - mapRect.top - map.clientTop + 4
      };
    }
  }
  var bounds = state.bounds;
  var visible = [];
  state.markers.forEach(function (marker) {
    var baseX = (marker.lon - bounds.west) / (bounds.east - bounds.west) * width;
    var baseY = (bounds.north - marker.lat) / (bounds.north - bounds.south) * height;
    var x = state.tx + baseX * state.scale;
    var y = state.ty + baseY * state.scale;
    marker.x = x;
    marker.y = y;
    if (x < -8 || x > width + 8 || y < -8 || y > height + 8) {
      marker.dot.style.display = "none";
      marker.label.style.display = "none";
      marker.label.style.visibility = "";
      marker.line.style.display = "none";
      return;
    }
    marker.dot.style.display = "";
    marker.dot.style.left = x.toFixed(2) + "px";
    marker.dot.style.top = y.toFixed(2) + "px";
    if (!state.showLabels) {
      marker.label.style.display = "none";
      marker.label.style.visibility = "";
      marker.line.style.display = "none";
      return;
    }
    marker.label.style.display = "";
    visible.push(marker);
  });
  visible.sort(function (a, b) {
    return a.y - b.y || a.x - b.x;
  });
  var dotHalf = state.dotHalf || 6.5;
  var dotRects = visible.map(function (marker) {
    return {
      left: marker.x - dotHalf,
      top: marker.y - dotHalf,
      right: marker.x + dotHalf,
      bottom: marker.y + dotHalf
    };
  });
  var placedRects = controlRect ? [controlRect] : [];
  visible.forEach(function (marker) {
    var position = placeMapLabelPosition(
      marker,
      marker.labelWidth,
      marker.labelHeight,
      width,
      height,
      placedRects,
      dotRects
    );
    var rect = {
      left: position.left,
      top: position.top,
      right: position.left + marker.labelWidth,
      bottom: position.top + marker.labelHeight
    };
    marker.label.style.left = position.left.toFixed(2) + "px";
    marker.label.style.top = position.top.toFixed(2) + "px";
    marker.label.style.visibility = "";
    placedRects.push(rect);
    var endpoint = placeMapClosestPoint(marker.x, marker.y, rect);
    if (Math.abs(endpoint.x - marker.x) + Math.abs(endpoint.y - marker.y) > 2) {
      marker.line.style.display = "";
      marker.line.setAttribute("x1", marker.x.toFixed(2));
      marker.line.setAttribute("y1", marker.y.toFixed(2));
      marker.line.setAttribute("x2", endpoint.x.toFixed(2));
      marker.line.setAttribute("y2", endpoint.y.toFixed(2));
    } else {
      marker.line.style.display = "none";
    }
  });
}

function schedulePlacesMapRender(map) {
  if (map._placesMapRenderFrame) return;
  var raf = window.requestAnimationFrame || function (callback) {
    return window.setTimeout(callback, 16);
  };
  map._placesMapRenderFrame = raf(function () {
    map._placesMapRenderFrame = 0;
    renderPlacesMap(map);
  });
}

function zoomPlacesMap(map, focalX, focalY, nextScale) {
  var state = map._placesMapState;
  if (!state) return;
  var width = map.clientWidth;
  var height = map.clientHeight;
  if (!width || !height) return;
  nextScale = Math.max(1, Math.min(PLACES_MAP_MAX_SCALE, nextScale));
  if (Math.abs(nextScale - state.scale) < 0.0005) return;
  var baseX = (focalX - state.tx) / state.scale;
  var baseY = (focalY - state.ty) / state.scale;
  state.scale = nextScale;
  state.tx = focalX - baseX * nextScale;
  state.ty = focalY - baseY * nextScale;
  clampPlacesMapState(state, width, height);
  schedulePlacesMapRender(map);
}

function beginPlacesMapGesture(map) {
  var state = map._placesMapState;
  if (!state) return;
  var pointers = [];
  state.pointers.forEach(function (pointer) {
    pointers.push(pointer);
  });
  if (pointers.length === 1) {
    state.gesture = {
      mode: "pan",
      id: pointers[0].id,
      startX: pointers[0].x,
      startY: pointers[0].y,
      startTx: state.tx,
      startTy: state.ty
    };
  } else if (pointers.length >= 2) {
    var a = pointers[0];
    var b = pointers[1];
    var rect = map.getBoundingClientRect();
    var midX = (a.x + b.x) / 2 - rect.left;
    var midY = (a.y + b.y) / 2 - rect.top;
    var distance = Math.hypot(a.x - b.x, a.y - b.y);
    state.gesture = {
      mode: "pinch",
      startDistance: Math.max(distance, 1),
      startScale: state.scale,
      baseX: (midX - state.tx) / state.scale,
      baseY: (midY - state.ty) / state.scale
    };
  } else {
    state.gesture = null;
  }
}

function placesMapPointerDown(map, event) {
  var state = map._placesMapState;
  if (!state) return;
  if (event.pointerType === "touch") return;
  if (event.pointerType === "mouse" && event.button !== 0) return;
  if (event.target.closest && event.target.closest(".places-map-controls, .places-map-label, .places-map-dot")) {
    return;
  }
  if (state.scale <= 1.0001) return;
  state.pointers.set(event.pointerId, {
    id: event.pointerId,
    x: event.clientX,
    y: event.clientY
  });
  map.classList.add("is-panning");
  if (map.setPointerCapture) {
    try {
      map.setPointerCapture(event.pointerId);
    } catch (error) {}
  }
  beginPlacesMapGesture(map);
}

function placesMapPointerMove(map, event) {
  var state = map._placesMapState;
  if (!state || event.pointerType === "touch" || !state.pointers.has(event.pointerId)) return;
  state.pointers.set(event.pointerId, {
    id: event.pointerId,
    x: event.clientX,
    y: event.clientY
  });
  var gesture = state.gesture;
  if (!gesture) return;
  if (gesture.mode === "pan") {
    if (event.pointerId !== gesture.id) return;
    var pointer = state.pointers.get(event.pointerId);
    state.tx = gesture.startTx + pointer.x - gesture.startX;
    state.ty = gesture.startTy + pointer.y - gesture.startY;
    clampPlacesMapState(state, map.clientWidth, map.clientHeight);
    schedulePlacesMapRender(map);
  } else if (gesture.mode === "pinch") {
    var pointers = [];
    state.pointers.forEach(function (activePointer) {
      pointers.push(activePointer);
    });
    if (pointers.length < 2) return;
    var a = pointers[0];
    var b = pointers[1];
    var rect = map.getBoundingClientRect();
    var midX = (a.x + b.x) / 2 - rect.left;
    var midY = (a.y + b.y) / 2 - rect.top;
    var distance = Math.hypot(a.x - b.x, a.y - b.y);
    var nextScale = gesture.startScale * distance / gesture.startDistance;
    nextScale = Math.max(1, Math.min(PLACES_MAP_MAX_SCALE, nextScale));
    state.scale = nextScale;
    state.tx = midX - gesture.baseX * nextScale;
    state.ty = midY - gesture.baseY * nextScale;
    clampPlacesMapState(state, map.clientWidth, map.clientHeight);
    schedulePlacesMapRender(map);
  }
}

function placesMapPointerEnd(map, event) {
  var state = map._placesMapState;
  if (!state || !state.pointers.has(event.pointerId)) return;
  state.pointers.delete(event.pointerId);
  if (map.hasPointerCapture && map.hasPointerCapture(event.pointerId)) {
    try {
      map.releasePointerCapture(event.pointerId);
    } catch (error) {}
  }
  if (!state.pointers.size) {
    state.gesture = null;
    map.classList.remove("is-panning");
  } else {
    beginPlacesMapGesture(map);
  }
}

function findPlacesMapTouch(touches, id) {
  for (var i = 0; i < touches.length; i++) {
    if (touches[i].identifier === id) return touches[i];
  }
  return null;
}

function beginPlacesMapTouchGesture(map, touches) {
  var state = map._placesMapState;
  if (!state) return;
  if (touches.length >= 2) {
    var a = touches[0];
    var b = touches[1];
    var rect = map.getBoundingClientRect();
    var midX = (a.clientX + b.clientX) / 2 - rect.left;
    var midY = (a.clientY + b.clientY) / 2 - rect.top;
    var distance = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    state.gesture = {
      mode: "touch-pinch",
      ids: [a.identifier, b.identifier],
      startDistance: Math.max(distance, 1),
      startScale: state.scale,
      baseX: (midX - state.tx) / state.scale,
      baseY: (midY - state.ty) / state.scale
    };
    return;
  }
  if (touches.length === 1 && state.scale > 1.0001) {
    var touch = touches[0];
    state.gesture = {
      mode: "touch-pan",
      id: touch.identifier,
      startX: touch.clientX,
      startY: touch.clientY,
      startTx: state.tx,
      startTy: state.ty
    };
    return;
  }
  state.gesture = null;
  map.classList.remove("is-panning");
}

function placesMapTouchStart(map, event) {
  var state = map._placesMapState;
  if (!state) return;
  if (event.touches.length >= 2) {
    event.preventDefault();
    map.classList.add("is-panning");
    beginPlacesMapTouchGesture(map, event.touches);
    return;
  }
  if (event.target.closest && event.target.closest(".places-map-controls, .places-map-label, .places-map-dot")) {
    return;
  }
  if (event.touches.length === 1 && state.scale > 1.0001) {
    event.preventDefault();
    map.classList.add("is-panning");
    beginPlacesMapTouchGesture(map, event.touches);
  }
}

function placesMapTouchMove(map, event) {
  var state = map._placesMapState;
  if (!state || !state.gesture) return;
  var gesture = state.gesture;
  if (gesture.mode === "touch-pinch") {
    if (event.touches.length < 2) return;
    var a = findPlacesMapTouch(event.touches, gesture.ids[0]);
    var b = findPlacesMapTouch(event.touches, gesture.ids[1]);
    if (!a || !b) {
      beginPlacesMapTouchGesture(map, event.touches);
      return;
    }
    event.preventDefault();
    var rect = map.getBoundingClientRect();
    var midX = (a.clientX + b.clientX) / 2 - rect.left;
    var midY = (a.clientY + b.clientY) / 2 - rect.top;
    var distance = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    var nextScale = gesture.startScale * distance / gesture.startDistance;
    nextScale = Math.max(1, Math.min(PLACES_MAP_MAX_SCALE, nextScale));
    state.scale = nextScale;
    state.tx = midX - gesture.baseX * nextScale;
    state.ty = midY - gesture.baseY * nextScale;
    clampPlacesMapState(state, map.clientWidth, map.clientHeight);
    schedulePlacesMapRender(map);
  } else if (gesture.mode === "touch-pan") {
    if (state.scale <= 1.0001) {
      state.gesture = null;
      map.classList.remove("is-panning");
      return;
    }
    var touch = findPlacesMapTouch(event.touches, gesture.id);
    if (!touch) return;
    event.preventDefault();
    state.tx = gesture.startTx + touch.clientX - gesture.startX;
    state.ty = gesture.startTy + touch.clientY - gesture.startY;
    clampPlacesMapState(state, map.clientWidth, map.clientHeight);
    schedulePlacesMapRender(map);
  }
}

function placesMapTouchEnd(map, event) {
  var state = map._placesMapState;
  if (!state) return;
  if (event.touches.length === 0) {
    state.gesture = null;
    map.classList.remove("is-panning");
    return;
  }
  beginPlacesMapTouchGesture(map, event.touches);
}

function placesMapWheel(map, event) {
  var state = map._placesMapState;
  if (!state) return;
  var delta = event.deltaY;
  if (event.deltaMode === 1) {
    delta *= 16;
  } else if (event.deltaMode === 2) {
    delta *= map.clientHeight;
  }
  var factor = Math.exp(-delta * 0.0015);
  var nextScale = state.scale * factor;
  nextScale = Math.max(1, Math.min(PLACES_MAP_MAX_SCALE, nextScale));
  var modifier = event.ctrlKey || event.metaKey;
  if (Math.abs(nextScale - state.scale) < 0.0005) {
    if (modifier) event.preventDefault();
    return;
  }
  if (state.scale <= 1.0001 && nextScale > state.scale && !modifier) return;
  event.preventDefault();
  var rect = map.getBoundingClientRect();
  zoomPlacesMap(map, event.clientX - rect.left, event.clientY - rect.top, nextScale);
}

function setupPlacesMap(root) {
  (root || document).querySelectorAll(".places-map").forEach(function (map) {
    var image = map.querySelector(".places-map-image");
    if (!image) return;
    if (!map._placesMapState) {
      map._placesMapState = {
        scale: 1,
        tx: 0,
        ty: 0,
        showLabels: true,
        pointers: new Map(),
        gesture: null,
        markers: null,
        lines: null,
        bounds: null
      };
    }
    var state = map._placesMapState;
    if (!map.dataset.mapBound) {
      map.dataset.mapBound = "true";
      image.addEventListener("load", function () {
        renderPlacesMap(map);
      });
      map.addEventListener("dragstart", function (event) {
        event.preventDefault();
      });
      map.addEventListener("pointerdown", function (event) {
        placesMapPointerDown(map, event);
      });
      map.addEventListener("pointermove", function (event) {
        placesMapPointerMove(map, event);
      });
      map.addEventListener("pointerup", function (event) {
        placesMapPointerEnd(map, event);
      });
      map.addEventListener("pointercancel", function (event) {
        placesMapPointerEnd(map, event);
      });
      map.addEventListener("touchstart", function (event) {
        placesMapTouchStart(map, event);
      }, { passive: false });
      map.addEventListener("touchmove", function (event) {
        placesMapTouchMove(map, event);
      }, { passive: false });
      map.addEventListener("touchend", function (event) {
        placesMapTouchEnd(map, event);
      });
      map.addEventListener("touchcancel", function (event) {
        placesMapTouchEnd(map, event);
      });
      map.addEventListener("wheel", function (event) {
        placesMapWheel(map, event);
      }, { passive: false });
      map.querySelectorAll(".places-map-control").forEach(function (button) {
        button.addEventListener("click", function (event) {
          event.preventDefault();
          event.stopPropagation();
          var width = map.clientWidth;
          var height = map.clientHeight;
          if (!width || !height) return;
          var action = button.dataset.mapAction;
          if (action === "zoom-in") {
            zoomPlacesMap(map, width / 2, height / 2, state.scale * PLACES_MAP_ZOOM_STEP);
          } else if (action === "zoom-out") {
            zoomPlacesMap(map, width / 2, height / 2, state.scale / PLACES_MAP_ZOOM_STEP);
          } else if (action === "labels") {
            state.showLabels = !state.showLabels;
            button.setAttribute("aria-pressed", String(state.showLabels));
            var labelText = state.showLabels ? "Hide place labels" : "Show place labels";
            button.setAttribute("aria-label", labelText);
            button.title = labelText;
            if (state.showLabels && state.markers) {
              state.markers.forEach(function (marker) {
                marker.label.style.display = "";
              });
              measurePlacesMapMarkers(state);
            }
            renderPlacesMap(map);
          } else if (action === "reset") {
            state.scale = 1;
            state.tx = 0;
            state.ty = 0;
            renderPlacesMap(map);
          }
        });
      });
    }
    if (image.complete && image.naturalWidth) {
      renderPlacesMap(map);
    }
  });
}

function placeFigureName(figure) {
  if (figure.dataset.name) return figure.dataset.name;
  var image = figure.querySelector("img");
  var source = image ? image.getAttribute("src") || "" : "";
  var file = source.split("/").pop().replace(/\.[^.]+$/, "").replace(/-960px$/, "");
  var thing = file.split(/-at-/)[0];
  if (!thing) return figure.id.replace(/^figure-/, "");
  return thing.split("-").map(function (part) {
    return part.charAt(0).toUpperCase() + part.slice(1);
  }).join(" ");
}

function setupPlaceFigures(root) {
  var scope = root || document;
  var figures = Array.prototype.slice.call(scope.querySelectorAll(".figure[data-place]"));
  if (!figures.length) return;
  var byPlace = {};
  figures.forEach(function (figure) {
    if (!figure.id) return;
    figure.dataset.place.split(/\s+/).forEach(function (slug) {
      if (!slug) return;
      if (!byPlace[slug]) byPlace[slug] = [];
      byPlace[slug].push(figure);
    });
  });
  scope.querySelectorAll(".place").forEach(function (place) {
    var existing = place.querySelector(".place-figures");
    if (existing) existing.remove();
    var slug = place.id.replace(/^place-/, "");
    var matches = byPlace[slug];
    if (!matches || !matches.length) return;
    var list = document.createElement("p");
    list.className = "place-figures";
    var label = document.createElement("span");
    label.className = "place-figures-label";
    label.textContent = "Figures:";
    list.appendChild(label);
    matches.forEach(function (figure) {
      var number = figure.id.replace(/^figure-/, "");
      var name = placeFigureName(figure);
      var link = document.createElement("a");
      link.href = "#" + figure.id;
      link.setAttribute("aria-label", "Figure " + number + ": " + name);
      var numberSpan = document.createElement("span");
      numberSpan.className = "place-figure-number";
      numberSpan.textContent = number + ".";
      link.appendChild(numberSpan);
      link.appendChild(document.createTextNode(" " + name));
      list.appendChild(link);
    });
    place.appendChild(list);
  });
}

function setupPlaceMaps(root) {
  var scope = root || document;
  var mapSource = scope.querySelector(".places-map");
  var sourceImage = mapSource ? mapSource.querySelector(".places-map-image") : null;
  if (!mapSource || !sourceImage) return;
  var north = parseFloat(mapSource.dataset.mapNorth);
  var south = parseFloat(mapSource.dataset.mapSouth);
  var west = parseFloat(mapSource.dataset.mapWest);
  var east = parseFloat(mapSource.dataset.mapEast);
  if (!isFinite(north) || !isFinite(south) || !isFinite(west) || !isFinite(east)) return;
  var src = sourceImage.getAttribute("src");
  if (!src) return;
  scope.querySelectorAll(".place[data-lat][data-lon]").forEach(function (place) {
    if (place.querySelector(".place-map")) return;
    var lat = parseFloat(place.dataset.lat);
    var lon = parseFloat(place.dataset.lon);
    if (!isFinite(lat) || !isFinite(lon)) return;
    var x = (lon - west) / (east - west);
    var y = (north - lat) / (north - south);
    if (x < 0 || x > 1 || y < 0 || y > 1) return;
    var cropX = Math.max(0, Math.min(1 - PLACE_MAP_CROP_WIDTH, x - PLACE_MAP_CROP_WIDTH / 2));
    var cropY = Math.max(0, Math.min(1 - PLACE_MAP_CROP_HEIGHT, y - PLACE_MAP_CROP_HEIGHT / 2));
    var thumb = document.createElement("div");
    thumb.className = "place-map";
    thumb.setAttribute("role", "img");
    thumb.setAttribute("aria-label", "Location of " + placeMapName(place));
    var image = document.createElement("img");
    image.className = "place-map-image";
    image.loading = "lazy";
    image.decoding = "async";
    image.src = src;
    image.alt = "";
    image.setAttribute("aria-hidden", "true");
    image.draggable = false;
    image.style.width = (100 / PLACE_MAP_CROP_WIDTH).toFixed(2) + "%";
    image.style.transform =
      "translate(" + (-cropX * 100).toFixed(2) + "%, " + (-cropY * 100).toFixed(2) + "%)";
    var dot = document.createElement("span");
    dot.className = "place-map-dot";
    dot.style.left = ((x - cropX) / PLACE_MAP_CROP_WIDTH * 100).toFixed(2) + "%";
    dot.style.top = ((y - cropY) / PLACE_MAP_CROP_HEIGHT * 100).toFixed(2) + "%";
    thumb.appendChild(image);
    thumb.appendChild(dot);
    place.classList.add("has-map");
    place.insertBefore(thumb, place.firstChild);
  });
}

function setupMediaPlaceholders(root) {
  (root || document).querySelectorAll(".figure-body img, .gallery-item img").forEach(function (img) {
    if (img.dataset.placeholderBound) return;
    var width = parseInt(img.getAttribute("width"), 10);
    var height = parseInt(img.getAttribute("height"), 10);
    if (!width || !height) return;
    img.dataset.placeholderBound = "true";
    img.style.setProperty("--media-width", String(width));
    img.style.setProperty("--media-height", String(height));
    img.style.setProperty("--media-ratio", (width / height).toFixed(6));
    img.style.aspectRatio = width + " / " + height;
    function markReady() {
      img.classList.remove("is-loading");
    }
    if (img.complete) {
      markReady();
      return;
    }
    img.classList.add("is-loading");
    img.addEventListener("load", markReady, { once: true });
    img.addEventListener("error", markReady, { once: true });
  });
}

function setupNotes(root) {
  (root || document).querySelectorAll(".note-toggle").forEach(function (button) {
    if (button.dataset.bound) return;
    button.dataset.bound = "true";
    button.addEventListener("click", function () {
      var note = button.closest(".note");
      if (!note) return;
      var open = note.classList.toggle("is-open");
      button.setAttribute("aria-expanded", String(open));
      button.textContent = open ? "less..." : "more...";
    });
  });
}

if (typeof document$ !== "undefined") {
  document$.subscribe(function () {
    setupNotes(document);
    setupMediaPlaceholders(document);
    setupGallery(document);
    setupTimelineMap(document);
    setupPlaceFigures(document);
    setupPlaceMaps(document);
    setupPlacesMap(document);
  });
} else {
  document.addEventListener("DOMContentLoaded", function () {
    setupNotes(document);
    setupMediaPlaceholders(document);
    setupGallery(document);
    setupTimelineMap(document);
    setupPlaceFigures(document);
    setupPlaceMaps(document);
    setupPlacesMap(document);
  });
  setupNotes(document);
  setupMediaPlaceholders(document);
  setupGallery(document);
  setupTimelineMap(document);
  setupPlaceFigures(document);
  setupPlaceMaps(document);
  setupPlacesMap(document);
}

var galleryResizeTimer;
window.addEventListener("resize", function () {
  window.clearTimeout(galleryResizeTimer);
  galleryResizeTimer = window.setTimeout(function () {
    document.querySelectorAll(".gallery-grid").forEach(function (grid) {
      layoutGalleryGrid(grid);
    });
    document.querySelectorAll(".places-map").forEach(function (map) {
      var state = map._placesMapState;
      if (state && state.markers) measurePlacesMapMarkers(state);
      renderPlacesMap(map);
    });
  }, 100);
});

if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
  document.fonts.ready.then(function () {
    document.querySelectorAll(".places-map").forEach(function (map) {
      var state = map._placesMapState;
      if (!state || !state.markers) return;
      measurePlacesMapMarkers(state);
      renderPlacesMap(map);
    });
  });
}
