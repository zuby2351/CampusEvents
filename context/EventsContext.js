import React, { createContext, useContext, useState } from 'react';

const EventsContext = createContext({});

export const EventsProvider = ({ children }) => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  return (
    <EventsContext.Provider value={{ events, setEvents, loading, setLoading }}>
      {children}
    </EventsContext.Provider>
  );
};

export const useEvents = () => useContext(EventsContext);