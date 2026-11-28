(function (global) {
  'use strict';

  const listeners = {};

  const EventBus = {
    on(event, fn) {
      if (!listeners[event]) listeners[event] = [];
      if (!listeners[event].includes(fn)) listeners[event].push(fn);
      return () => this.off(event, fn);
    },

    off(event, fn) {
      const list = listeners[event];
      if (!list) return;
      const idx = list.indexOf(fn);
      if (idx !== -1) list.splice(idx, 1);
    },

    emit(event, payload) {
      const list = listeners[event];
      if (!list || list.length === 0) return;
      for (let i = 0; i < list.length; i++) {
        try {
          list[i](payload);
        } catch (err) {
          if (global.console && console.error) console.error('[EventBus]', event, err);
        }
      }
    },

    clear(event) {
      if (event) delete listeners[event];
      else Object.keys(listeners).forEach((k) => { delete listeners[k]; });
    }
  };

  global.EventBus = EventBus;
})(window);
