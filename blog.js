/* ============ blog.js : blog page only ============ */
/* ===== SETTINGS YOU CAN CHANGE ===== */
/* DIARY SIZE: 1 = the whole diary fits your screen (biggest size with nothing cut off).
   Bigger number = bigger diary like the video (1.2 = 20% bigger); then the page can be scrolled up/down a little. */
const BLOG_SIZE=1;
/* SPINE: style = "laced" (like the reference) | "rings" | "stitch" | "ribbon" | "plain" | "image"
   bar = colour of the black strip, pad = colour of the pads, lace = colour of the laces/outline,
   count = how many pads, padImage = your own picture (used when style is "image"), e.g. "images/spine-pad.png" */
const SPINE={style:"laced",bar:"#000",pad:"#555",lace:"#fff",count:15,padImage:"images/spine-pad.png"};

/* 1) ONE scaling system: the whole 1620 x 1110 diary is scaled to fit any screen (only the diary text scrolls) */
const stage=document.getElementById("stage");
function fitStage(){const s=BLOG_SIZE*Math.min(innerWidth/1620,(innerHeight-44)/1110);
 stage.style.transform="scale("+s+")";stage.style.left=Math.max(0,(innerWidth-1620*s)/2)+"px";
 document.body.style.overflowY=(1110*s+44>innerHeight+1)?"auto":"hidden"}
fitStage();addEventListener("resize",fitStage);
/* 2) spine */
const spine=document.getElementById("spine");
spine.dataset.style=SPINE.style;
spine.style.setProperty("--sp-bar",SPINE.bar);spine.style.setProperty("--sp-pad",SPINE.pad);spine.style.setProperty("--sp-lace",SPINE.lace);
spine.style.setProperty("--sp-img","url("+SPINE.padImage+")");
for(let i=0;i<SPINE.count;i++)spine.appendChild(document.createElement("i"));
/* 3) year tabs: built from the data-year of your entries; clicking jumps to that year's first entry */
const box=document.getElementById("entries"), tabs=document.getElementById("tabs");
[...new Set([...box.querySelectorAll("article")].map(a=>a.dataset.year))].sort().reverse().forEach(y=>{
 const b=document.createElement("button");b.textContent=y;
 b.onclick=()=>{box.scrollTop=box.querySelector('[data-year="'+y+'"]').offsetTop-box.offsetTop;
  tabs.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b))};tabs.appendChild(b)});
tabs.firstChild.classList.add("on");


/* 4) LIVE LAST.FM HISTORY */

const LASTFM_USER = "brobyyee9";
const FEED_URL = "https://lfm.xiffy.nl/" + LASTFM_USER;
const PROXY_URL = "https://proxy.cors.dev/" + FEED_URL;

const ul = document.getElementById("tracks");
const card = document.getElementById("lastfm");

card.href = "https://www.last.fm/user/" + LASTFM_USER;

function safeText(value) {
  return String(value).replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[c]);
}

async function loadLastFM() {
  try {
    const response = await fetch(PROXY_URL);

    if (!response.ok) {
      throw new Error("Feed request failed: " + response.status);
    }

    const xmlText = await response.text();
    const xml = new DOMParser().parseFromString(
      xmlText, "application/xml"
    );

    if (xml.querySelector("parsererror")) {
      throw new Error("Invalid XML feed");
    }

    const items = [...xml.querySelectorAll("item")];

    if (!items.length) {
      throw new Error("No tracks found");
    }

    ul.innerHTML = items.slice(0, 5).map(item => {
      const title =
        item.querySelector("title")?.textContent.trim() ||
        "Unknown track";

      const date =
        item.getElementsByTagName("pubDate")[0]?.textContent ||
        "";

      let song = title;
      let artist = "";

      if (title.includes(" - ")) {
        const parts = title.split(" - ");
        artist = parts.shift();
        song = parts.join(" - ");
      } else if (title.includes(" by ")) {
        const parts = title.split(" by ");
        song = parts.shift();
        artist = parts.join(" by ");
      }

      const time = date
        ? new Date(date).toLocaleString()
        : "";

      return `
        <li>
          <div>
            <b>${safeText(song)}</b>
            <i>${safeText(artist)}</i>
          </div>
          <em>${safeText(time)}</em>
        </li>
      `;
    }).join("");

  } catch (error) {
    console.error("Last.fm history error:", error);
    ul.innerHTML = "<li>Listening history unavailable.</li>";
  }
}

loadLastFM();
setInterval(loadLastFM, 60000);
