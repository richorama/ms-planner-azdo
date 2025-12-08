class EventStore {
  constructor(maxEvents = 50) {
    this.events = [];
    this.maxEvents = maxEvents;
  }

  /**
   * Add an event to the store
   */
  addEvent(event) {
    const eventWithTimestamp = {
      ...event,
      receivedAt: new Date().toISOString()
    };

    this.events.unshift(eventWithTimestamp);

    // Keep only the latest maxEvents
    if (this.events.length > this.maxEvents) {
      this.events = this.events.slice(0, this.maxEvents);
    }

    return eventWithTimestamp;
  }

  /**
   * Get all events
   */
  getEvents() {
    return this.events;
  }

  /**
   * Get events with a limit
   */
  getRecentEvents(limit = 50) {
    return this.events.slice(0, limit);
  }

  /**
   * Clear all events
   */
  clearEvents() {
    this.events = [];
  }

  /**
   * Get event count
   */
  getEventCount() {
    return this.events.length;
  }
}

module.exports = EventStore;
