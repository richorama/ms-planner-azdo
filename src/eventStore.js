let events = [];

export function addEvent(evt) {
  events.push({
    ts: new Date().toISOString(),
    event: evt
  });

  if (events.length > 50) events = events.slice(-50);
}

export function getEvents() {
  return events;
}
