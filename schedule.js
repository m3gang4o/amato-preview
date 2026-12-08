// Dates and hours are posted in Cary's local time, including during daylight saving time.
const scheduleUrl = document.currentScript?.dataset.scheduleUrl || "/api/schedule";
const caryClock = new Intl.DateTimeFormat("en-US", {
  timeZone:"America/New_York", year:"numeric", month:"2-digit", day:"2-digit",
  hour:"2-digit", minute:"2-digit", hourCycle:"h23"
});
const weekDate = new Intl.DateTimeFormat("en-US", {month:"short",day:"numeric",year:"numeric",timeZone:"UTC"});
const weekday = new Intl.DateTimeFormat("en-US", {weekday:"long",timeZone:"UTC"});
const month = new Intl.DateTimeFormat("en-US", {month:"short",timeZone:"UTC"});
function nowAtCafe() {
  const p = Object.fromEntries(caryClock.formatToParts(new Date()).map(part => [part.type,part.value]));
  return {date:p.year + "-" + p.month + "-" + p.day, time:p.hour + ":" + p.minute};
}
function utcDay(date) { return new Date(date + "T12:00:00Z"); }
function weekBegin(date) {
  const day = utcDay(date);
  day.setUTCDate(day.getUTCDate() - ((day.getUTCDay() + 6) % 7));
  return day.toISOString().slice(0,10);
}
function rangeLabel(monday) {
  const start = utcDay(monday), end = utcDay(monday);
  end.setUTCDate(end.getUTCDate() + 6);
  return weekDate.formatRange(start,end);
}
function clockLabel(time) {
  const [hours,minutes] = time.split(":").map(Number);
  return (hours % 12 || 12) + ":" + String(minutes).padStart(2,"0") + (hours < 12 ? " AM" : " PM");
}
function hoursLabel(event) {
  return clockLabel(event.start) + " – " + clockLabel(event.end);
}
function node(tag, text, cssClass) {
  const element = document.createElement(tag);
  element.textContent = text;
  if (cssClass) element.className = cssClass;
  return element;
}
function stopRow(event, status) {
  const item = node("li","","schedule-stop");
  const day = utcDay(event.date);
  const date = node("time","","stop-day");
  date.dateTime = event.date;
  const dayLabel = node("span","","stop-day-label");
  dayLabel.append(node("span",month.format(day)),node("span",weekday.format(day)));
  date.append(node("strong",String(day.getUTCDate())),dayLabel);
  const info = node("div","","stop-info");
  const place = node("div","","stop-place");
  const address = node("a",event.address,"stop-address");
  address.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(event.address);
  address.target = "_blank"; address.rel = "noopener";
  place.append(node("span",event.location,"stop-location"),address);
  const hours = node("span",hoursLabel(event),"stop-hours");
  if (status) {
    item.classList.add("next-stop");
    item.id = "next-popup";
    item.tabIndex = -1;
    const timeBlock = node("div","","stop-time");
    timeBlock.append(node("span",status,"stop-status"),hours);
    info.append(timeBlock,place);
  } else {
    info.append(hours,place);
  }
  item.append(date,info);
  return item;
}

const weekSelector = document.getElementById("week-picker");
const weekHolder = document.getElementById("weekly-events");
const venuePanel = document.querySelector(".home-base");
const venueName = venuePanel.querySelector("strong");
const venueAddress = venuePanel.querySelector("address");
const usualSpot = {location:venueName.textContent, address:venueAddress.textContent};
let publicEvents = null;
let browsedWeek = "";
let previousRender = "";
let inFlight = false;

function renderWeek() {
  if (!publicEvents) return;
  const now = nowAtCafe();
  const currentWeek = weekBegin(now.date);
  const next = publicEvents.find(event => event.date > now.date || (event.date === now.date && event.end > now.time));
  const happeningNow = next && next.date === now.date && next.start <= now.time;
  const weeks = [...new Set([currentWeek,...publicEvents.filter(event => event.date >= currentWeek).map(event => weekBegin(event.date))])].sort();
  if (!weeks.includes(browsedWeek)) browsedWeek = "";
  const selectedWeek = browsedWeek || (next ? weekBegin(next.date) : currentWeek);
  // Preserve the user's selection and focus while checking for schedule updates.
  const signature = JSON.stringify([selectedWeek,weeks,publicEvents,next,happeningNow]);
  if (signature === previousRender) return;
  previousRender = signature;
  const status = happeningNow ? "Happening now" : "Next pop-up";
  weekSelector.replaceChildren(...weeks.map(date => {
    const option = node("option",rangeLabel(date)); option.value = date; return option;
  }));
  weekSelector.value = selectedWeek;
  document.getElementById("week-picker-wrap").hidden = weeks.length < 2;
  document.getElementById("week-title").textContent = rangeLabel(selectedWeek);
  const events = publicEvents.filter(event => weekBegin(event.date) === selectedWeek);
  const venue = events[0];
  const singleVenue = venue && events.every(event => event.location === venue.location && event.address === venue.address);
  const spot = singleVenue ? venue : usualSpot;
  venuePanel.querySelector(".eyebrow").textContent = singleVenue ? "Pop-up location" : "Our usual spot";
  venueName.textContent = spot.location;
  venueAddress.textContent = spot.address;
  venuePanel.querySelector("a").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(spot.address);
  if (!events.length) {
    weekHolder.replaceChildren(node("p","No pop-up dates have been announced for this week.","schedule-feedback"));
    return;
  }
  const list = node("ul","","schedule-list");
  list.append(...events.map(event => stopRow(event,event === next ? status : "")));
  weekHolder.replaceChildren(list);
}
function showNextPopup() {
  browsedWeek = "";
  renderWeek();
  const row = document.getElementById("next-popup");
  const target = row || weekHolder;
  if (row) row.focus({preventScroll:true});
  target.scrollIntoView({block:"center"});
}

window.addEventListener("hashchange", () => {
  if (location.hash === "#next-popup" && publicEvents) showNextPopup();
});

async function refreshSchedule() {
  if (document.hidden) return;
  // Recalculate from the last loaded schedule even if a network request stalls.
  renderWeek();
  if (inFlight) return;
  inFlight = true;
  try {
    const response = await fetch(scheduleUrl,{cache:"no-store"});
    if (!response.ok) throw new Error("Schedule unavailable");
    const { events } = await response.json();
    const firstLoad = publicEvents === null;
    publicEvents = events.slice().sort((a,b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start));
    renderWeek();
    if (firstLoad && location.hash === "#next-popup") showNextPopup();
    document.getElementById("schedule-warning")?.remove();
  } catch {
    if (publicEvents === null) {
      weekHolder.replaceChildren(node("p","The schedule couldn’t load. Check Amatō’s Instagram for this week’s hours.","schedule-feedback"));
    } else if (!document.getElementById("schedule-warning")) {
      const warning = node("p","Showing the last schedule loaded. Check Instagram for updates.","schedule-feedback");
      warning.id = "schedule-warning";
      weekHolder.after(warning);
    }
  } finally { inFlight = false; }
}
weekSelector.addEventListener("change", () => { browsedWeek = weekSelector.value; renderWeek(); });
window.addEventListener("pageshow",refreshSchedule);
document.addEventListener("visibilitychange",refreshSchedule);
function refreshOnMinute() {
  refreshSchedule();
  setTimeout(refreshOnMinute,60_000 - (Date.now() % 60_000));
}
refreshOnMinute();
